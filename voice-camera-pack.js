// voice-camera-pack.js
// 3D AI Memo / Offline Bangla AI — Voice, TTS, Camera & Storage Helpers

const VoiceCameraPack = (() => {
  let activeStream = null;
  let recognitionInstance = null;

  function speakBanglaText(text, options = {}) {
    if (!text) return false;
    if (!("speechSynthesis" in window)) {
      console.warn("SpeechSynthesis is not supported in this environment.");
      return false;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text));
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const banglaVoice = voices.find(
      (v) => v.lang && v.lang.toLowerCase().startsWith("bn")
    );

    utterance.lang = options.lang || (banglaVoice ? banglaVoice.lang : "bn-BD");
    if (banglaVoice) {
      utterance.voice = banglaVoice;
    }
    utterance.rate = options.rate || 0.98;
    utterance.pitch = options.pitch || 1.0;

    if (typeof options.onStart === "function") utterance.onstart = options.onStart;
    if (typeof options.onEnd === "function") utterance.onend = options.onEnd;
    if (typeof options.onError === "function") utterance.onerror = options.onError;

    window.speechSynthesis.speak(utterance);
    return true;
  }

  async function startVoiceRecognition(handlers = {}) {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (typeof handlers.onError === "function") {
        handlers.onError("unsupported");
      }
      return false;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStream.getTracks().forEach((track) => track.stop());
      } catch (permErr) {
        if (typeof handlers.onError === "function") {
          handlers.onError(permErr.name || "not-allowed");
        }
        return false;
      }
    }

    if (recognitionInstance) {
      try {
        recognitionInstance.abort();
      } catch (_) {}
    }

    const rec = new SpeechRecognition();
    rec.lang = handlers.lang || "bn-BD";
    rec.interimResults = Boolean(handlers.interimResults);
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      if (typeof handlers.onStart === "function") handlers.onStart();
    };

    rec.onresult = (event) => {
      const lastIndex = event.results.length - 1;
      const transcript = event.results[lastIndex][0].transcript;
      if (typeof handlers.onResult === "function") {
        handlers.onResult(transcript, event);
      }
    };

    rec.onerror = (event) => {
      if (typeof handlers.onError === "function") {
        handlers.onError(event.error || "unknown");
      }
    };

    rec.onend = () => {
      if (typeof handlers.onEnd === "function") handlers.onEnd();
    };

    recognitionInstance = rec;
    rec.start();
    return true;
  }

  function stopVoiceRecognition() {
    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (_) {}
    }
  }

  async function startCamera(videoElement, facingMode = "environment") {
    if (!videoElement) throw new Error("Video element not found");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Camera API not supported");
    }

    stopCamera(videoElement);

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode },
      audio: false
    });

    activeStream = stream;
    videoElement.srcObject = stream;
    videoElement.setAttribute("playsinline", "true");
    videoElement.style.display = "block";
    await videoElement.play();
    return stream;
  }

  function stopCamera(videoElement = null) {
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      activeStream = null;
    }
    if (videoElement) {
      videoElement.srcObject = null;
      videoElement.style.display = "none";
    }
  }

  function takeCameraSnapshot(videoElement, canvasElement, quality = 0.75) {
    if (!videoElement || !canvasElement || !videoElement.videoWidth) {
      return null;
    }
    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;
    const ctx = canvasElement.getContext("2d");
    ctx.drawImage(videoElement, 0, 0);
    return canvasElement.toDataURL("image/jpeg", quality);
  }

  function exportAppBackup(dataObj, filename = "offline-bangla-ai-backup.json") {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        data: dataObj
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function restoreAppBackupFromText(jsonText) {
    const parsed = JSON.parse(jsonText);
    return parsed && parsed.data !== undefined ? parsed.data : parsed;
  }

  function resetAppStorage(keysToRemove = []) {
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  }

  return {
    speakBanglaText,
    startVoiceRecognition,
    stopVoiceRecognition,
    startCamera,
    stopCamera,
    takeCameraSnapshot,
    exportAppBackup,
    restoreAppBackupFromText,
    resetAppStorage
  };
})();
