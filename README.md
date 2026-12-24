# GestIQ

GestIQ is a browser-based gesture control system that turns hand movements into interactive controls.

GestIQ runs hand and face tracking locally in the browser, with virtual mouse controls and air drawing.

## Features

- MediaPipe 21-point hand tracking for up to two hands
- Stable handedness, finger extension, landmark overlay, and FPS
- Static and motion gesture recognition
- In-app virtual cursor, pinch click, scroll, drag and pause gestures
- Air drawing with brush, eraser, undo, redo, clear, PNG export, and shape recognition
- MediaPipe face landmarks and estimated expression detection
- Camera and model loading controls
- Responsive GestIQ dashboard

GestIQ controls interactions inside this browser application. It does not claim operating-system-wide mouse control.

## Run Locally
```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:8080`, start the camera, and allow webcam access.

HTTPS or localhost is required for webcam access in supported browsers.

## Deploy to Render

The repository includes a Render Blueprint in `render.yaml`.

1. Push the project to a GitHub repository.
2. In Render, choose **New → Blueprint**, connect that repository, and apply the `render.yaml` configuration.
3. Wait for the build and deploy to finish, then open the generated `onrender.com` URL and allow camera access.

Render serves the production build over HTTPS, which is required for browser camera access. The Render service uses the `PORT` supplied by the platform and exposes `/health` for health checks.

## Privacy

Camera frames and MediaPipe detections remain in the browser. GestIQ does not upload webcam footage or landmarks to a server.


## License

MIT License. See [LICENSE](LICENSE).
