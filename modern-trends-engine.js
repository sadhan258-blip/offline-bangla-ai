import { learnFromWeb } from "./auto-learner.js";

export class ModernTrendsEngine {
  constructor() {
    this.trendingTopics = [
      "কৃত্রিম বুদ্ধিমত্তা",
      "কোয়ান্টাম কম্পিউটিং",
      "মঙ্গল গ্রহ",
      "সাইবার নিরাপত্তা",
      "ব্লকচেইন"
    ];

    this.modernBriefs = [
      {
        q: "AI এজেন্ট কী?",
        a: "AI এজেন্ট হলো এমন একটি বুদ্ধিমান সিস্টেম যা শুধু প্রশ্নের উত্তর দেয় না, বরং লক্ষ্য নির্ধারণ করে ধাপে ধাপে কাজ সম্পন্ন করতে পারে।"
      },
      {
        q: "Prompt Engineering কী?",
        a: "AI থেকে সবচেয়ে নির্ভুল ও কাজের উত্তর পাওয়ার জন্য স্পষ্ট, নির্দিষ্ট ও গঠনমূলক নির্দেশনা বা প্রশ্ন লেখার কৌশলকে Prompt Engineering বলে।"
      },
      {
        q: "কোয়ান্টাম কম্পিউটিং কীভাবে কাজ করে?",
        a: "সাধারণ বিটের পরিবর্তে কোয়ান্টাম বিট বা কিউবিট (Qubit) ব্যবহার করে জটিল হিসাব ও সিমুলেশন অত্যন্ত দ্রুত সমাধান করে।"
      },
      {
        q: "ডিজিটাল প্রাইভেসি কেন গুরুত্বপূর্ণ?",
        a: "ব্যক্তিগত ডেটা, পাসওয়ার্ড ও অনলাইন কার্যক্রম সুরক্ষিত রাখতে এবং অনাকাঙ্ক্ষিত নজরদারি বা ডেটা চুরি ঠেকাতে ডিজিটাল প্রাইভেসি অপরিহার্য।"
      }
    ];
  }

  // বর্তমান যুগের কাজ অনুযায়ী স্মার্ট প্রম্পট তৈরি
  buildSmartPrompt(goal, style = "সহজ বাংলায় ধাপে ধাপে") {
    const cleanGoal = (goal || "").trim();
    if (!cleanGoal) return "দয়া করে একটি কাজের লক্ষ্য বা বিষয় লিখুন।";

    return [
      `ভূমিকা: তুমি একজন দক্ষ ও বাস্তববাদী বিশেষজ্ঞ।`,
      `লক্ষ্য: "${cleanGoal}" বিষয়ে আমাকে সাহায্য করো।`,
      `শৈলী: ${style} বুঝিয়ে বলো।`,
      `আউটপুট: প্রথমে মূল সারসংক্ষেপ দাও, তারপর কার্যকরী ধাপ ও একটি বাস্তব উদাহরণ যোগ করো।`
    ].join("\n");
  }

  // বর্তমান যুগের প্রাথমিক জ্ঞান মেমোরিতে লোড করার ডেটা
  getModernSeedItems() {
    return this.modernBriefs.map(item => ({
      ...item,
      category: "আধুনিক প্রযুক্তি ও ভবিষ্যৎ",
      updatedAt: new Date().toLocaleString("bn-BD")
    }));
  }

  // ট্রেন্ডিং বিষয়গুলো নেট থেকে সংগ্রহ করা
  async fetchTrendingKnowledge() {
    if (!navigator.onLine) return [];
    const results = [];

    for (const topic of this.trendingTopics) {
      try {
        const learned = await learnFromWeb(topic);
        if (learned && learned.a) {
          results.push({
            ...learned,
            category: "বর্তমান ট্রেন্ড",
            upgraded: true
          });
        }
      } catch {}
    }
    return results;
  }
}
