# PlayStation After Dark

A scroll-driven Three.js showcase: Kratos gives way to Ghost through a liquid light sweep, then the story resolves into an interactive DualSense controller inspection.

## Source assets found

The three source models in the project root are:

- `kratos.glb`
- `ghost.glb`
- `playstation_5_dualsense.glb`

The accompanying portrait artwork is `kratos.png` and `ghost.png`. Those PNGs are portrait images, not UV texture maps. The GLB files carry their own embedded model materials and color textures; the PNGs are used in the story cards.

The third source model is a **DualSense controller**, not a PS5 console. The final act and copy describe the controller accordingly. If a PS5 console GLB is added later, update its entry in `src/three/sceneConfig.ts` and the final act content in `src/App.tsx`.

## Runtime models

The originals are preserved. Optimized copies used by the site are in `public/models/`:

| Runtime file | Source file | Runtime size |
| --- | --- | ---: |
| `kratos.glb` | `kratos.glb` | 3.8 MB |
| `ghost.glb` | `ghost.glb` | 3.46 MB |
| `dualsense.glb` | `playstation_5_dualsense.glb` | 1.47 MB |

The copies use Meshopt geometry compression, WebP textures, and mesh simplification. Regenerate one with the same pipeline (run from the project root):

```sh
npx --yes @gltf-transform/cli optimize kratos.glb public/models/kratos.glb \
  --compress meshopt --meshopt-level high --texture-compress webp --texture-size 2048 \
  --simplify-ratio 0.32 --simplify-error 0.01
```

For Ghost, substitute `ghost.glb` for the input and output. For DualSense, use `playstation_5_dualsense.glb` as input, `public/models/dualsense.glb` as output, and `--simplify-ratio 0.8 --simplify-error 0.003`.

## Run it

```sh
npm install
npm run dev
```

To create a production build, run `npm run build`.

The app uses the existing Vite + React + Three.js setup with these added packages: `gsap`, `lenis`, `postprocessing`, and `lil-gui`. Three.js provides GLTFLoader, DRACOLoader, MeshoptDecoder, and OrbitControls. Vendored Draco decoder files live in `public/draco/`.

## Tuning the scene

Edit `src/three/sceneConfig.ts` to adjust:

- Each model's target size, position, base rotation, and accent color.
- Camera framing and the Kratos, Ghost, and DualSense camera keyframes.
- Fog density and the liquid transition's position and dimensions.

Open the site with `?debug=true` to show the lil-gui panel. It exposes camera position and FOV plus each model's position, rotation (degrees in the panel), and normalized span. The base rotations in `sceneConfig.ts` are radians.

Model loading computes a `THREE.Box3` for each imported GLB, offsets the model by its bounds center, then scales it to the configured target span. The preloader reports downloaded byte progress across all three runtime GLBs, then reserves the last few percentage points for decoding and scene setup.

## Structure

- `src/three/sceneConfig.ts` — tunable framing, palette, model, and liquid settings.
- `src/three/storyEngine.ts` — loaders, model normalization, room, particles, shader ribbon, post-processing, and inspect controls.
- `src/App.tsx` — Lenis/ScrollTrigger story flow, loader, overlays, and controller CTA.
- `src/components/Navbar.tsx` — chapter navigation.
- `src/styles/main.css` — responsive visual system and HTML overlay.
