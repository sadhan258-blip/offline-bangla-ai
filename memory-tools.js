export function searchSingleMemory(memoryList, query) {
  const q = query.toLowerCase().trim();
  if (!q) return null;
  return memoryList.find(item =>
    item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
  ) || null;
}

export function deleteByQuestion(memoryList, targetQ) {
  return memoryList.filter(item => item.q !== targetQ);
}
