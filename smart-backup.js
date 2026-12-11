export class SmartBackup {
  constructor(storageKey = "memo_3d_neon_blue_brain_v1") {
    this.storageKey = storageKey;
  }

  getList() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    } catch {
      return [];
    }
  }

  saveList(list) {
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  }

  // মেমোরির সংক্ষিপ্ত পরিসংখ্যান
  getStats() {
    const list = this.getList();
    const upgradedCount = list.filter(item => item.upgraded).length;
    return {
      total: list.length,
      upgraded: upgradedCount,
      manualOrAuto: list.length - upgradedCount
    };
  }

  // ব্যাকআপ ফাইল ডাউনলোড করা
  downloadBackup(filename = "offline-ai-memory-backup.json") {
    const payload = {
      exportedAt: new Date().toISOString(),
      items: this.getList()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ব্যাকআপ টেক্সট বা JSON থেকে নতুন ডেটা যুক্ত করা
  importFromText(rawText) {
    if (!rawText || !rawText.trim()) return 0;

    let incoming = [];
    try {
      const parsed = JSON.parse(rawText);
      if (Array.isArray(parsed)) incoming = parsed;
      else if (Array.isArray(parsed.items)) incoming = parsed.items;
    } catch {
      const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      for (const line of lines) {
        const cleaned = line.replace(/^শেখাও\s*:\s*/i, "").trim();
        const eqIdx = cleaned.indexOf("=");
        if (eqIdx > -1) {
          incoming.push({
            q: cleaned.slice(0, eqIdx).trim(),
            a: cleaned.slice(eqIdx + 1).trim()
          });
        }
      }
    }

    const current = this.getList();
    let added = 0;

    for (const item of incoming) {
      if (!item || !item.q || !item.a) continue;
      const q = String(item.q).trim();
      const a = String(item.a).trim();
      if (!q || !a) continue;

      const exists = current.some(c => c.q.toLowerCase() === q.toLowerCase());
      if (!exists) {
        current.unshift({ q, a, importedAt: new Date().toLocaleString("bn-BD") });
        added++;
      }
    }

    if (added > 0) this.saveList(current);
    return added;
  }
}
