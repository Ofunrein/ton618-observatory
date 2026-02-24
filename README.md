# Antigravity

Antigravity is an interactive space visualization built with React, Vite, and Three.js.  
It presents two black hole targets, TON 618 and Sagittarius A*, with smooth scene transitions, animated UI overlays, and live metric panels.

## What It Does

- Renders a cinematic black hole scene in WebGL
- Lets users switch between two singularity profiles
- Animates content and data panels during target transitions
- Supports an interactive camera mode for closer inspection

## Tech Stack

- React 19
- Vite 7
- Three.js
- React Three Fiber
- Drei
- React Postprocessing (Bloom)
- Framer Motion
- Lucide React

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the development server

```bash
npm run dev
```

By default, Vite serves the app at:

```text
http://localhost:5173
```

### 3. Build for production

```bash
npm run build
```

### 4. Preview the production build

```bash
npm run preview
```

## Controls

- Left arrow / right arrow: switch between TON 618 and Sagittarius A*
- Bottom left/right buttons: switch targets with the mouse
- "Explore Singularity" button: toggle interactive camera zoom mode
- Mouse drag: orbit around the scene
- Mouse wheel: zoom (only when interactive mode is enabled)

## Available Scripts

- `npm run dev` - run the app in development mode
- `npm run build` - create a production build
- `npm run preview` - preview the production build locally
- `npm run lint` - run ESLint for the repository

## Project Structure

```text
src/
  App.jsx          Main UI and target-switching logic
  BlackHole.jsx    3D singularity rendering and transitions
  index.css        Global styles and layout
  main.jsx         App entry point
```

## Notes

- This project includes a `space-website/` folder with legacy scripts that are separate from the React app.
- If `npm run lint` reports issues in `space-website/js/space.js`, those do not block running or building the React application.
