import { TexEngine, unpackTarGz } from 'glyphtex-engine';

export type LatexWorkerReply = { pdf: ArrayBuffer } | { error: string };

const wasm = new URL('../../node_modules/glyphtex-engine/wasm/tectonic_wasm.wasm', import.meta.url);
const packages = [
  new URL('../../node_modules/glyphtex-engine/wasm/tectonic-bundle.tar.gz', import.meta.url),
  new URL('../../node_modules/glyphtex-engine/wasm/packs/pack-writing.tar.gz', import.meta.url),
  new URL('../../node_modules/glyphtex-engine/wasm/packs/pack-template-helpers.tar.gz', import.meta.url),
  new URL('../../node_modules/glyphtex-engine/wasm/packs/pack-fonts-latinmodern.tar.gz', import.meta.url),
];

async function getAsset(url: URL) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('The local LaTeX compiler files could not load. Reload and try again.');
  return response;
}

self.onmessage = async ({ data: source }: MessageEvent<string>) => {
  try {
    const engine = await TexEngine.load(getAsset(wasm));
    const archives = await Promise.all(packages.map(async (url) => {
      const response = await getAsset(url);
      return new Uint8Array(await response.arrayBuffer());
    }));
    for (const archive of archives) engine.addFiles(await unpackTarGz(archive));
    engine.addFile('resume.tex', source);
    const result = engine.compile({ entry: 'resume.tex' });
    const pdf = engine.pdf();
    if (result.status === 'failed' || result.status === 'errors' || !pdf?.byteLength) {
      const diagnostics = result.diagnostics.filter((item) => item.severity === 'error').slice(0, 3)
        .map((item) => `${item.line ? `Line ${item.line}: ` : ''}${item.message}`).join('\n').slice(0, 1800);
      throw new Error(diagnostics || 'LaTeX did not produce a PDF. Check the document and its packages.');
    }
    const buffer = new Uint8Array(pdf).buffer;
    self.postMessage({ pdf: buffer } satisfies LatexWorkerReply, { transfer: [buffer] });
  } catch (cause) {
    self.postMessage({ error: cause instanceof Error ? cause.message : 'Could not compile this LaTeX source.' } satisfies LatexWorkerReply);
  }
};
