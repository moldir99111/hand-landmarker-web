import { FilesetResolver, HandLandmarker, VisionRunningMode } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs';

const video = document.getElementById('webcam');
const canvas = document.getElementById('scratch-canvas');
const statusText = document.getElementById('status-text');
const ctx = canvas.getContext('2d');

const overlayColor = 'rgba(15, 23, 42, 0.92)';
const eraseRadius = 42;

function resizeCanvas() {
  canvas.width = canvas.clientWidth * window.devicePixelRatio;
  canvas.height = canvas.clientHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  ctx.fillStyle = overlayColor;
  ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  ctx.globalCompositeOperation = 'destination-out';
}

async function initCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
    video.srcObject = stream;
    await video.play();
    statusText.textContent = 'Камера қосылды. Сұқ саусағыңызды көрсетіңіз.';
    resizeCanvas();
  } catch (error) {
    statusText.textContent = 'Камераға қосылу мүмкін болмады. Шолғыш рұқсатын тексеріңіз.';
    console.error(error);
  }
}

async function createHandLandmarker() {
  const filesetResolver = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'
  );

  return await HandLandmarker.createFromOptions(filesetResolver, {
    baseOptions: {
      modelAssetPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/hand_landmarker.task',
    },
    runningMode: VisionRunningMode.VIDEO,
    numHands: 1,
    minHandDetectionConfidence: 0.6,
    minTrackingConfidence: 0.6,
  });
}

function drawScratch(x, y) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x, y, eraseRadius, 0, Math.PI * 2, false);
  ctx.fill();
  ctx.restore();
}

async function runGestureTracer(handLandmarker) {
  const videoWidth = video.videoWidth;
  const videoHeight = video.videoHeight;
  const canvasWidth = canvas.clientWidth;
  const canvasHeight = canvas.clientHeight;

  async function frame() {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      const result = handLandmarker.detectForVideo(video, performance.now());
      if (result && result.landmarks && result.landmarks[0] && result.landmarks[0][8]) {
        const [x, y] = result.landmarks[0][8];
        const canvasX = (x / videoWidth) * canvasWidth;
        const canvasY = (y / videoHeight) * canvasHeight;
        drawScratch(canvasX, canvasY);
      }
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

window.addEventListener('resize', resizeCanvas);

(async function main() {
  await initCamera();
  const handLandmarker = await createHandLandmarker();
  await runGestureTracer(handLandmarker);
})();
