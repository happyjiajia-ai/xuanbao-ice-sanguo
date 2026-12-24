import { marketWords } from "./chapter-five-orders.mjs";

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
  { id: "map", meaning: "地图", location: "chapter3", chapter: 3 },
  { id: "team", meaning: "队伍", location: "chapter3", chapter: 3 },
  { id: "friend", meaning: "朋友", location: "chapter3", chapter: 3 },
  { id: "share", meaning: "分享", location: "chapter3", chapter: 3 },
  { id: "east", meaning: "东边", location: "chapter3", chapter: 3 },
  { id: "west", meaning: "西边", location: "chapter3", chapter: 3 },
  { id: "guard", meaning: "守护", location: "chapter3", chapter: 3 },
  { id: "promise", meaning: "约定", location: "chapter3", chapter: 3 },
  { id: "choose", meaning: "选择", location: "chapter3", chapter: 3 },
  { id: "together", meaning: "一起", location: "chapter3", chapter: 3 },
  { id: "join", meaning: "加入", location: "chapter3", chapter: 3 },
  { id: "ready", meaning: "准备好了", location: "chapter3", chapter: 3 },
  { id: "wind", meaning: "风", location: "chapter4", chapter: 4 },
  { id: "fog", meaning: "雾", location: "chapter4", chapter: 4 },
  { id: "ship", meaning: "船舰", location: "chapter4", chapter: 4 },
  { id: "arrow", meaning: "箭", location: "chapter4", chapter: 4 },
  { id: "move", meaning: "移动", location: "chapter4", chapter: 4 },
  { id: "left", meaning: "左边", location: "chapter4", chapter: 4 },
  { id: "right", meaning: "右边", location: "chapter4", chapter: 4 },
  { id: "turn", meaning: "转向", location: "chapter4", chapter: 4 },
  { id: "fire", meaning: "火", location: "chapter4", chapter: 4 },
  { id: "smoke", meaning: "烟", location: "chapter4", chapter: 4 },
  { id: "signal", meaning: "信号", location: "chapter4", chapter: 4 },
  { id: "back", meaning: "返回", location: "chapter4", chapter: 4 },
  { id: "bun", meaning: "包子", location: "chapter5", chapter: 5 },
  { id: "tea", meaning: "茶", location: "chapter5", chapter: 5 },
  { id: "apple", meaning: "苹果", location: "chapter5", chapter: 5 },
  { id: "silk", meaning: "丝绸", location: "chapter5", chapter: 5 },
  { id: "candy", meaning: "糖", location: "chapter5", chapter: 5 },
  { id: "flower", meaning: "花", location: "chapter5", chapter: 5 },
  { id: "magic", meaning: "魔力", location: "chapter5", chapter: 5 },
  { id: "shop", meaning: "商铺", location: "chapter5", chapter: 5 },
  { id: "coin", meaning: "硬币、铜钱", location: "chapter5", chapter: 5 },
  { id: "sell", meaning: "卖", location: "chapter5", chapter: 5 },
  { id: "box", meaning: "箱子", location: "chapter5", chapter: 5 },
];

// Keep the original chapter and progress for returning words such as "share".
const existingWords = new Set(STORY_WORDS.map(word => word.id));
STORY_WORDS.push(...marketWords.filter(word => !existingWords.has(word.id)));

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
