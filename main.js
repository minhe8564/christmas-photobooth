import { decorate } from "./effects";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
const $ = (s) => document.querySelector(s);
const stage = $("section"),
  camera = $("#camera"),
  video = $("video"),
  output = $("output"),
  sample = new Image(),
  album = $("#album"),
  gallery = $("article");
sample.src = "./sample.jpg";
const names = [
  "산타 모자",
  "빨간 코",
  "크리스마스 트리",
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
  timer,
  countdown,
  audio,
  monitor;
const tiles = names.map((name, i) => {
  const button = document.createElement("button");
  button.innerHTML = "<canvas></canvas><span>" + name + "</span>";
  button.title = name;
  button.onclick = () => {
    if (all) show(false, i);
    else if (current === 5) toggle();
    else show(true);
  };
  stage.append(button);
  return { button, c: button.firstChild.getContext("2d", { alpha: false }) };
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
  $("#grid").classList.toggle("active", all);
  $("#single").classList.toggle("active", !all);
  $("#effects").classList.toggle("active", all);
  $("#cake").hidden = all || current !== 5;
  stopMic();
  setLit(true);
}
$("#effects").onclick = () => show(!all);
$("#grid").onclick = () => show(true);
$("#single").onclick = () => show(false);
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
  audio?.stream.getTracks().forEach((track) => track.stop());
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
  face = null;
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
        width: { ideal: 1920 },
        height: { ideal: 1080 },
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
    message("카메라 연결과 권한을 확인해 주세요. 예시 사진으로 계속합니다.");
  } finally {
    camera.disabled = false;
  }
};
window.addEventListener("pagehide", stopCamera);
function track(now) {
  if (!live || !detector || now - lastDetection < 70 || video.readyState < 2)
    return;
  lastDetection = now;
  try {
    const detection = detector.detectForVideo(video, now).detections[0];
    if (!detection) {
      face = null;
      return;
    }
    const [a, b, n] = detection.keypoints;
    const dx = Math.abs(b.x - a.x) * video.videoWidth,
      dy = (b.y - a.y) * video.videoHeight;
    const next = {
      x: (1 - n.x) * video.videoWidth,
      y: n.y * video.videoHeight,
      size: Math.hypot(dx, dy) * 2.25,
      angle: -Math.atan2(dy, dx),
    };
    if (face) for (const k in next) next[k] = 0.6 * next[k] + 0.4 * face[k];
    face = next;
  } catch (e) {
    console.error(e);
    detector = null;
    message("얼굴 추적이 중단되었습니다.");
  }
}
function render(c, id, now, photo = false) {
  const canvas = c.canvas;
  const ratio = canvas.clientWidth / canvas.clientHeight;
  if (!Number.isFinite(ratio) || !ratio) return;
  const H = photo
      ? 1080
      : Math.min(
          all ? 540 : 1080,
          Math.round(canvas.clientHeight * devicePixelRatio),
        ),
    W = Math.round(H * ratio);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const w = 400 * ratio;
  const sw = live ? video.videoWidth : 1536,
    sh = live ? video.videoHeight : 1024;
  const scale = Math.max(400 / (live ? sh : 740), w / sw);
  const x = (w - sw * scale) / 2,
    y = 200 - (live ? sh / 2 : 548) * scale;
  c.save();
  c.scale(H / 400, H / 400);
  c.save();
  if (live) {
    c.translate(w, 0);
    c.scale(-1, 1);
  }
  c.drawImage(live ? video : sample, x, y, sw * scale, sh * scale);
  c.restore();
  const point = live
    ? face || { x: sw / 2, y: sh * 0.55, size: sh * 0.28, angle: 0 }
    : { x: 775, y: 587, size: 210, angle: 0 };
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
  last = now;
  track(now);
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
function cancel() {
  clearInterval(countdown);
  clearTimeout(timer);
  countdown = null;
  output.className = "";
  output.textContent = "";
}
function shoot() {
  if (countdown) return cancel();

  cancel();
  let n = 3;
  output.className = "count";
  output.textContent = n;
  countdown = setInterval(() => {
    if (--n) {
      output.textContent = n;
      return;
    }
    cancel();
    const now = performance.now();
    let picture = tiles[current].c.canvas;
    if (all) {
      picture = document.createElement("canvas");
      const first = tiles[0].c.canvas;
      picture.width = first.width * 3 + 12;
      picture.height = first.height * 3 + 12;
      const ctx = picture.getContext("2d");
      ctx.fillRect(0, 0, picture.width, picture.height);
      tiles.forEach(({ c }, i) => {
        render(c, i, now);
        ctx.drawImage(
          c.canvas,
          (i % 3) * (first.width + 6),
          Math.floor(i / 3) * (first.height + 6),
        );
      });
    } else render(tiles[current].c, current, now, true);
    const url = picture.toDataURL("image/jpeg", 0.94);
    stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
    album.style.backgroundImage = "url(" + url + ")";
    album.firstElementChild.toggleAttribute("hidden", true);
    const item = document.createElement("section-photo");
    item.innerHTML =
      "<img><div><a download>사진 저장</a><button>삭제</button></div>";
    item.querySelector("img").src = url;
    const link = item.querySelector("a");
    link.href = url;
    link.download = "Christmas-" + Date.now() + ".jpg";
    item.querySelector("button").onclick = () => {
      item.remove();
      const first = gallery.querySelector("img");
      album.style.backgroundImage = first ? "url(" + first.src + ")" : "";
      album.firstElementChild.toggleAttribute("hidden", !!first);
      if (!first) $("dialog").close();
    };
    gallery.prepend(item);
    message("촬영 완료 · 오른쪽 아래 사진을 눌러 저장하세요");
  }, 1000);
}
$("#snap").onclick = shoot;
album.onclick = () => {
  if (!gallery.childElementCount) return message("촬영한 사진이 없습니다.");
  cancel();
  $("dialog").showModal();
  $("dialog").scrollTop = 0;
};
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
sample.decode().then(() => requestAnimationFrame(loop));
