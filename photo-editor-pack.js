// photo-editor-pack.js
// 3D AI Memo / Offline Bangla AI — Photo Editor, Filters, Frame & Merge Module

const PhotoEditorPack = (() => {
  const state = {
    image: null,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    grayscale: 0,
    sepia: 0,
    rotation: 0,
    flipX: false,
    frameColor: "transparent",
    frameWidth: 0
  };

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("No file provided"));
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          state.image = img;
          resetAdjustments();
          resolve(img);
        };
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("FileReader error"));
      reader.readAsDataURL(file);
    });
  }

  function loadImageFromDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        state.image = img;
        resetAdjustments();
        resolve(img);
      };
      img.onerror = () => reject(new Error("Invalid image data URL"));
      img.src = dataUrl;
    });
  }

  function resetAdjustments() {
    state.brightness = 100;
    state.contrast = 100;
    state.saturate = 100;
    state.grayscale = 0;
    state.sepia = 0;
    state.rotation = 0;
    state.flipX = false;
    state.frameColor = "transparent";
    state.frameWidth = 0;
  }

  function applyPreset(presetName) {
    resetAdjustments();
    switch (presetName) {
      case "vivid": // রঙিন ও উজ্জ্বল
        state.brightness = 106;
        state.contrast = 115;
        state.saturate = 145;
        break;
      case "warm": // ওয়ার্ম পোর্ট্রেট
        state.brightness = 105;
        state.contrast = 106;
        state.saturate = 120;
        state.sepia = 22;
        break;
      case "bw": // সাদা-কালো
        state.grayscale = 100;
        state.contrast = 118;
        break;
      case "vintage": // ভিন্টেজ
        state.sepia = 55;
        state.contrast = 108;
        state.brightness = 98;
        break;
      default: // স্বাভাবিক
        break;
    }
    return { ...state };
  }

  function setAdjustments(opts = {}) {
    if (typeof opts.brightness === "number") state.brightness = opts.brightness;
    if (typeof opts.contrast === "number") state.contrast = opts.contrast;
    if (typeof opts.saturate === "number") state.saturate = opts.saturate;
    if (typeof opts.grayscale === "number") state.grayscale = opts.grayscale;
    if (typeof opts.sepia === "number") state.sepia = opts.sepia;
    if (typeof opts.rotation === "number") state.rotation = opts.rotation % 360;
    if (typeof opts.flipX === "boolean") state.flipX = opts.flipX;
    return { ...state };
  }

  function rotate90() {
    state.rotation = (state.rotation + 90) % 360;
    return state.rotation;
  }

  function toggleFlipX() {
    state.flipX = !state.flipX;
    return state.flipX;
  }

  function setFrame(color = "#ffffff", width = 24) {
    state.frameColor = color;
    state.frameWidth = Math.max(0, Number(width) || 0);
    return { frameColor: state.frameColor, frameWidth: state.frameWidth };
  }

  function removeFrame() {
    state.frameColor = "transparent";
    state.frameWidth = 0;
  }

  function renderToCanvas(canvas) {
    if (!canvas || !state.image) return false;
    const ctx = canvas.getContext("2d");
    const img = state.image;

    const swapped = state.rotation === 90 || state.rotation === 270;
    const baseW = swapped ? img.height : img.width;
    const baseH = swapped ? img.width : img.height;
    const pad = state.frameWidth;

    canvas.width = baseW + pad * 2;
    canvas.height = baseH + pad * 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ফ্রেম বা ব্যাকগ্রাউন্ড
    if (pad > 0 && state.frameColor !== "transparent") {
      ctx.fillStyle = state.frameColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.scale(state.flipX ? -1 : 1, 1);

    ctx.filter = `brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturate}%) grayscale(${state.grayscale}%) sepia(${state.sepia}%)`;
    ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height);
    ctx.restore();

    return true;
  }

  async function mergePhotosSideBySide(filesOrUrls, targetCanvas, gap = 16, bgColor = "#0f172a") {
    if (!targetCanvas || !Array.isArray(filesOrUrls) || filesOrUrls.length < 2) {
      throw new Error("At least 2 images are required to merge");
    }

    const loadedImgs = await Promise.all(
      filesOrUrls.map((item) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error("Failed loading image for merge"));
          if (item instanceof File) {
            const reader = new FileReader();
            reader.onload = () => { img.src = reader.result; };
            reader.readAsDataURL(item);
          } else {
            img.src = item;
          }
        });
      })
    );

    const targetH = Math.max(...loadedImgs.map((i) => i.height));
    const scaledWidths = loadedImgs.map((i) => Math.round((i.width / i.height) * targetH));
    const totalW =
      scaledWidths.reduce((a, b) => a + b, 0) + gap * (loadedImgs.length + 1);

    targetCanvas.width = totalW;
    targetCanvas.height = targetH + gap * 2;

    const ctx = targetCanvas.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);

    let cursorX = gap;
    loadedImgs.forEach((img, idx) => {
      const w = scaledWidths[idx];
      ctx.drawImage(img, cursorX, gap, w, targetH);
      cursorX += w + gap;
    });

    return targetCanvas.toDataURL("image/jpeg", 0.88);
  }

  function exportEditedPhoto(canvas, filename = "edited-photo.jpg", quality = 0.9) {
    if (!canvas) return null;
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return dataUrl;
  }

  function savePhotoToStorage(canvas, storageKey = "memo3d_saved_photos_v1", quality = 0.7) {
    if (!canvas) return false;
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const list = JSON.parse(localStorage.getItem(storageKey) || "[]");
    list.push({ time: new Date().toISOString(), image: dataUrl });
    localStorage.setItem(storageKey, JSON.stringify(list));
    return true;
  }

  return {
    loadImageFromFile,
    loadImageFromDataUrl,
    resetAdjustments,
    applyPreset,
    setAdjustments,
    rotate90,
    toggleFlipX,
    setFrame,
    removeFrame,
    renderToCanvas,
    mergePhotosSideBySide,
    exportEditedPhoto,
    savePhotoToStorage
  };
})();
