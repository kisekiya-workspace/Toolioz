/* global importScripts, createFFmpegCore */
// Each conversion gets its own worker. Terminating it frees the decoder's WASM heap.
async function readClip(path) {
  const response = await fetch(path);
  if (!response.ok || !response.body || !response.headers.get('content-type')?.startsWith('video/mp4')) {
    throw new Error('Could not load this post’s video. Try finding the post again.');
  }
  const max = 32 * 1024 * 1024;
  const reader = response.body.getReader();
  const parts = [];
  let size = 0;
  while (true) {
    if (size > max || Number(response.headers.get('content-length')) > max) {
      await reader.cancel();
      throw new Error('This video exceeds the 32 MB GIF limit. Download the original MP4 instead.');
    }
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

self.onmessage = async ({ data }) => {
  try {
    const clip = await readClip(data);
    self.postMessage({ status: 'Loading GIF encoder…' });
    importScripts('/x-gif-core/core.js');
    const decoder = await fetch('/x-gif-core/decoder.bin');
    if (!decoder.ok) throw new Error('GIF encoder unavailable. Please retry.');
    const wasmBinary = await new Response(decoder.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const core = await createFFmpegCore({ wasmBinary });
    core.FS.writeFile('post.mp4', clip);
    self.postMessage({ status: 'Creating GIF…' });
    const result = core.exec('-threads', '1', '-i', 'post.mp4', '-t', '30', '-an',
      '-vf', 'fps=10,scale=min(480\\,iw):min(480\\,ih):force_original_aspect_ratio=decrease:flags=lanczos,split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1',
      '-loop', '0', 'post.gif');
    if (result !== 0) throw new Error('GIF conversion failed. The original MP4 is still available.');
    const bytes = core.FS.readFile('post.gif');
    self.postMessage({ bytes }, [bytes.buffer]);
  } catch (error) {
    self.postMessage({ error: error.message || 'Could not create the GIF.' });
  }
};
