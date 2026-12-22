import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Serve microphone inference locally, including offline-cached modules.
// Keep ONNX runtime JS and its WebAssembly binary on the same pinned version.
const dest = path.join(import.meta.dirname, "../public/voice");

mkdirSync(dest, { recursive: true });

const copy = (entry: string, files: string[]) => {
  const dir = path.dirname(fileURLToPath(import.meta.resolve(entry)));

  for (const name of files) {
    copyFileSync(path.join(dir, name), path.join(dest, name));
  }
};

copy("@ricky0123/vad-web", ["silero_vad_v6.onnx", "vad.worklet.bundle.min.js"]);

copy("onnxruntime-web/wasm", [
  "ort-wasm-simd-threaded.wasm",
  "ort-wasm-simd-threaded.mjs",
]);
