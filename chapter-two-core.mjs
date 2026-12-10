import { recordPractice } from "./learning-core.mjs";
import { changeHouseholds } from "./game-core.mjs";
import { CHAPTER_TWO_CARDS, CHAPTER_TWO_NEW_WORDS, CHAPTER_TWO_PATHS } from "./chapter-two-content.mjs?v=24";

const stages = ["briefing", "village", "ferry", "command", "speak", "record", "outcome", "done"];
const initialChapter = () => ({ stage: "briefing", clues: {}, preparation: null, villageChoice: null,
  boatsSeen: [], priority: null, method: null, result: null, aftercare: null, reviewed: {} });

export function canEnterChapterTwo(state) {
  return Boolean(state.battle?.finished && state.historyPath);
}

export function chapterTwoState(state) {
  return state.chapter2 && stages.includes(state.chapter2.stage) ? state.chapter2 : initialChapter();
}

export function startChapterTwo(state) {
  if (!canEnterChapterTwo(state)) return null;
  if (state.chapter2) return state;
  const next = structuredClone(state);
  next.chapter2 = initialChapter();
  next.history.push("第二章：瑄宝收到江路消息，开始寻找居民与物资的归路。");
  return next;
}

export function chapterTwoCards(state) {
  const chapter = chapterTwoState(state);
  return CHAPTER_TWO_CARDS.filter(card => card.stage === chapter.stage);
}

export function nextChapterTwoCard(state) {
  const chapter = chapterTwoState(state);
  return chapterTwoCards(state).find(card => !chapter.clues[card.word]) || null;
}

export function answerChapterTwoCard(state, word, outcome) {
  const card = nextChapterTwoCard(state);
  if (!card || card.word !== word || !["independent", "assisted", "guided"].includes(outcome)) return null;
  const next = recordPractice(state, card.word, card.mode, outcome);
  if (!next) return null;
  next.chapter2 ||= initialChapter();
  next.chapter2.clues[word] = outcome;
  return next;
}

export function prepareChapterTwo(state, choice) {
  const chapter = state.chapter2;
  if (!chapter || chapter.stage !== "briefing" || nextChapterTwoCard(state)) return null;
  const hasGranary = state.buildings.some(item => item.type === "granary");
  const costs = { care: hasGranary ? null : ["food", 1], road: ["material", 1], scout: null };
  if (!(choice in costs)) return null;
  const cost = costs[choice];
  if (cost && state.resources[cost[0]] < cost[1]) return null;
  const next = structuredClone(state);
  if (cost) next.resources[cost[0]] -= cost[1];
  if (choice === "care") next.city.people += 1;
  if (choice === "road") next.city.route += 1;
  next.chapter2.preparation = choice;
  next.chapter2.stage = "village";
  next.history.push(choice === "care" ? "瑄宝先给江边居民准备粮食与住处。" :
    choice === "road" ? "瑄宝先修通小城到江边的道路。" : "瑄宝先派人探查桥与船队的消息。");
  return next;
}

export function chooseChapterTwoVillage(state, choice) {
  if (state.chapter2?.stage !== "village" || nextChapterTwoCard(state) || !["wait", "bridge"].includes(choice)) return null;
  const next = structuredClone(state);
  next.chapter2.villageChoice = choice;
  next.chapter2.stage = "ferry";
  next.history.push(choice === "wait" ? "瑄宝请居民先在安全处等待船队消息。" : "瑄宝带居民前往桥边，准备核对江路。");
  return next;
}

export function inspectChapterTwoBoat(state, boat) {
  if (state.chapter2?.stage !== "ferry" || !["big", "small"].includes(boat) || state.chapter2.boatsSeen.includes(boat)) return null;
  const next = structuredClone(state);
  next.chapter2.boatsSeen.push(boat);
  return next;
}

export function chooseChapterTwoPriority(state, choice) {
  if (state.chapter2?.stage !== "ferry" || nextChapterTwoCard(state) || state.chapter2.boatsSeen.length !== 2 || !["people", "food"].includes(choice)) return null;
  const next = structuredClone(state);
  next.chapter2.priority = choice;
  next.chapter2.stage = "command";
  next.history.push(choice === "people" ? "瑄宝决定先护送居民。" : "瑄宝决定先送出粮食，再安排居民归城。");
  return next;
}

export function chooseChapterTwoMethod(state, choice) {
  if (state.chapter2?.stage !== "command" || nextChapterTwoCard(state)) return null;
  const costs = { shield: ["magic", 1], road: ["material", 1], guide: null };
  if (!(choice in costs)) return null;
  const cost = costs[choice];
  if (cost && state.resources[cost[0]] < cost[1]) return null;
  const next = structuredClone(state);
  if (cost) next.resources[cost[0]] -= cost[1];
  next.chapter2.method = choice;
  next.chapter2.stage = "speak";
  return next;
}

export function completeChapterTwoOrder(state, outcome, longOrder = false) {
  if (state.chapter2?.stage !== "speak" || !["independent", "assisted", "guided"].includes(outcome)) return null;
  let next = recordPractice(state, "send", "speak", outcome);
  if (longOrder) next = recordPractice(next, "first", "speak", outcome);
  const chapter = next.chapter2;
  const hasTower = next.buildings.some(item => item.type === "tower");
  const hasDock = next.buildings.some(item => item.type === "dock");
  const plannedEscort = next.battle.planVersion === 2 && next.battle.plan?.escortReady && chapter.villageChoice === "wait";
  const peopleSafe = chapter.priority === "people" || chapter.method === "shield" ||
    chapter.preparation === "care" && chapter.villageChoice === "wait" ||
    hasTower && chapter.preparation === "scout" && chapter.villageChoice === "wait" || plannedEscort;
  const foodDelivered = chapter.priority === "food" || chapter.method === "road" && chapter.preparation === "road" ||
    hasDock && chapter.method === "guide";
  const routeOpen = chapter.method === "road" || chapter.preparation === "road" ||
    chapter.method === "shield" && chapter.villageChoice === "wait" || hasDock && chapter.method === "guide";
  chapter.result = { peopleSafe, foodDelivered, routeOpen };
  chapter.stage = "record";
  if (!peopleSafe && changeHouseholds(next, -1) < 0) {
    next.city.displaced = (next.city.displaced || 0) + 1;
    next.history.push("江路暂时不稳，一户居民先到安全处暂住，之后可以迎回。");
  }
  next.history.push(peopleSafe ? "江路行动后，居民大多平安归城。" : "江路行动后，仍有居民等待照料与下一次护送。");
  return next;
}

export function completeChapterTwoRecord(state, outcome) {
  if (state.chapter2?.stage !== "record" || !["independent", "assisted", "guided"].includes(outcome)) return null;
  const next = recordPractice(state, "safe", "write", outcome);
  next.chapter2.stage = "outcome";
  return next;
}

export function finishChapterTwo(state, choice) {
  if (state.chapter2?.stage !== "outcome") return null;
  const hasClinic = state.buildings.some(item => item.type === "clinic");
  const costs = { care: hasClinic ? null : ["food", 1], repair: ["material", 1], scout: null };
  if (!(choice in costs)) return null;
  const cost = costs[choice];
  if (cost && state.resources[cost[0]] < cost[1]) return null;
  const next = structuredClone(state);
  if (cost) next.resources[cost[0]] -= cost[1];
  if (choice === "care") {
    changeHouseholds(next, 1);
    if (next.city.displaced > 0) {
      next.city.displaced -= 1;
      next.history.push("瑄宝安排照料后，一户暂时迁出的居民回到了小城。");
    }
  }
  if (choice === "repair") next.city.route += 1;
  if (next.historyPath === "coalition" && next.chapter2.result.peopleSafe) next.city.trust += 1;
  next.chapter2.aftercare = choice;
  next.chapter2.stage = "done";
  next.history.push((CHAPTER_TWO_PATHS[next.historyPath] || CHAPTER_TWO_PATHS.independent).ending);
  next.history.push(choice === "care" ? "第二章结束：瑄宝回城照料居民，准备下一段旅程。" :
    choice === "repair" ? "第二章结束：瑄宝修好江边通路，准备下一段旅程。" :
      "第二章结束：瑄宝继续探查江路，准备下一段旅程。");
  return next;
}

export function reviewChapterTwoWord(state, word, outcome) {
  if (state.chapter2?.stage !== "done" || !CHAPTER_TWO_NEW_WORDS.includes(word) || state.chapter2.reviewed[word]) return null;
  const card = CHAPTER_TWO_CARDS.find(item => item.word === word);
  if (!["independent", "assisted", "guided"].includes(outcome) || !card?.review) return null;
  const next = recordPractice(state, word, card.review.mode, outcome);
  next.chapter2.reviewed[word] = outcome;
  return next;
}
