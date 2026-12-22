import { createCapture } from "./capture";
import { decorate } from "./effects";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
const $ = (s) => document.querySelector(s);
const stage = $("section"),
  camera = $("#camera"),
  video = $("video"),
  output = $("output"),
  album = $("#album"),
  gallery = $("article");

const names = [
  "산타 모자",
  "빨간 코",
  "트리 가면",
  "크리스마스 조명",
  "내리는 눈",
  "케이크 촛불 불기",
  "산타 수염",
  "루돌프 뿔",
  "눈사람",
];
let all = true,
  current = 0,
  lit = true,
  live = false,
  detector,
  face,
  lastDetection = 0,
  lastSeen = 0,
  targetFace,
  timer,
  countdown,
  audio,
  monitor;
const tiles = names.map((name, i) => {
  const button = document.createElement("button");
  button.className =
    "relative isolate size-full overflow-hidden bg-radial from-[#343437] to-[#19191b]";
  button.innerHTML = `<canvas class="absolute inset-0 -z-10 size-full"></canvas><span class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/45 to-transparent pt-6 pb-2.5 text-[clamp(12px,1.05vw,15px)] max-sm:text-[11px] sideways:pb-1 sideways:text-[11px] font-medium text-shadow-lg group-[.one]:hidden">${name}</span>`;
  button.title = name;
  button.onclick = () => {
    if (all) show(false, i);
    else if (current === 5) toggle();
    else show(true);
  };
  stage.append(button);
  return { button, c: button.firstChild.getContext("2d") };
});
function message(s) {
  if (countdown) return;
  clearTimeout(timer);
  output.textContent = s;
  timer = setTimeout(() => (output.textContent = ""), 2700);
}
function show(grid, index = current) {
  cancel();
  current = index;
  all = grid;
  stage.classList.toggle("one", !all);
  tiles.forEach(({ button }, i) => (button.hidden = !all && i !== current));
  $("#effects").setAttribute("aria-pressed", all);

  $("#cake").hidden = all || current !== 5;
  stopMic();
  setLit(true);
}
$("#effects").onclick = () => show(!all);

function setLit(value) {
  lit = value;
  $("#flame").textContent = lit ? "촛불 끄기" : "다시 켜기";
}
function toggle() {
  setLit(!lit);
  stopMic();
}
$("#flame").onclick = toggle;
function stopMic() {
  clearInterval(monitor);
  audio?.stream?.getTracks().forEach((track) => track.stop());
  audio?.context.close();
  audio = null;
  $("#mic").textContent = "마이크로 불기";
}
$("#mic").onclick = async () => {
  if (audio) return stopMic();
  const btn = $("#mic");
  btn.disabled = true;
  try {
    const context = new AudioContext();
    audio = { context };
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { noiseSuppression: false, autoGainControl: false },
    });
    if (audio?.context !== context) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    audio.stream = stream;
    await context.resume();
    if (audio?.context !== context) return;
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const data = new Float32Array(analyser.fftSize);
    setLit(true);
    btn.textContent = "후 불어보세요 · 중지";
    let hits = 0;
    monitor = setInterval(() => {
      analyser.getFloatTimeDomainData(data);
      hits =
        data.reduce((s, x) => s + x * x, 0) / data.length > 0.002
          ? hits + 1
          : 0;
      if (hits >= 3) toggle();
    }, 60);
  } catch {
    stopMic();
    message("마이크를 사용할 수 없어요. 촛불 끄기를 눌러주세요.");
  } finally {
    btn.disabled = false;
  }
};
async function loadDetector() {
  try {
    const { FaceDetector } = await import("@mediapipe/tasks-vision");
    detector = await FaceDetector.createFromOptions(
      { wasmLoaderPath, wasmBinaryPath },
      {
        baseOptions: { modelAssetPath: "./face.tflite" },
        runningMode: "VIDEO",
      },
    );
  } catch (e) {
    console.error(e);
    message("얼굴 추적을 불러오지 못해 중앙에 표시합니다.");
  }
}
function stopCamera() {
  cancel();
  live = false;
  targetFace = face = null;
  video.srcObject?.getTracks().forEach((t) => t.stop());
  video.srcObject = null;
  camera.classList.remove("on");
  camera.lastElementChild.textContent = "카메라 켜기";
  stopMic();
}
camera.onclick = async () => {
  if (live) return stopCamera();
  camera.disabled = true;
  try {
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 3840 },
        height: { ideal: 2160 },
        frameRate: { ideal: 30 },
        facingMode: "user",
      },
    });
    await video.play();
    live = true;
    camera.classList.add("on");
    camera.lastElementChild.textContent = "카메라 끄기";
    video.srcObject.getVideoTracks()[0].onended = stopCamera;
    if (!detector) loadDetector();
  } catch {
    stopCamera();
    message("카메라 연결과 권한을 확인해 주세요.");
  } finally {
    camera.disabled = false;
  }
};
window.addEventListener("pagehide", stopCamera);
// A phone can swap the video dimensions after the viewport has rotated.
video.addEventListener("resize", () => {
  targetFace = face = null;
  lastDetection = 0;
});
function track(now) {
  if (!live || !detector || now - lastDetection < 48 || video.readyState < 2)
    return;
  lastDetection = now;
  try {
    const detection = detector.detectForVideo(video, now).detections[0];
    if (!detection) return;
    lastSeen = now;
    const [a, b, n] = detection.keypoints;
    const dx = Math.abs(b.x - a.x) * video.videoWidth,
      dy = (b.y - a.y) * video.videoHeight;
    targetFace = {
      x: (1 - n.x) * video.videoWidth,
      y: n.y * video.videoHeight,
      size: Math.hypot(dx, dy) * 2.25,
      angle: -Math.atan2(dy, dx),
    };
    if (!face) face = { ...targetFace };
  } catch (e) {
    console.error(e);
    targetFace = face = null;
    detector = null;
    message("얼굴 추적이 중단되었습니다.");
  }
}
// Preserve the visible crop while keeping exported pixels independent of window size.
function captureSize(canvas, count) {
  const ratio = canvas.clientWidth / canvas.clientHeight;
  // Stay under 16 megapixels for the full collage on constrained browsers.
  const height = Math.min(
    video.videoHeight,
    video.videoWidth / ratio,
    ratio < 1 ? 3840 : 2160,
    (ratio < 1 ? 2160 : 3840) / ratio,
    Math.sqrt(16000000 / ratio) / count,
  );
  return {
    width: 2 * Math.floor((height * ratio) / 2),
    height: 2 * Math.floor(height / 2),
  };
}

function render(c, id, now) {
  const canvas = c.canvas;
  if (!capture.recording) {
    const density = Math.max(1.5, devicePixelRatio);
    const height = Math.min(
      all ? 720 : 2160,
      Math.round(canvas.clientHeight * density),
    );
    const width = Math.round(
      (height * canvas.clientWidth) / canvas.clientHeight,
    );
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }
  drawFrame(c, id, now);
}

// Share the camera pass across all nine effects, including the shutter frame.
const gridBase = document.createElement("canvas");
const gridContext = gridBase.getContext("2d", { alpha: false });
let gridTime = -1;
function drawCamera(c, width, height, scale) {
  c.save();
  c.setTransform(
    -scale,
    0,
    0,
    scale,
    (width + video.videoWidth * scale) / 2,
    (height - video.videoHeight * scale) / 2,
  );
  c.imageSmoothingQuality = "high";
  c.filter = "contrast(104%) saturate(105%)";
  c.drawImage(video, 0, 0);
  c.restore();
}

function drawFrame(c, id, now) {
  const { width, height } = c.canvas;
  const w = (400 * width) / height;
  c.save();
  c.scale(height / 400, height / 400);
  c.imageSmoothingQuality = "high";
  if (!live) {
    c.clearRect(0, 0, w, 400);
    decorate(c, id, w, now / 1000, null, lit);
    c.restore();
    return;
  }
  const sw = video.videoWidth,
    sh = video.videoHeight;
  // Recordings and four-shot collages keep the dimensions of the first frame.
  const turned =
    !all &&
    (sw > sh) !== (width > height) &&
    (width > height) !== (stage.clientWidth > stage.clientHeight);
  const scale = turned ? Math.min(400 / sh, w / sw) : Math.max(400 / sh, w / sw);
  if (turned) {
    c.fillStyle = "#101011";
    c.fillRect(0, 0, w, 400);
    c.beginPath();
    c.rect((w - sw * scale) / 2, (400 - sh * scale) / 2, sw * scale, sh * scale);
    c.clip();
  }
  const x = (w - sw * scale) / 2,
    y = (400 - sh * scale) / 2;
  const pixelScale = (scale * height) / 400;
  if (all) {
    if (
      gridTime !== now ||
      gridBase.width !== width ||
      gridBase.height !== height
    ) {
      if (gridBase.width !== width) gridBase.width = width;
      if (gridBase.height !== height) gridBase.height = height;
      drawCamera(gridContext, width, height, pixelScale);
      gridTime = now;
    }
    c.drawImage(gridBase, 0, 0, w, 400);
  } else {
    drawCamera(c, width, height, pixelScale);
  }
  // Keep the last pose through short detection gaps, then fade out.
  if (detector && [0, 1, 2, 6, 7, 8].includes(id)) {
    if (!face) {
      c.restore();
      return;
    }
    c.globalAlpha = Math.min(1, Math.max(0, (lastSeen + 360 - now) / 160));
  }
  const point = face || { x: sw / 2, y: sh * 0.55, size: sh * 0.28, angle: 0 };
  decorate(
    c,
    id,
    w,
    now / 1000,
    {
      x: x + point.x * scale,
      y: y + point.y * scale,
      size: point.size * scale,
      angle: point.angle,
    },
    lit,
  );
  c.restore();
}
let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (now - last < 32) return;
  const elapsed = now - last;
  last = now;
  if (live && (!video.videoWidth || !video.videoHeight || video.readyState < 2)) return;
  track(now);
  if (now - lastSeen > 360) targetFace = face = null;
  if (face && targetFace) {
    for (const key of ["x", "y", "angle", "size"]) {
      const smoothing = key === "size" ? 85 : 40;
      face[key] +=
        (targetFace[key] - face[key]) * (1 - Math.exp(-elapsed / smoothing));
    }
  }
  tiles.forEach(({ button, c }, i) => {
    if (
      !button.hidden &&
      (live || i === 3 || i === 4 || i === 5 || now - lastStatic > 120)
    )
      render(c, i, now);
  });
  if (now - lastStatic > 120) lastStatic = now;
}
let lastStatic = -Infinity;
const capture = createCapture({
  captureSize,
  drawFrame,
  tiles,
  getCurrent: () => current,
  isGrid: () => all,
  album,
  gallery,
  message,
  cancel,
});
function cancel() {
  capture.stop();
  clearInterval(countdown);
  clearTimeout(timer);
  countdown = null;
  delete output.dataset.count;
  output.textContent = "";
}
function shoot() {
  if (!live) return camera.click();
  if (countdown) return cancel();
  if (capture.stop()) return;
  if (all && capture.mode !== "single") show(false);

  cancel();
  let n = 3;
  output.dataset.count = "";
  output.textContent = n;
  countdown = setInterval(() => {
    if (--n) {
      output.textContent = n;
      return;
    }
    cancel();
    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight)
      return message("카메라가 준비되면 다시 촬영해 주세요.");
    capture.take();
  }, 1000);
}
$("#snap").onclick = shoot;
album.onclick = () => {
  if (!gallery.childElementCount) return message("촬영한 사진이 없습니다.");
  cancel();
  $("dialog").showModal();
  $("dialog").scrollTop = 0;
};
$("dialog").onclose = () =>
  gallery.querySelectorAll("video").forEach((v) => v.pause());
$("#close").onclick = () => $("dialog").close();
window.onkeydown = (e) => {
  if ($("dialog").open || e.repeat) return;
  if (e.code === "Space") {
    e.preventDefault();
    shoot();
  }
  if (e.key === "Escape") countdown ? cancel() : show(true);
  if (e.key === "ArrowRight" || e.key === "ArrowLeft")
    show(false, (current + (e.key === "ArrowRight" ? 1 : 8)) % 9);
};
show(true);
requestAnimationFrame(loop);
