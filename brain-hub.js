import { learnFromWeb } from "./auto-learner.js";
import { generateQuiz } from "./quiz-engine.js";
import { searchSingleMemory, deleteByQuestion } from "./memory-tools.js";

export class BrainHub {
  constructor(storageKey = "memo_3d_neon_blue_brain_v1") {
    this.storageKey = storageKey;
  }

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    } catch {
      return [];
    }
  }

  saveAll(list) {
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  }

  addOrUpdate(q, a) {
    const cleanQ = (q || "").trim();
    const cleanA = (a || "").trim();
    if (!cleanQ || !cleanA) return false;

    const list = this.getAll();
    const idx = list.findIndex(item => item.q.toLowerCase() === cleanQ.toLowerCase());
    const entry = { q: cleanQ, a: cleanA, updatedAt: new Date().toLocaleString("bn-BD") };

    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);

    this.saveAll(list);
    return true;
  }

  async askOrAutoLearn(query) {
    const list = this.getAll();
    const localMatch = searchSingleMemory(list, query);
    if (localMatch) {
      return { answer: localMatch.a, source: "লোকাল মেমোরি" };
    }

    const webItem = await learnFromWeb(query);
    if (webItem && webItem.a) {
      this.addOrUpdate(webItem.q, webItem.a);
      return { answer: webItem.a, source: "ইন্টারনেট থেকে নতুন শেখা" };
    }

    return null;
  }

  nextQuiz() {
    return generateQuiz(this.getAll());
  }

  removeQuestion(q) {
    const updated = deleteByQuestion(this.getAll(), q);
    this.saveAll(updated);
    return updated.length;
  }
}
