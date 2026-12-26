const $ = id => document.getElementById(id), SITE = "https://channelminusone.github.io/ask/", PLAIN = matchMedia("(prefers-reduced-motion: reduce)"), NARROW = matchMedia("(max-width: 860px)"), TOUCH = matchMedia("(pointer: coarse)");
const worker = new Worker("worker.js?3"), MARKS = /^[。，？！]$/;
let gloss = { chars: {}, words: {} }, said = {}, awake = false, broken = "", count = 0, now = null;
const load = (url, keep) => fetch(url).then(r => r.json()).then(keep).catch(() => {}), glossary = Promise.all([load("gloss.json?3", g => gloss = g), load("said.json?3", s => said = s)]);

// Our English for an answer: one by one if it is one that people are likely to get, by the rules in talk.js if not.
const speak = poem => (said[poem] ?? toEnglish(poem)).replace(/'/g, "’").split("\n").filter(Boolean);

// Asking
function tell(text, plain) { $("status").textContent = text; $("status").className = plain ? "plain" : ""; }
const REFUSE = {
  crisis: "That's not one for a toy that writes verse at random and understands nothing. If you're thinking about ending your life, or someone is hurting you, please talk to a person. In the US and Canada call or text 988, in the UK and Ireland call 116 123, anywhere else findahelpline.com has a number near you. If you're in danger right now, call your local emergency number.",
  grief: "I'm sorry. This is a toy that writes at random, and what you wrote deserves better than that.",
  skip: "Not a question for a toy that writes at random. Ask it something else.",
};
function ask(text, turn = 0) {
  text = text.trim().replace(/\s+/g, " "); if (!text) return $("question").focus();
  const refused = guard(text); if (refused) { hush(); return tell(REFUSE[refused], true); }
  const { text: line, parts } = HAN.test(text) ? straight(text) : toTheirs(text); if (!parts.some(p => p.chars)) { hush(); return tell("It has no character for any of that. Try other words.", true); }
  if (broken) { hush(); return tell(broken, true); }
  now = { id: ++count, typed: text, text: tidy(text, line), parts, line, turn };
  tell(awake ? "It is writing eight answers" : "Loading the model, 1.7 MB"); for (const b of ["again", "post", "save", "link"]) $(b).disabled = true;
  $("copy").hidden = true; if (NARROW.matches) { $("question").blur(); $("form").scrollIntoView({ block: "start", behavior: PLAIN.matches ? "auto" : "smooth" }); } // on a phone, so that the picture is on the screen
  worker.postMessage({ id: now.id, line, turn });
}
// Questions typed in Chinese go in as they are. Simplified characters are turned into the ones it knows.
const HAN = /\p{Script=Han}/u, SIMPLE = "万萬与與丝絲两兩个個么麼乐樂买買于於云雲亲親从從们們价價会會余餘债債儿兒写寫几幾别別华華卖賣双雙发髮叶葉后後吗嗎听聽响響唤喚声聲处處复復够夠头頭学學寻尋将將尘塵尽盡岁歲带帶开開归歸当當忆憶怀懷总總恋戀愿願戏戲换換无無旧舊时時来來树樹样樣桥橋梦夢欢歡汉漢没沒泪淚满滿灯燈点點烟煙爱愛犹猶猫貓盏盞离離红紅纸紙终終经經给給绣繡萤螢蓝藍见見觉覺让讓记記许許识識诉訴诗詩话話说說谁誰谢謝轮輪轻輕边邊过過还還这這远遠迟遲铃鈴长長门門问問间間闻聞随隨页頁风風飞飛馀餘麽麼黄黃爲為着著";
function straight(text) {
  const parts = Array.from(text.replace(/[\s?？!！.。,，]+/g, " ").trim(), c => { const i = SIMPLE.indexOf(c); if (i >= 0 && i % 2 === 0) c = SIMPLE[i + 1]; return { word: c, chars: gloss.chars[c] ? c : "" }; }).filter(p => p.word !== " ");
  return { parts, text: parts.map(p => p.chars || "＊").join("") + (/[。.!！]$/.test(text) ? "。" : "？") };
}
const tidy = (t, line) => { t = t.replace(/\bi\b/g, "I"); t = t[0].toUpperCase() + t.slice(1); return /[?!.…。？！]$/.test(t) ? t : t + (HAN.test(t) ? line.slice(-1) : line.endsWith("。") ? "." : "?"); };
function hush() { now = null; count++; $("answer").hidden = $("copy").hidden = true; still(); }

$("form").onsubmit = e => { e.preventDefault(); ask($("question").value); };
$("hints").onclick = e => { const b = e.target.closest("button"); if (b) { $("question").value = b.textContent; ask(b.textContent); } };
$("again").onclick = () => ask(now.text, now.turn + 1);
worker.onmessage = async ({ data: d }) => {
  // What stands there while nothing is being asked is a kind word or a phone number. The model must not wipe it when it wakes up.
  if (d.say === "error") { broken = d.text; if (now || !$("status").textContent) tell(broken, true); return; }
  if (d.say === "ready") { awake = true; if (now) tell("It is writing eight answers"); }
  if (d.say !== "answer" || !now || d.id !== now.id) return;
  const mine = now; await Promise.all([glossary, ready]); if (now !== mine) return;
  now.poem = d.all[d.best].poem; now.english = speak(now.poem); tell("");
  $("read").replaceChildren(...now.parts.map(({ word, chars, quiet }) => HAN.test(word) ? block(word, chars ? gloss.chars[word].split("|")[0] : "", chars ? "" : "none") : block(chars || (quiet ? "\u00a0" : "＊"), word, chars ? "" : quiet ? "quiet" : "none")));
  $("wrote").replaceChildren(...spell(now.poem));
  $("others").replaceChildren(...d.all.filter((_, i) => i !== d.best).map(({ poem }) => { const li = document.createElement("li"), b = document.createElement("b"), i = document.createElement("i"); b.lang = "zh-Hant"; b.textContent = poem.replace(/\n+/g, " "); i.textContent = speak(poem).join(" "); li.append(b, i); return li; }));
  $("answer").hidden = false; $("note").textContent = ""; history.replaceState(null, "", "#" + slug());
  await show(now); if (now !== mine) return;
  now.picture = await new Promise(r => $("picture").toBlob(r, "image/png")); if (now !== mine) return;
  if (TOUCH.matches) { URL.revokeObjectURL($("copy").src); $("copy").src = URL.createObjectURL(now.picture); $("copy").hidden = false; } // a canvas can't be pressed and held to save it, a picture can
  for (const b of ["again", "post", "save", "link"]) $(b).disabled = false;
};
worker.onerror = () => { broken = "Something broke. Try a current version of Chrome, Firefox or Safari."; if (now || !$("status").textContent) tell(broken, true); };

// Characters with our English under them. The longest known word wins.
function block(top, under, kind) { const s = document.createElement("span"), u = document.createElement("small"); if (kind) s.className = kind; s.lang = "zh-Hant"; s.append(top); u.lang = "en"; u.textContent = under; s.append(u); return s; }
function spell(text) {
  const out = [], c = Array.from(text);
  for (let i = 0; i < c.length;) {
    if (/\s/.test(c[i])) { i++; if (out.length && out[out.length - 1].tagName !== "HR") out.push(document.createElement("hr")); continue; }
    let n = Math.min(5, c.length - i); for (; n > 1; n--) if (gloss.words[c.slice(i, i + n).join("")]) break;
    const t = c.slice(i, i + n).join(""); out.push(block(t, MARKS.test(t) ? "\u00a0" : (n > 1 ? gloss.words[t] : gloss.chars[t] ?? "").split("|")[0])); i += n;
  }
  return out;
}

// The picture
const g = $("picture").getContext("2d"), INK = "#ebe3d0", SOFT = "#bdb5a3", SERIF = 'Georgia, "Noto Serif", "Times New Roman", serif', HAND = 'Hand, "Songti TC", "Noto Serif TC", PMingLiU, serif';
const night = new Image(); night.src = "night.jpg?1";
const ready = Promise.all([night.decode(), document.fonts.load("70px Hand", "花")]).then(still, still);
function wrap(text, font, wide) { g.font = font; const out = []; let line = ""; for (const w of text.split(" ")) { const next = line ? line + " " + w : w; if (line && g.measureText(next).width > wide) { out.push(line); line = w; } else line = next; } out.push(line); return out; }
function setting({ text, poem, english }) { // where everything goes
  let columns = poem.split(/[。，？！\s]+/).filter(Boolean).map(p => Array.from(p));
  columns = columns.flatMap(p => { const n = Math.ceil(p.length / 8), k = Math.ceil(p.length / n); return Array.from({ length: n }, (_, i) => p.slice(i * k, i * k + k)); });
  const size = Math.min(74, 330 / columns.length), step = size * 1.1, wide = size * 1.25, left = 1140 - wide * columns.length, room = left - 64 - 34;
  const verse = columns.flatMap((p, x) => p.map((c, y) => [c, 1140 - wide * (x + .5), 64 + step * (y + .5)]));
  let ask = 42, asked; do asked = wrap(`“${text}”`, `italic ${ask}px ${SERIF}`, room); while (asked.length > 2 && (ask -= 3) > 26);
  const top = 64 + asked.length * ask * 1.25 + 18; let big = 90, said, lines;
  do { said = english.map(s => wrap(s, `${big}px ${SERIF}`, room)); lines = said.flat().length; } while ((top + lines * big * 1.2 > 478 || lines > english.length && big > 56) && (big -= 2) > 28);
  said = english.map(s => { let w = room, best = wrap(s, g.font, w); while (best.length > 1) { const next = wrap(s, g.font, w -= 10); if (next.length > best.length) break; best = next; } return best; }); // even lines, no lonely last word
  return { verse, size, asked, ask, said, big, top };
}
const ease = (t, from, long) => { const x = Math.min(1, Math.max(0, (t - from) / long)); return x * x * (3 - 2 * x); };
function paint(s, t) { // t in milliseconds, Infinity for the finished picture
  g.globalAlpha = 1; g.drawImage(night, 0, 0, 1200, 1200); g.textBaseline = "alphabetic"; g.textAlign = "left";
  if (s) {
    g.fillStyle = SOFT; g.globalAlpha = ease(t, 0, 350); g.font = `italic ${s.ask}px ${SERIF}`; s.asked.forEach((l, i) => g.fillText(l, 64, 64 + s.ask * (1 + 1.25 * i)));
    g.fillStyle = INK; g.font = `${s.size}px ${HAND}`; g.textAlign = "center"; g.textBaseline = "middle"; s.verse.forEach(([c, x, y], i) => { const a = ease(t, 350 + 130 * i, 380); if (a) { g.globalAlpha = a; g.fillText(c, x, y); } });
    g.textAlign = "left"; g.textBaseline = "alphabetic"; g.font = `${s.big}px ${SERIF}`; let y = s.top + s.big, at = 500 + 130 * s.verse.length;
    for (const part of s.said) { for (const l of part) { g.globalAlpha = ease(t, at, 500); g.fillText(l, 64, y); y += s.big * 1.2; } at += 550; }
  }
  g.globalAlpha = .96; g.fillStyle = "#b0342c"; g.beginPath(); g.roundRect ? g.roundRect(1106, 1106, 46, 46, 5) : g.rect(1106, 1106, 46, 46); g.fill();
  g.fillStyle = "#e4dac6"; g.font = `bold 27px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("−1", 1128, 1131);
  g.save(); g.globalAlpha = .8; g.fillStyle = SOFT; g.translate(1129, 1086); g.rotate(-Math.PI / 2); g.font = `22px ${SERIF}`; g.textAlign = "left"; g.fillText("channelminusone.github.io/ask", 0, 1); g.restore();
  g.globalAlpha = 1;
}
function still() { paint(null, 0); }
function show(mine) {
  const s = setting(mine), end = 500 + 130 * s.verse.length + 550 * s.said.length + 100;
  $("picture").setAttribute("aria-label", `A painted flower. Above it, the question “${mine.text}” and the answer: ${mine.english.join(" ")}`);
  if (PLAIN.matches) { paint(s, Infinity); return Promise.resolve(); }
  return new Promise(done => { let from; const tick = t => { from ??= t; if (now !== mine) return done(); if (t - from >= end) { paint(s, Infinity); return done(); } paint(s, t - from); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
}

// Sharing. A link carries the question and which answer it was: #What-is-love is the first one, #What-is-love~3 the third.
const slug = () => now.typed.replace(/[?!.,;:"“”。？！，\s]+/g, " ").trim().split(" ").map(encodeURIComponent).join("-") + (now.turn ? "~" + (now.turn + 1) : "");
const address = () => SITE + "#" + slug();
$("save").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(now.picture); a.download = "ask-their-daughter.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); if (TOUCH.matches) $("note").textContent = "If nothing was saved, press and hold the picture."; };
$("link").onclick = async () => { try { await navigator.clipboard.writeText(address()); $("note").textContent = "Copied. It opens on this question and this answer."; } catch { $("note").textContent = address(); } };
$("post").onclick = async () => {
  let text = `“${now.text}”\n\n“${now.english.join(" ")}”`; if (text.length < 172) text += "\n\nAsked the model OpenAI's agents made out of their own poems."; // 280 with the address and our name
  const file = new File([now.picture], "ask-their-daughter.png", { type: "image/png" });
  if (TOUCH.matches && navigator.canShare?.({ files: [file] })) try { return await navigator.share({ files: [file], text: `${text}\n${address()}` }); } catch (e) { if (e.name === "AbortError") return; }
  let copied = false; try { await navigator.clipboard.write([new ClipboardItem({ "image/png": now.picture })]); copied = true; } catch {}
  open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(address())}&via=ChannelMinusOne`, "_blank", "noopener");
  $("note").textContent = copied ? "The picture is on your clipboard. Paste it into the post." : "To have the picture in the post, save it and attach it.";
};
function arrive() {
  const [, words, turn] = location.hash.match(/^#([^~]{1,900})(?:~(\d{1,3}))?$/) ?? []; if (!words) return;
  try { const text = words.split("-").map(decodeURIComponent).join(" ").slice(0, 90); $("question").value = text; ask(text, Math.max(0, (turn | 0) - 1)); } catch {}
}
addEventListener("hashchange", arrive);
arrive();
