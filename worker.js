importScripts("model.js?1", "blood.js?1", "answer.js?2");
const COUNT = 638976; // numbers in the model, stored as four planes of bytes and deflated
let model;
const ready = (async () => {
  const packed = await fetch("daughter.z"); if (!packed.ok) throw Error("The model did not load. Try again in a minute.");
  if (typeof DecompressionStream === "undefined") throw Error("This browser is too old to unpack the model. Any current one will do.");
  const plain = new Uint8Array(await new Response(packed.body.pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()), weights = new Uint8Array(4 * COUNT);
  for (let b = 0; b < 4; b++) for (let i = 0, p = b * COUNT; i < COUNT; i++) weights[4 * i + b] = plain[p + i];
  const meta = JSON.parse(new TextDecoder().decode(plain.subarray(4 * COUNT)));
  try { model = createBlood(await WebAssembly.compile(await (await fetch("daughter.wasm?1")).arrayBuffer()), weights.buffer, meta); }
  catch { model = createModel(weights.buffer, meta); } // slower, same answers
  postMessage({ say: "ready" });
})().catch(e => postMessage({ say: "error", text: e.message }));
onmessage = async ({ data: d }) => { await ready; if (model) postMessage({ say: "answer", id: d.id, ...answer(model, d.line, d.turn) }); };
