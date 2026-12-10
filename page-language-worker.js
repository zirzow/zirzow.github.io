import { env, pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;

let translator;

function splitText(text) {
  if (text.length <= 420) return [text];
  const segments = text.match(/.{1,420}(?:\s|$)|.{1,420}/gs) || [text];
  return segments.map(segment => segment.trim()).filter(Boolean);
}

self.addEventListener('message', async ({data: texts}) => {
  try {
    translator ||= pipeline('translation', 'Xenova/opus-mt-en-es', {
      revision:'4b002a4c7edd54a7ced58877258b87f7efd3f892',
      dtype:'q8',
      device:'wasm'
    });
    const translate = await translator;
    const groups = texts.map(splitText);
    const segments = groups.flat();
    const translations = [];
    for (let i = 0; i < segments.length; i += 4) {
      const batch = await translate(segments.slice(i, i + 4), {max_new_tokens:220, num_beams:1});
      translations.push(...batch.map(item => item.translation_text));
    }
    let index = 0;
    const results = groups.map(group => {
      const start = index;
      index += group.length;
      return translations.slice(start, index).join(' ');
    });
    self.postMessage({results});
  } catch {
    self.postMessage({error:true});
  }
});
