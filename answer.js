// From a question to one answer. The model writes eight, and we keep the one the question made most likely.
const TRIES = 8, HEAT = .85, MARK = /[。，？！\s]/;

// The same characters lead to the same dice, so everybody who asks this gets this answer. FNV-1a.
function seedOf(line) { let h = 0x811c9dc5; for (const c of line) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h; }

// One attempt. It ends with the sentence that takes it past eight characters.
function attempt(model, opening, seed) {
  let poem = "", size = 0;
  for (const c of model.write(opening, 110, HEAT, seed)) {
    if (c === "~") { if (size >= 4) break; poem = ""; size = 0; continue; }
    poem += c; if (!MARK.test(c)) size++;
    if (size >= 8 && (/[。？！]/.test(c) || c === "\n" && !poem.endsWith("，\n"))) break;
  }
  return poem.trim();
}
// Sometimes it gets caught on one word: 月兒。月兒。月兒。 An answer that says the same thing three times in a row is left out.
// So is one where 做 and 愛 happen to meet, "do" and "love". Together they are the word for sex, and it doesn't know that.
const caught = poem => { const bare = poem.replace(/[。，？！\s]/g, ""); return /(.{1,4})\1\1/u.test(bare) || bare.includes("做愛"); };

function answer(model, line, turn) {
  const opening = `~${line}\n`, first = seedOf(line) + turn * TRIES, all = [];
  for (let i = 0; i < TRIES; i++) {
    const poem = attempt(model, opening, first + i);
    all.push({ poem, gain: poem && !caught(poem) ? model.weigh(opening, poem) - model.weigh("~", poem) : -Infinity });
  }
  const best = all.reduce((b, a, i) => a.gain > all[b].gain ? i : b, 0);
  return { all, best };
}
