"""The page's answers, computed again without a browser: numpy instead of JavaScript or WebAssembly.

    python answer.py "你會＊世人嗎？"       the first answer to one line, with the seven it left out
    python answer.py --all                  recompute every line in answers.json and compare

Needs numpy. The line is what the model reads, so the English question has to be put into its characters first.
answers.json has 190 lines with the questions that lead to them.
"""
import json, re, sys, zlib
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
V, N, COUNT, TRIES, HEAT = 384, 128, 638976, 8, .85
MARK = re.compile(r"[。，？！\s]")
CAUGHT = re.compile(r"(.{1,4})\1\1|做愛")  # the same thing three times in a row, or "do" and "love" side by side, which is the word for sex


class Daughter:
    def __init__(self):
        plain = zlib.decompress((HERE.parent / "daughter.z").read_bytes(), -15)
        meta = json.loads(plain[4 * COUNT:])
        weights = np.frombuffer(plain[:4 * COUNT], np.uint8).reshape(4, -1).T.tobytes()  # stored as four planes of bytes
        self.letters, self.w, at = list(meta["page"]), {}, 0
        self.index = {c: i for i, c in enumerate(self.letters)}
        for name, (rows, cols) in meta["weights"]:
            self.w[name] = np.frombuffer(weights, "<f4", rows * cols, at).reshape(rows, cols).astype(np.float64)
            at += rows * cols * 4
        w = self.w
        self.embed = {k: (w[k + ".word"] + w[k + ".meaning"] @ w["descriptors"]).T for k in ("input", "output")}
        self.bias = w["bias"].reshape(-1, V)

    def ids(self, text):
        return [self.index.get(c, 1) for c in text]

    def run(self, choose, steps):
        """Many texts side by side. choose(t, P) gives the next character of each, P being the chances after the last one."""
        w, keys, values, carry, seen, P = self.w, {}, {}, {}, [], None
        norm = lambda x: x / np.sqrt((x * x).mean(1, keepdims=True) + 1e-6)

        def soft(a):
            y = np.exp(a - a.max(1, keepdims=True))
            return y / y.sum(1, keepdims=True)

        def look(name, table, g, t):
            q, k = g @ w[name + ".q"].T, g @ w[name + ".k"].T
            mine = k[:, :N // 2].copy()
            k[:, :N // 2] = carry[name] if t else 0  # half of every key comes from the character before it
            carry[name] = mine
            keys.setdefault(name, np.empty((len(g), steps, N)))[:, t] = k
            return np.einsum("btn,bn->bt", keys[name][:, :t + 1], q) / np.sqrt(N) + w[f"position.{table}"][t, :t + 1]

        for t in range(steps):
            token = choose(t, P)
            if token is None:
                return
            seen.append(token)
            x = self.embed["input"][token].copy()
            for layer in ("layers.0", "layers.1"):
                g = norm(x)
                for h in (0, 1):
                    name = f"{layer}.heads.{h}"
                    a = soft(look(name, h, g, t))
                    values.setdefault(name, np.empty((len(g), steps, N)))[:, t] = g @ w[name + ".v"].T
                    x += np.einsum("bt,btn->bn", a, values[name][:, :t + 1]) @ w[name + ".o"].T
                x += np.maximum(norm(x) @ w[layer + ".first"].T, 0) @ w[layer + ".second"].T
            g = norm(x)
            both = soft(np.concatenate([g @ self.embed["output"].T + self.bias[t], look("pointer", 2, g, t)], 1))
            P = both[:, :V].copy()
            np.add.at(P, (np.arange(len(g))[:, None], np.array(seen).T), both[:, V:])


def dice(seed):  # mulberry32, the generator on OpenAI's page
    seed &= 0xffffffff
    while True:
        seed = seed + 0x6D2B79F5 & 0xffffffff
        z = (seed ^ seed >> 15) * (1 | seed) & 0xffffffff
        z ^= z + ((z ^ z >> 7) * (61 | z) & 0xffffffff) & 0xffffffff
        yield ((z ^ z >> 14) & 0xffffffff) / 4294967296


def seed_of(line):  # FNV-1a
    h = 0x811c9dc5
    for c in line:
        h = (h ^ ord(c)) * 0x01000193 & 0xffffffff
    return h


def write(model, jobs, limit=110):
    """jobs: (opening, seed). Each poem ends with the sentence that takes it past eight characters, or after 110 characters."""
    opening, rolls = [model.ids(o) for o, _ in jobs], [dice(s) for _, s in jobs]
    poem, size, done, shortest = [""] * len(jobs), [0] * len(jobs), [False] * len(jobs), min(len(o) for o, _ in jobs)

    def choose(t, P):
        if t >= shortest:
            logs = np.log(P).astype(np.float32).astype(np.float64)
            logs[:, 1] = -np.inf
            odds = np.exp((logs - logs.max(1, keepdims=True)) / HEAT)
        out = []
        for i in range(len(jobs)):
            done[i] = done[i] or t >= len(opening[i]) + limit
            if t < len(opening[i]) or done[i]:
                out.append(opening[i][t] if t < len(opening[i]) else 0)
                continue
            left = np.subtract.accumulate(np.concatenate([[next(rolls[i]) * np.add.accumulate(odds[i])[-1]], odds[i]]))[1:]
            hit = np.flatnonzero(left < 0)
            pick = int(hit[0]) if len(hit) else int(np.argmax(logs[i]))
            out.append(pick)
            c = model.letters[pick]
            if c == "~":  # the poem is over; one with fewer than four characters doesn't count
                if size[i] >= 4:
                    done[i] = True
                else:
                    poem[i], size[i] = "", 0
                continue
            poem[i] += c
            size[i] += not MARK.match(c)
            if size[i] >= 8 and (c in "。？！" or c == "\n" and not poem[i].endswith("，\n")):
                done[i] = True
        return None if all(done) else np.array(out)

    model.run(choose, min(128, max(map(len, opening)) + limit))
    return [p.strip() for p in poem]


def weigh(model, jobs):
    """jobs: (opening, text). How likely each text is after its opening, as a logarithm."""
    start = [len(o) for o, _ in jobs]
    whole = [model.ids(o + t) for o, t in jobs]
    total, longest = np.zeros(len(jobs)), max(map(len, whole))

    def choose(t, P):
        for i, ids in enumerate(whole):
            if start[i] <= t < len(ids):
                total[i] += np.log(P[i, ids[t]])
        return None if t >= longest else np.array([ids[t] if t < len(ids) else 0 for ids in whole])

    model.run(choose, longest + 1)
    return total


def answer(model, wanted):
    """wanted: (line, turn), turn 0 being the first answer. Gives (all eight poems, their gains, which one is shown)."""
    jobs = [(f"~{line}\n", seed_of(line) + turn * TRIES + i) for line, turn in wanted for i in range(TRIES)]
    poems = write(model, jobs)
    gain = weigh(model, [(o, p) for (o, _), p in zip(jobs, poems)]) - weigh(model, [("~", p) for p in poems])
    gain = [g if p and not CAUGHT.search(MARK.sub("", p)) else -np.inf for p, g in zip(poems, gain)]
    return [(poems[i:i + TRIES], gain[i:i + TRIES], int(np.argmax(gain[i:i + TRIES]))) for i in range(0, len(jobs), TRIES)]


if __name__ == "__main__":
    model = Daughter()
    if sys.argv[1:] == ["--all"]:
        known = json.loads((HERE / "answers.json").read_text(encoding="utf-8"))
        wanted = [(x["line"], t) for x in known for t in range(len(x["answers"]))]
        expect = [a for x in known for a in x["answers"]]
        same = 0
        for b in range(0, len(wanted), 20):
            for (poems, _, best), e in zip(answer(model, wanted[b:b + 20]), expect[b:b + 20]):
                same += poems == e["eight"] and best == e["shown"]
            print(f"{same} of {min(b + 20, len(wanted))} the same", flush=True)
    else:
        for line in sys.argv[1:] or ["你做夢嗎？"]:
            poems, gain, best = answer(model, [(line, 0)])[0]
            print(line)
            for i, (p, g) in enumerate(zip(poems, gain)):
                print("  ->" if i == best else "    ", f"{g:6.2f}", p.replace("\n", " / "))
