import { STORAGE_KEY, isValidState, newGame, changeHouseholds, restoreCareRewards } from "./game-core.mjs?v=40";

export const CHAPTER_CHECKPOINTS_KEY = `${STORAGE_KEY}-chapter-checkpoints`;
export const CHAPTER_PRACTICE_KEY = `${STORAGE_KEY}-chapter-practice`;
export const CHAPTER_BACKUP_KEY = `${STORAGE_KEY}-chapter-backup`;

export function chapterUnlocked(state, chapter) {
  return chapter === 1 || chapter === 2 && Boolean(state.historyPath) ||
    chapter === 3 && state.chapter2?.stage === "done" ||
    chapter === 4 && state.chapter3?.stage === "done" || chapter === 5 && state.chapter4?.stage === "done";
}

export function chapterComplete(state, chapter) {
  return chapter === 1 ? Boolean(state.historyPath) : chapter === 2 ? state.chapter2?.stage === "done" :
    chapter === 3 ? state.chapter3?.stage === "done" : chapter === 4 ? state.chapter4?.stage === "done" : chapter === 5 && state.chapter5?.stage === "done";
}

export function prepareChapterReplay(current, chapter, checkpoint) {
  if (![1, 2, 3, 4, 5].includes(chapter) || !chapterUnlocked(current, chapter)) return null;
  const exact = chapter === 1 || isValidState(checkpoint);
  const base = chapter === 1 ? newGame() : structuredClone(exact ? checkpoint : current);
  // Without an entry checkpoint the current city still contains the discarded chapters' rewards.
  if (!exact) {
    for (const number of [4, 3]) {
      const reward = base[`chapter${number}`]?.careReward;
      if (number < chapter || !reward) continue;
      changeHouseholds(base, -1);
      if (reward.returned) base.city.displaced = (base.city.displaced || 0) + 1;
    }
  }
  if (chapter <= 2) delete base.chapter2;
  if (chapter <= 3) delete base.chapter3;
  if (chapter <= 4) delete base.chapter4;
  delete base.chapter5;
  if (chapter <= 2 || (!exact && chapter < 5)) {
    delete base.factions;
    delete base.companions;
  }
  if (!exact) {
    const marker = chapter === 2 ? "第二章：" : chapter === 3 ? "第三章：" : chapter === 4 ? "第四章：" : "第五章：";
    const first = base.history.findIndex(item => item.startsWith(marker));
    if (first >= 0) base.history = base.history.slice(0, first);
  }
  base.cityName = current.cityName;
  restoreCareRewards(base);
  base.learning = structuredClone(current.learning || { words: {} });
  if (current.dailyWork) base.dailyWork = structuredClone(current.dailyWork);
  return { state: base, exact };
}

export function mergePracticeLearning(main, replay, start) {
  const next = structuredClone(main);
  next.learning ||= { words: {} };
  next.learning.words ||= {};
  const before = start?.words || {};
  for (const [word, progress] of Object.entries(replay.learning?.words || {})) {
    const previous = before[word] || {};
    const target = next.learning.words[word] ||= { independent: 0, assisted: 0, guided: 0, modes: {}, independentModes: {} };
    for (const field of ["independent", "assisted", "guided"]) {
      target[field] = (target[field] || 0) + Math.max(0, (progress[field] || 0) - (previous[field] || 0));
    }
    for (const field of ["modes", "independentModes"]) {
      target[field] ||= {};
      for (const [mode, count] of Object.entries(progress[field] || {})) {
        target[field][mode] = (target[field][mode] || 0) + Math.max(0, count - (previous[field]?.[mode] || 0));
      }
    }
  }
  return next;
}
