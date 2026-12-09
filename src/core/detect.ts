import * as faceapi from '@vladmandic/face-api';
import type { DetectResult, Face } from './types';
import { pickMainFace } from './faces';

let loading: Promise<void> | null = null;

async function loadModels(): Promise<void> {
  if (!loading) {
    const base = `${import.meta.env.BASE_URL}models`;
    loading = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(base),
      faceapi.nets.ageGenderNet.loadFromUri(base),
    ]).then(() => undefined);
  }
  return loading;
}

function toCanvas(img: ImageBitmap, maxSide = 768): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function run(canvas: HTMLCanvasElement, inputSize: number, scoreThreshold: number) {
  const opts = new faceapi.TinyFaceDetectorOptions({ inputSize, scoreThreshold });
  const found = await faceapi.detectAllFaces(canvas, opts).withAgeAndGender();
  return found.map<Face>((f) => ({
    box: { x: f.detection.box.x, y: f.detection.box.y, w: f.detection.box.width, h: f.detection.box.height },
    gender: f.gender === 'male' ? 'man' : 'woman',
    confidence: f.genderProbability ?? 0,
    age: f.age ?? 0,
  }));
}

type TfLike = { getBackend: () => string | null; setBackend: (name: string) => Promise<boolean>; ready: () => Promise<void> };

async function ensureBackend(): Promise<void> {
  const tf = faceapi.tf as unknown as TfLike;
  try {
    if (!tf.getBackend()) await tf.setBackend('webgl');
  } catch {
    /* fall through to the CPU backend */
  }
  if (!tf.getBackend()) await tf.setBackend('cpu');
  await tf.ready();
}

export async function detectMainSubject(img: ImageBitmap): Promise<DetectResult> {
  await loadModels();
  await ensureBackend();
  const canvas = toCanvas(img);
  let faces = await run(canvas, 416, 0.4);
  if (faces.length === 0) faces = await run(canvas, 608, 0.3);
  return { faces, mainIndex: pickMainFace(faces, canvas.width, canvas.height) };
}
