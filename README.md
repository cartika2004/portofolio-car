# Cartika Sabrina Khairunisa — Portfolio

React + Vite + Three.js (react-three-fiber). The hero is a 3D PCB desk with a monitor,
ESP32-S3, Arduino Uno, Raspberry Pi and an ultrasonic sensor, all built from code (no 3D model files).

## Run

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # output in dist/

## Edit content

- All text (projects, experience, certificates, Lazulab, Gaung): `src/data.js`
- Photos: `public/photos/` (swap a file, keep the name)
- CV download: `public/CV-Cartika-Sabrina-Khairunisa.pdf`
- 3D hero car: `src/CarScene.jsx` · 3D bench: `src/BenchScene.jsx` · tech logos: `src/Logos.jsx` · styles: `src/index.css`

## Deploy to Vercel

Import this folder as a project (framework preset: Vite), or run `npx vercel --prod`.

## Using a downloaded 3D car (.glb)

Save the file as `public/models/car.glb`. The hero picks it up automatically, lays it along the
track and scales it to fit; without the file it falls back to the car built in code.
Large AI-generated models (400k+ faces) should be slimmed first, e.g.:

    npx @gltf-transform/cli optimize car-original.glb public/models/car.glb --compress draco --texture-compress webp --simplify-ratio 0.15
