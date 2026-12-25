# Introgna

Concept website. React 19, Vite 8, Three.js (WebGPU, falls back to WebGL 2), Motion and Lenis.

    npm install
    npm run dev      # http://localhost:5177
    npm run build    # static site in dist/

- `src/sections/content.ts`: service copy
- `src/scene/formations.ts`: the shapes the blocks take
- `src/scene/engine.ts`: renderer, lighting, scroll and pointer behaviour
- Add `?webgl` to the address to force the WebGL fallback.

The contact form is a demo. It does not send or store anything.
