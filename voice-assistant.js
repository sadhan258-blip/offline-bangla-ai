export class VoiceAssistant {
  constructor(lang = "bn-BD") {
    this.lang = lang;
    this.enabled = true;
    this.rate = 1.0;
    this.pitch = 1.05;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    return this.enabled;
  }

  // পড়ার আগে অপ্রয়োজনীয় চিহ্ন পরিষ্কার করা
  cleanForSpeech(text) {
    return (text || "")
      .replace(/[*#_`~>]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // স্মার্ট বাংলায় পড়ে শোনানো
  speak(text, mood = "normal") {
    if (!this.enabled || !("speechSynthesis" in window)) return false;

    const cleanText = this.cleanForSpeech(text);
    if (!cleanText) return false;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = this.lang;
    utterance.rate = mood === "fast" ? 1.15 : this.rate;
    utterance.pitch = mood === "excited" ? 1.18 : this.pitch;

    window.speechSynthesis.speak(utterance);
    return true;
  }

  // ভয়েস শুনে কমান্ড বা প্রশ্ন আলাদা করা
  listen(onResult, onError) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (onError) onError("এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়।");
      return null;
    }

    const recognition = new SpeechRec();
    recognition.lang = this.lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript.trim();
      const command = this.detectVoiceCommand(spokenText);
      if (onResult) onResult({ text: spokenText, command });
    };

    recognition.onerror = (event) => {
      if (onError) onError(event.error || "ভয়েস শুনতে সমস্যা হয়েছে।");
    };

    recognition.start();
    return recognition;
  }

  // ভয়েস কমান্ড শনাক্তকরণ
  detectVoiceCommand(spokenText) {
    const t = spokenText.toLowerCase();
    if (/(আপডেট করো|আপগ্রেড করো|রিফ্রেশ করো)/.test(t)) return "UPGRADE_BRAIN";
    if (/(কুইজ ধরো|কুইজ শুরু|প্রশ্ন করো)/.test(t)) return "START_QUIZ";
    if (/(ব্যাকআপ নাও|সেভ করো)/.test(t)) return "BACKUP_MEMORY";
    if (/(চুপ করো|থামো|বন্ধ করো)/.test(t)) {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      return "STOP_SPEAKING";
    }
    return "ASK_QUESTION";
  }
}
