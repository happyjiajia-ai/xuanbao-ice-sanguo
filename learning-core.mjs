export const STORY_WORDS = [
  { id: "food", meaning: "粮食", location: "village" },
  { id: "boat", meaning: "船", location: "ferry" },
  { id: "help", meaning: "帮助", location: "camp" },
  { id: "wood", meaning: "木材", location: "grove" },
  { id: "people", meaning: "居民", location: "chapter2", chapter: 2 },
  { id: "home", meaning: "家", location: "chapter2", chapter: 2 },
  { id: "road", meaning: "道路", location: "chapter2", chapter: 2 },
  { id: "bridge", meaning: "桥", location: "chapter2", chapter: 2 },
  { id: "river", meaning: "江河", location: "chapter2", chapter: 2 },
  { id: "big", meaning: "大的", location: "chapter2", chapter: 2 },
  { id: "small", meaning: "小的", location: "chapter2", chapter: 2 },
  { id: "carry", meaning: "运送", location: "chapter2", chapter: 2 },
  { id: "send", meaning: "派出", location: "chapter2", chapter: 2 },
  { id: "first", meaning: "首先", location: "chapter2", chapter: 2 },
  { id: "wait", meaning: "等待", location: "chapter2", chapter: 2 },
  { id: "safe", meaning: "安全的", location: "chapter2", chapter: 2 },
];

const MODES = ["read", "listen", "speak", "write"];
const OUTCOMES = ["independent", "assisted", "guided"];

export function wordProgress(state, word) {
  return state.learning?.words?.[word] || { independent: 0, assisted: 0, guided: 0, modes: {}, independentModes: {} };
}

export function practiceLevel(state, word) {
  const progress = wordProgress(state, word);
  return progress.independent >= 2 && Object.keys(progress.independentModes || {}).length >= 2 ? 2 : 1;
}

export function recordPractice(state, word, mode, outcome) {
  if (!STORY_WORDS.some(item => item.id === word) || !MODES.includes(mode) || !OUTCOMES.includes(outcome)) return null;
  const next = structuredClone(state);
  next.learning ||= { words: {} };
  next.learning.words ||= {};
  const progress = next.learning.words[word] ||= { independent: 0, assisted: 0, guided: 0, modes: {}, independentModes: {} };
  progress[outcome] += 1;
  if (outcome !== "guided") progress.modes[mode] = (progress.modes[mode] || 0) + 1;
  if (outcome === "independent") {
    progress.independentModes ||= {};
    progress.independentModes[mode] = (progress.independentModes[mode] || 0) + 1;
  }
  return next;
}
