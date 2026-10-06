// satellite.js re-exports an optional WebAssembly propagator whose multi-threaded Emscripten build spawns
// itself as a Web Worker; Turbopack's production build recurses on that self-reference and never finishes.
// This app only uses the plain-JS SGP4 path, so the WASM runtimes are aliased to this stub (next.config.mjs).
export default function createWasmModule() {
  throw new Error('The satellite.js WebAssembly runtime is not bundled in this app.')
}
