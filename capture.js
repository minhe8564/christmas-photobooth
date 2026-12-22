// Render each shot at camera resolution, without labels or controls.
export function createCapture({
  tiles,
  captureSize,
  drawFrame,
  getCurrent,
  isGrid,
  album,
  gallery,
  message,
  cancel,
}) {
  const snap = document.querySelector("#snap");
  const modes = [...document.querySelectorAll(".modes button")];
  let mode, recorder, interval;
  const current = () => tiles[getCurrent()].c.canvas;
  function select(button) {
    mode = button.id;
    modes.forEach((b) => {
      b.setAttribute("aria-pressed", b === button);
    });
    snap.classList.toggle("video", mode === "movie");
    snap.title = button.title + " (스페이스)";
  }
  modes.forEach(
    (b) =>
      (b.onclick = () => {
        cancel();
        select(b);
      }),
  );
  select(modes[1]);
  function update() {
    const first = gallery.querySelector("img,video");
    album.hidden = !first;
    if (first?.tagName === "IMG") {
      const thumbnail = first.cloneNode();
      thumbnail.className = "size-full object-cover";
      album.replaceChildren(thumbnail);
    } else album.textContent = first ? "▶" : "";
    if (!first) gallery.closest("dialog").close();
  }
  function save(blob, video = false) {
    if (!blob) return message("저장에 실패했습니다.");
    const item = document.createElement("div");

    const media = document.createElement(video ? "video" : "img");
    media.className = "mt-4 mb-1.5 w-full max-h-[calc(90dvh_-_132px)] object-contain rounded-md";
    media.src = URL.createObjectURL(blob);
    if (video) media.controls = media.playsInline = true;
    const controls = document.createElement("div");
    controls.className = "flex justify-between items-center";
    const link = document.createElement("a");
    link.href = media.src;
    link.download =
      "Christmas-" +
      Date.now() +
      "." +
      (video ? (blob.type.includes("mp4") ? "mp4" : "webm") : "jpg");
    link.textContent = video ? "동영상 저장" : "사진 저장";
    const remove = document.createElement("button");
    remove.textContent = "삭제";
    remove.onclick = () => {
      URL.revokeObjectURL(media.src);
      item.remove();
      update();
    };
    controls.append(link, remove);
    item.append(media, controls);
    gallery.prepend(item);
    update();
  }
  function take() {
    const canvas = current();
    if (mode === "movie") {
      if (!canvas.captureStream || !window.MediaRecorder)
        return message("이 브라우저에서는 동영상 녹화를 지원하지 않습니다.");
      const { width, height } = captureSize(canvas, 1);
      canvas.width = width;
      canvas.height = height;
      drawFrame(tiles[getCurrent()].c, getCurrent(), performance.now());
      const stream = canvas.captureStream(30);
      const chunks = [];
      try {
        recorder = new MediaRecorder(stream, {
          videoBitsPerSecond: Math.min(
            40000000,
            Math.max(6000000, width * height * 6),
          ),
        });
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          save(new Blob(chunks, { type: recorder.mimeType }), true);
          canvas.classList.remove("object-contain");
          recorder = null;
          snap.classList.remove("recording");
          modes.forEach((b) => (b.disabled = false));
          select(modes[2]);
        };
        recorder.start();
        // Keep the recorded aspect ratio visible when the phone turns.
        canvas.classList.add("object-contain");
        modes.forEach((b) => (b.disabled = true));
        snap.classList.add("recording");
        snap.title = "녹화 중지";
      } catch {
        stream.getTracks().forEach((t) => t.stop());
        recorder = null;
        message("녹화를 시작할 수 없습니다.");
      }
      return;
    }
    const count = mode === "four" ? 2 : isGrid() ? 3 : 1;
    const result = document.createElement("canvas");
    const { width, height } = captureSize(canvas, count);
    const shot = document.createElement("canvas");
    shot.width = width;
    shot.height = height;
    const shotContext = shot.getContext("2d", { alpha: false });
    const shutterTime = performance.now();
    result.width = width * count;
    result.height = height * count;
    const ctx = result.getContext("2d");
    const flash = () =>
      document
        .querySelector("section")
        .animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 180 });
    let i = 0;
    function frame() {
      const effect = count === 3 ? i : getCurrent();
      drawFrame(
        shotContext,
        effect,
        count === 2 ? performance.now() : shutterTime,
      );
      ctx.drawImage(shot, (i % count) * width, Math.floor(i / count) * height);
      i++;
      if (count === 2) flash();
      if (i === count * count) {
        clearInterval(interval);
        interval = null;
        result.toBlob((blob) => save(blob), "image/jpeg", 0.98);
      }
    }
    if (count === 2) {
      interval = setInterval(frame, 950);
      frame();
    } else {
      while (i < count * count) frame();
      flash();
    }
  }
  function stop() {
    if (recorder) {
      if (recorder.state !== "inactive") recorder.stop();
      return true;
    }
    if (interval) {
      clearInterval(interval);
      interval = null;
      return true;
    }
    return false;
  }
  return {
    take,
    stop,
    get recording() {
      return recorder?.state === "recording";
    },
    get mode() {
      return mode;
    },
  };
}
