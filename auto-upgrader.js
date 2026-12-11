import { learnFromWeb } from "./auto-learner.js";

export class AutoUpgrader {
  constructor(storageKey = "memo_3d_neon_blue_brain_v1", versionKey = "memo_3d_brain_version") {
    this.storageKey = storageKey;
    this.versionKey = versionKey;
  }

  getVersion() {
    return Number(localStorage.getItem(this.versionKey) || 1);
  }

  bumpVersion() {
    const nextVer = this.getVersion() + 1;
    localStorage.setItem(this.versionKey, String(nextVer));
    return nextVer;
  }

  readList() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    } catch {
      return [];
    }
  }

  writeList(list) {
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  }

  // ১. ডুপ্লিকেট ও খালি এন্ট্রি মুছে মেমোরি পরিষ্কার করা
  cleanDuplicates() {
    const list = this.readList();
    const seen = new Set();
    const cleaned = [];

    for (const item of list) {
      const q = (item.q || "").trim();
      const a = (item.a || "").trim();
      const key = q.toLowerCase();
      if (!q || !a || seen.has(key)) continue;
      seen.add(key);
      cleaned.push({ ...item, q, a });
    }

    this.writeList(cleaned);
    return cleaned.length;
  }

  // ২. নির্বাচিত বা সব মেমোরি ওয়েব থেকে নতুন তথ্যে আপগ্রেড করা
  async upgradeKnowledgeBase(limit = 10) {
    if (!navigator.onLine) {
      return { ok: false, message: "ইন্টারনেট সংযোগ নেই। অনলাইনে এলে আপগ্রেড করুন।" };
    }

    const totalBeforeClean = this.cleanDuplicates();
    const list = this.readList();
    let upgradedCount = 0;

    const targetCount = Math.min(list.length, limit);
    for (let i = 0; i < targetCount; i++) {
      const fresh = await learnFromWeb(list[i].q);
      if (fresh && fresh.a) {
        list[i] = {
          ...list[i],
          a: fresh.a,
          updatedAt: fresh.updatedAt || new Date().toLocaleString("bn-BD"),
          upgraded: true
        };
        upgradedCount++;
      }
    }

    this.writeList(list);
    const newVersion = this.bumpVersion();

    return {
      ok: true,
      version: newVersion,
      totalItems: totalBeforeClean,
      upgradedCount,
      message: `ব্রেন ভার্সন v${newVersion}-এ আপগ্রেড হয়েছে! ${upgradedCount}টি তথ্য নতুন করে আপডেট হয়েছে।`
    };
  }
}
