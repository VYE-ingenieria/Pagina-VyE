# img-auto-parallax — vendored (NO descargar en cada visita)

- Librería: `img-auto-parallax-cdn` **0.3.1** (MIT, Anthony Fu — ver LICENSE.md).
  Origen: https://www.npmjs.com/package/img-auto-parallax-cdn
- Solo se vendorean los JS necesarios para el camino con mapa de profundidad
  precompilado (`src-depth`):
  - `define.mjs` — registra `<img-auto-parallax>`.
  - `src-CLJWB1BA.mjs` — implementación del elemento.
  - `dist-BgeEFfXR.mjs` — capa WebGPU (vgpu) del shader de parallax.
  - `ort.webgpu.bundle.min-CtRM-3X2.mjs` — ONNX Runtime, solo se importa
    si algún elemento necesitara estimar profundidad en el navegador
    (con `src-depth` no se usa, pero se deja por si una foto futura no
    tiene mapa).
- NO se vendorean (a propósito):
  - `ort-wasm-simd-threaded.asyncify.wasm` (~28 MB) ni `models/*.onnx`
    (~24 MB): solo los usa la estimación de profundidad en el navegador.
    Todas las fotos con parallax en este sitio llevan `src-depth` con un
    mapa precompilado (`assets/portfolio/*.depth.png`, generados con
    `img-auto-parallax-build` modelo `fastdepth`), así que el visitante
    nunca descarga el modelo.
- Si una foto no tuviera su `.depth.png`, el elemento cae a `<img>` normal
  (fallback documentado de la librería), no se rompe la página.
- CSP: todo es `script-src 'self'` (archivos locales), sin cambios al CSP.
