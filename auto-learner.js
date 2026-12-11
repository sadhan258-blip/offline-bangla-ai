export async function learnFromWeb(topic) {
  const cleanTopic = topic.replace(/^শিখো\s*:\s*/i, "").trim();
  if (!cleanTopic || !navigator.onLine) return null;

  const url = `https://bn.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTopic)}`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json();
  if (!data.extract) return null;

  const shortAnswer = data.extract.split(/(?<=[।.!?])\s+/).slice(0, 2).join(" ");
  return {
    q: `${cleanTopic} কী?`,
    a: shortAnswer,
    updatedAt: new Date().toLocaleString("bn-BD")
  };
}
