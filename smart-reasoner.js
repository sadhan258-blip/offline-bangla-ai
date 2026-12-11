export class SmartReasoner {
  // ১. প্রশ্নের বিষয়বস্তু বুঝে অটোমেটিক ক্যাটাগরি নির্ধারণ
  detectCategory(text) {
    const t = (text || "").toLowerCase();
    if (/(সূর্য|চাঁদ|গ্রহ|নক্ষত্র|মহাকাশ|ব্ল্যাক হোল|বিজ্ঞান|আলোর|পরমাণু|ডিএনএ|ভিটামিন)/.test(t)) {
      return "বিজ্ঞান ও মহাকাশ";
    }
    if (/(কম্পিউটার|কোড|সফটওয়্যার|হার্ডওয়্যার|ইন্টারনেট|এআই|ai|হ্যাকিং|নেটওয়ার্ক|অ্যাপ)/.test(t)) {
      return "প্রযুক্তি ও এআই";
    }
    if (/(পৃথিবী|মহাসাগর|পর্বত|দেশ|রাজধানী|আবিষ্কার|ইতিহাস|মরুভূমি)/.test(t)) {
      return "সাধারণ জ্ঞান";
    }
    return "ব্যক্তিগত নোট";
  }

  // ২. অফলাইনে তাৎক্ষণিক অঙ্ক, সময় ও তারিখ সমাধান
  solveQuickCommand(query) {
    const q = (query || "").trim();

    // বাংলা সংখ্যা ইংরেজিতে রূপান্তর করে হিসাব
    const bnToEn = q.replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
    if (/^[0-9+\-*/().\s]+$/.test(bnToEn) && /[+\-*/]/.test(bnToEn)) {
      try {
        const result = Function(`"use strict"; return (${bnToEn})`)();
        if (typeof result === "number" && Number.isFinite(result)) {
          return {
            answer: `হিসাবের ফলাফল: ${result}`,
            source: "স্মার্ট ক্যালকুলেটর"
          };
        }
      } catch {}
    }

    if (/(কয়টা বাজে|এখন সময় কত|সময় কত)/.test(q)) {
      const now = new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });
      return { answer: `এখন সময় ${now}।`, source: "স্মার্ট ঘড়ি" };
    }

    if (/(আজ কী বার|আজকের তারিখ|কত তারিখ)/.test(q)) {
      const today = new Date().toLocaleDateString("bn-BD", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      });
      return { answer: `আজ ${today}।`, source: "স্মার্ট ক্যালেন্ডার" };
    }

    return null;
  }

  // ৩. মেমোরি থেকে কাছাকাছি আরেকটি প্রশ্ন সাজেস্ট করা
  suggestRelatedQuestion(memoryList, currentQuery) {
    if (!Array.isArray(memoryList) || memoryList.length < 2) return null;
    const currentCategory = this.detectCategory(currentQuery);
    const cleanCurrent = currentQuery.toLowerCase().trim();

    const related = memoryList.find(item =>
      item.q.toLowerCase().trim() !== cleanCurrent &&
      this.detectCategory(item.q) === currentCategory
    );

    return related ? related.q : null;
  }
}
