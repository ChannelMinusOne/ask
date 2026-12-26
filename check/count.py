"""How much of an answer comes from the question? Counts answers that pick up a character from it,
then does the same with the questions shuffled. Characters that turn up everywhere (LEAVE_OUT) don't count.

    python count.py
"""
import json
from pathlib import Path
import numpy as np

LEAVE_OUT = set("你我嗎是什麼的了有在會？。＊")
data = json.loads((Path(__file__).parent / "answers.json").read_text(encoding="utf-8"))
data = [(set(x["line"]) - LEAVE_OUT, x["answers"]) for x in data]
data = [x for x in data if x[0]]  # seven lines have nothing left to pick up
rng = np.random.default_rng(0)

for name, pick in (("shown", lambda a: [a["eight"][a["shown"]]]), ("all eight", lambda a: [p for p, g in zip(a["eight"], a["gain"]) if g is not None])):
    poems = [[p for a in answers for p in pick(a)] for _, answers in data]
    rate = lambda q, ps: np.mean([bool(q & set(p)) for p in ps])
    own = np.mean([rate(q, ps) for (q, _), ps in zip(data, poems)])
    mixed = []
    for _ in range(200):
        order = rng.permutation(len(data))
        mixed.append(np.mean([rate(data[i][0], poems[j]) for i, j in enumerate(order) if i != j]))
    print(f"{name:10s} {own:.1%} pick up a character from their question, {np.mean(mixed):.1%} with the questions shuffled ({len(data)} questions, {sum(map(len, poems))} answers)")
