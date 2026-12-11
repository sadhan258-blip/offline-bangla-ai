export function generateQuiz(memoryList) {
  if (!Array.isArray(memoryList) || memoryList.length === 0) {
    return "মেমোরিতে এখনো কোনো প্রশ্ন-উত্তর নেই।";
  }
  const randomIndex = Math.floor(Math.random() * memoryList.length);
  const item = memoryList[randomIndex];
  return {
    question: item.q,
    answer: item.a
  };
}
