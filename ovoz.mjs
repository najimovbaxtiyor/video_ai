const runtime = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/';
const modelURL = 'https://huggingface.co/ali10x/ovoz-tts-v1/resolve/6db443b3c1984bcdf5a8f026af08c02c19206851/ovoz-tts-v1.onnx';
const rate = 24000;
let engine;

function init() {
  if (!engine) engine = Promise.all([
    import(runtime + 'ort.wasm.min.mjs'), import('./uz-frontend.mjs')
  ]).then(async ([ort, frontend]) => {
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmPaths = runtime;
    const session = await ort.InferenceSession.create(modelURL, { executionProviders: ['wasm'] });
    return { ort, frontend, session };
  }).catch(error => { engine = undefined; throw error; });
  return engine;
}

export async function synthesizeUzbek(input, progress = () => {}) {
  const { ort, frontend, session } = await init();
  const sentences = frontend.splitSentences(input);
  if (!sentences.length) throw new Error('O‘qiladigan matn topilmadi.');
  const segments = sentences.map(sentence => frontend.phonemize(sentence));
  if (segments.some(({ ids }) => ids.length > frontend.MAX_TOKENS)) {
    throw new Error('Gap juda uzun. Uni nuqta bilan qisqaroq gaplarga bo‘ling.');
  }
  const i64 = (values, shape) => new ort.Tensor('int64', BigInt64Array.from(values, BigInt), shape);
  const f32 = value => new ort.Tensor('float32', Float32Array.of(value), [1]);
  const gap = Math.round(rate * 0.18);
  const parts = [];
  let total = 0;
  for (const [i, { ids, stress }] of segments.entries()) {
    progress(i + 1, segments.length);
    const { audio } = await session.run({
      tokens: i64(ids, [1, ids.length]), stress: i64(stress, [1, stress.length]),
      voice: i64([0], [1]), speed: f32(1), pitch_shift: f32(0), pitch_range: f32(1),
    });
    const samples = Float32Array.from(audio.data);
    if (!samples.length) throw new Error('Ovoz bo‘sh chiqdi. Boshqa gapni sinab ko‘ring.');
    total += samples.length + (i ? gap : 0);
    if (total > 119 * rate) throw new Error('Ovoz ikki daqiqadan uzun. Matnni qisqartiring.');
    parts.push(samples);
  }
  const bytes = new ArrayBuffer(44 + total * 2), view = new DataView(bytes);
  const ascii = (offset, text) => [...text].forEach((ch, i) => view.setUint8(offset + i, ch.charCodeAt(0)));
  ascii(0, 'RIFF'); view.setUint32(4, bytes.byteLength - 8, true);
  ascii(8, 'WAVE'); ascii(12, 'fmt '); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  ascii(36, 'data'); view.setUint32(40, total * 2, true);
  let offset = 44;
  for (const [i, samples] of parts.entries()) {
    if (i) offset += gap * 2;
    for (const value of samples) {
      const sample = Math.max(-1, Math.min(1, value));
      view.setInt16(offset, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
      offset += 2;
    }
  }
  return { blob: new Blob([bytes], { type: 'audio/wav' }), seconds: total / rate };
}
