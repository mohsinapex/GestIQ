<div align="center">
  
# GestIQ
</div>

<div align="center">
  <img src="GestIQ%20Gesture%20Tech%20Logo.png" alt="GestIQ logo" width="180">

  **AI-powered, browser-based gesture control**

  GestIQ turns hand and face movements captured by a webcam into interactive controls, air drawing, and visual tracking tools.
</div>

## Overview

GestIQ is a browser application developed by Mohsin Raza for experimenting with computer vision and natural human-computer interaction. It uses MediaPipe in the browser to detect hands and facial landmarks, then translates recognized gestures and expressions into GestIQ interface controls.

GestIQ currently operates within the browser application. It is an interaction prototype and does not claim operating-system-wide mouse control.

## Features

- **Dual-hand tracking**: MediaPipe 21-point hand landmarks for up to two hands.
- **Hand visualization**: Landmark overlays, handedness, finger-state information, and live FPS.
- **Gesture recognition**: Static and motion gestures, including pinch, two-finger scroll, fist, palm, thumbs-up, OK sign, and hand-wave actions.
- **Virtual mouse controls**: Index-finger cursor movement, pinch click, scroll, drag, pause, and configurable sensitivity/smoothing.
- **Air drawing**: Draw, erase, undo, redo, clear the canvas, export PNG images, and recognize basic shapes.
- **Face tracking**: MediaPipe facial landmarks and estimated expression detection.
- **Application dashboard**: Dedicated views for hand tracking, virtual mouse, face tracking, settings, and gesture mapping.
- **Gesture history**: Recent recognized gestures and actions in the interface.
- **Camera controls**: Camera start/stop, tracking toggles, model/loading status, and responsive layouts.
- **Local-first processing**: Camera frames and landmark data are processed in the browser rather than uploaded by GestIQ.

## How It Works

1. Start the webcam from the GestIQ dashboard.
2. Allow browser camera permission.
3. GestIQ detects hand and face landmarks with MediaPipe.
4. Gesture heuristics interpret movements and finger positions.
5. Recognized gestures can move the virtual cursor, trigger actions, scroll, drag, or draw in the application.

For the best results, use a well-lit environment and keep your hands clearly visible to the camera.

## Run Locally

### Requirements

- Node.js 22.12 or newer
- A modern browser with camera support
- Webcam permission

### Setup

```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:8080`.

Camera access generally requires HTTPS or a secure context such as `localhost`/`127.0.0.1`.

## Production Build

```bash
npm run build
npm start
```

The Node/Express server serves the built application and exposes `/health` for health checks.

## Deploy to Render

The repository includes a Render Blueprint in [`render.yaml`](render.yaml).

1. Push the project to GitHub.
2. In Render, select **New → Blueprint** and connect the repository.
3. Apply the `render.yaml` configuration.
4. Open the generated HTTPS URL and allow camera access.

The production build uses the `PORT` supplied by Render.

## Privacy

GestIQ does not upload webcam footage or landmark detections to a GestIQ server. Camera frames and MediaPipe detections are processed locally in the browser.

Third-party resources may be subject to their own privacy policies. For example, if the application loads external fonts or model resources, those requests are handled by the relevant browser/network provider.

## Technology

- HTML, CSS, and modern JavaScript
- Node.js and Express
- Vite
- MediaPipe Tasks Vision
- Canvas-based overlays and air drawing
- Render deployment configuration

## Project Structure

```text
GestIQ/
├── css/                  # Application styles
├── js/                   # Gesture, face, and application logic
├── docs/                 # Project documentation
├── stitch_gestiq_ai_gesture_dashboard/ # Dashboard assets/screens
├── index.html            # Main application page
├── server.js             # Express server
├── package.json          # Scripts and dependencies
└── render.yaml           # Render deployment configuration
```

## Developer

**Mohsin Raza** — developer and creator of GestIQ.

- [GitHub](https://github.com/mohsinapex)
- [LinkedIn](https://www.linkedin.com/in/mohsinaoex)
- [Telegram](https://t.me/mohsinaoex)
- [Email](mailto:mohsinapexx@gmail.com)

## Contributing

Contributions are welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before submitting changes.

When testing contributions, cover:

- No hands visible
- One and two hands visible
- Hands entering and leaving the frame
- Strong and weak lighting
- Neutral and expressive faces
- Gesture controls and air drawing

Avoid changes that upload webcam frames or landmarks to remote services.

## License

This project is licensed under the MIT License. See [`LICENSE`](LICENSE).
