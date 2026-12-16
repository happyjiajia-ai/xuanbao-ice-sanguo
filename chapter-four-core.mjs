import { recordPractice } from "./learning-core.mjs";
import { rewardResidentCare } from "./game-core.mjs?v=40";
import { CHAPTER_FOUR_NEW_WORDS, CHAPTER_FOUR_REPORTS } from "./chapter-four-content.mjs";

const outcomes = ["independent", "assisted", "guided"];
const initialChapter = () => ({ version: 1, stage: "council", reports: {}, borrowStep: 0,
  shipsPrepared: false, route: null, turned: false, iceUsed: false, arrows: 0, wear: 0, returnChoice: null,
  fireStep: 0, fireOrder: null, fireSupport: null, fireFinish: null,
  signalOutcome: null, writing: {}, result: null, aftercare: null, reviewed: {} });

function practice(state, words, mode, outcome) {
  if (!outcomes.includes(outcome)) return null;
  return words.reduce((next, word) => next && recordPractice(next, word, mode, outcome), state);
}

export function canEnterChapterFour(state) {
  return state.chapter3?.stage === "done";
}

export function chapterFourState(state) {
  return state.chapter4?.version === 1 ? state.chapter4 : initialChapter();
}

export function startChapterFour(state) {
  if (!canEnterChapterFour(state)) return null;
  if (state.chapter4) return state;
  const next = structuredClone(state);
  next.chapter4 = initialChapter();
  next.history.push("第四章：周瑜说明联军箭矢不足，瑄宝来到江东水寨查看江雾与现有船只。");
  return next;
}

export function inspectChapterFourReport(state, id, outcome) {
  const report = CHAPTER_FOUR_REPORTS[id];
  if (state.chapter4?.stage !== "council" || !report || state.chapter4.reports[id]) return null;
  const oldWord = { wind: "east", fog: "safe", ship: "team", arrow: "help" }[id];
  const next = practice(state, [id, oldWord], report.mode, outcome);
  if (!next) return null;
  next.chapter4.reports[id] = outcome;
  return next;
}

export function proposeChapterFourPlan(state) {
  if (state.chapter4?.stage !== "council" ||
    Object.keys(state.chapter4.reports).length !== Object.keys(CHAPTER_FOUR_REPORTS).length) return null;
  const next = structuredClone(state);
  next.chapter4.stage = "prepare";
  next.history.push("瑄宝根据江雾、普通船只和箭矢不足的消息，提出草船借箭，决定亲自率队执行。");
  return next;
}

export function prepareChapterFourShips(state) {
  if (state.chapter4?.stage !== "prepare" || state.chapter4.shipsPrepared) return null;
  const next = structuredClone(state);
  next.chapter4.shipsPrepared = true;
  next.chapter4.stage = "borrow";
  next.history.push("瑄宝提出计策后，周瑜调配船只与草束；瑄宝备好草船，诸葛亮提醒她留意返航信号。");
  return next;
}

export function setChapterFourRoute(state, route, outcome) {
  if (state.chapter4?.stage !== "borrow" || state.chapter4.shipsPrepared === false || state.chapter4.borrowStep !== 0 || !["left", "right"].includes(route)) return null;
  const next = practice(state, [route, "move", "boat"], "read", outcome);
  if (!next) return null;
  next.chapter4.route = route;
  next.chapter4.borrowStep = 1;
  next.history.push(route === "left" ? "瑄宝率草船从近岸左路进入雾中。" : "瑄宝率草船从江心右路进入雾中。");
  return next;
}

export function useChapterFourIce(state) {
  if (state.chapter4?.stage !== "borrow" || ![1, 2].includes(state.chapter4.borrowStep) ||
    state.chapter4.iceUsed || state.resources.magic < 1) return null;
  const next = structuredClone(state);
  next.resources.magic -= 1;
  next.chapter4.iceUsed = true;
  next.history.push("瑄宝用一点魔力留下短暂的冰晶航迹，帮助草船保持队形。");
  return next;
}

export function turnChapterFourShips(state, outcome) {
  if (state.chapter4?.stage !== "borrow" || state.chapter4.borrowStep !== 1) return null;
  const otherSide = state.chapter4.route === "left" ? "right" : "left";
  const next = practice(state, ["turn", "ship", otherSide], "read", outcome);
  if (!next) return null;
  next.chapter4.turned = true;
  next.chapter4.borrowStep = 2;
  return next;
}

export function holdChapterFourShips(state, outcome) {
  if (state.chapter4?.stage !== "borrow" || state.chapter4.borrowStep !== 1) return null;
  const otherSide = state.chapter4.route === "left" ? "right" : "left";
  const next = practice(state, ["turn", "ship", otherSide], "read", outcome);
  if (!next) return null;
  next.chapter4.turned = false;
  next.chapter4.borrowStep = 2;
  return next;
}

export function advanceChapterFourShips(state, outcome) {
  if (state.chapter4?.stage !== "borrow" || state.chapter4.borrowStep !== 2) return null;
  const next = practice(state, ["arrow", "fog", "move"], "read", outcome);
  if (!next) return null;
  next.chapter4.arrows = (next.chapter4.route === "right" ? 3 : 2) + (next.chapter4.turned ? 1 : 0);
  next.chapter4.wear = Math.max(0, (next.chapter4.route === "right" ? 1 : 0) +
    (next.chapter4.turned ? 1 : 0) - (next.chapter4.iceUsed ? 1 : 0));
  next.chapter4.borrowStep = 3;
  return next;
}

export function returnChapterFourShips(state, choice, outcome) {
  if (state.chapter4?.stage !== "borrow" || state.chapter4.borrowStep !== 3 ||
    !["safe", "extra"].includes(choice)) return null;
  const next = practice(state, ["back", "wind", "west"], "read", outcome);
  if (!next) return null;
  next.chapter4.returnChoice = choice;
  if (choice === "extra") {
    next.chapter4.arrows += 1;
    next.chapter4.wear += 1;
  }
  next.chapter4.stage = "fire";
  next.history.push(`瑄宝带着${next.chapter4.arrows}束箭安全返航，准备与孙刘联盟参加赤壁之战。`);
  return next;
}

export function chooseChapterFourFireOrder(state, order, outcome) {
  if (state.chapter4?.stage !== "fire" || state.chapter4.fireStep !== 0 ||
    !["open", "flank"].includes(order)) return null;
  const next = practice(state, ["fire", "smoke", "guard"], "read", outcome);
  if (!next) return null;
  next.chapter4.fireOrder = order;
  next.chapter4.fireStep = 1;
  next.history.push(order === "open" ? "瑄宝先为黄盖火船打开航道。" : "瑄宝先与刘备阵营稳住侧翼。");
  return next;
}

export function supportChapterFourFire(state, support, outcome) {
  if (state.chapter4?.stage !== "fire" || state.chapter4.fireStep !== 1 ||
    !["arrows", "signal"].includes(support)) return null;
  const next = practice(state, ["signal", "arrow", "together"], "read", outcome);
  if (!next) return null;
  next.chapter4.fireSupport = support;
  if (support === "arrows") next.chapter4.arrows -= 1;
  next.chapter4.fireStep = 2;
  return next;
}

export function finishChapterFourFire(state, finish, outcome) {
  if (state.chapter4?.stage !== "fire" || state.chapter4.fireStep !== 2 ||
    !["guide", "shield"].includes(finish) || finish === "shield" && state.resources.magic < 1) return null;
  const next = practice(state, ["smoke", "back"], "read", outcome);
  if (!next) return null;
  if (finish === "shield") next.resources.magic -= 1;
  next.chapter4.fireFinish = finish;
  next.chapter4.stage = "speak";
  const chapter = next.chapter4;
  const repair = chapter.wear + (chapter.fireOrder === "open" && chapter.fireSupport === "signal" ||
    chapter.fireOrder === "flank" && chapter.fireSupport === "arrows" ? 1 : 0) - (finish === "shield" ? 1 : 0);
  chapter.result = { victory: true, repair: Math.max(0, repair),
    cityDamage: repair >= 2 ? 1 : 0, cooperation: chapter.fireSupport === "signal" ? "news" : "cover" };
  next.city.damage = (next.city.damage || 0) + chapter.result.cityDamage;
  next.factions ||= { liu: 0, wu: 0, cao: 0 };
  next.factions.wu += chapter.fireOrder === "open" ? 2 : 1;
  next.factions.liu += chapter.fireOrder === "flank" ? 2 : 1;
  next.history.push("赤壁江上，黄盖火攻奏效；瑄宝率自己的船队与孙权江东、刘备阵营并肩获胜。");
  return next;
}

export function speakChapterFourSignal(state, outcome) {
  if (state.chapter4?.stage !== "speak") return null;
  const next = practice(state, ["signal"], "speak", outcome);
  if (!next) return null;
  next.chapter4.signalOutcome = outcome;
  next.chapter4.stage = "write";
  return next;
}

export function writeChapterFourWord(state, word, outcome) {
  if (state.chapter4?.stage !== "write" || !["arrow", "fire"].includes(word) || state.chapter4.writing[word]) return null;
  const next = practice(state, [word], "write", outcome);
  if (!next) return null;
  next.chapter4.writing[word] = outcome;
  if (next.chapter4.writing.arrow && next.chapter4.writing.fire) next.chapter4.stage = "outcome";
  return next;
}

export function finishChapterFour(state, aftercare) {
  if (state.chapter4?.stage !== "outcome" || !["repair", "people", "supply"].includes(aftercare)) return null;
  const next = structuredClone(state);
  next.chapter4.aftercare = aftercare;
  next.chapter4.stage = "done";
  if (aftercare === "repair") {
    if (next.chapter4.result.cityDamage) next.city.damage = Math.max(0, next.city.damage - 1);
    else next.city.route += 1;
  }
  if (aftercare === "people") next.city.trust += 1;
  if (aftercare === "supply") next.resources.material += 1;
  next.history.push(`第四章结束：赤壁获胜后，瑄宝先${{ repair: "修整船队", people: "照料居民", supply: "补充物资" }[aftercare]}。`);
  if (aftercare === "people") rewardResidentCare(next, 4);
  return next;
}

export function reviewChapterFourWord(state, word, outcome) {
  if (state.chapter4?.stage !== "done" || !CHAPTER_FOUR_NEW_WORDS.includes(word) || state.chapter4.reviewed[word]) return null;
  const next = practice(state, [word], "listen", outcome);
  if (!next) return null;
  next.chapter4.reviewed[word] = outcome;
  return next;
}
