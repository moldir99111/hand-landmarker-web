# hand-landmarker-web

A small web demo that uses MediaPipe HandLandmarker to reveal a hidden word by moving your index finger in front of the webcam.

## Usage

1. Open `index.html` in a browser with webcam access.
2. Allow camera permission when prompted.
3. Point your index finger toward the camera and move it over the screen to erase the overlay.

## Files

- `index.html` — page structure and hidden word overlay
- `style.css` — layout and canvas styling
- `script.js` — webcam setup, MediaPipe hand detection, and scratch-off interaction

## Notes

- Add a `business_img.jpg` image to the project root or update the `<img>` source in `index.html`.
- This demo requires a modern browser with WebRTC and ES module support.
