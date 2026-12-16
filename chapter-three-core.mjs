import { recordPractice } from "./learning-core.mjs";
import { rewardResidentCare } from "./game-core.mjs?v=40";
import {
  CHAPTER_THREE_NEW_WORDS, CHAPTER_THREE_PEOPLE, CHAPTER_THREE_PLEDGES,
  CHAPTER_THREE_STATIONS, CHAPTER_THREE_TRIALS, CHAPTER_THREE_WRITING,
} from "./chapter-three-content.mjs";

const stages = ["explore", "interview", "draft", "trial", "persuade", "write", "seal", "outcome", "done"];
const outcomes = ["independent", "assisted", "guided"];
const initialChapter = () => ({ version: 2, stage: "explore", stations: {}, questions: {}, concerns: {},
  pledges: { river: null, people: null, city: null }, draftClue: null, trialIndex: 0, trialClues: {}, trials: {},
  trialFeedback: "", persuasive: {}, writing: {}, guestInvited: false, guestWord: null,
  result: null, priority: null, reviewed: {} });

export function canEnterChapterThree(state) {
  return state.chapter2?.stage === "done";
}

export function chapterThreeState(state) {
  if (!state.chapter3) return initialChapter();
  return state.chapter3.version === 2 && stages.includes(state.chapter3.stage)
    ? state.chapter3 : { stage: "legacy", previous: state.chapter3 };
}

export function startChapterThree(state) {
  if (!canEnterChapterThree(state)) return null;
  if (state.chapter3) return state;
  const next = structuredClone(state);
  next.factions ||= { liu: Math.max(0, next.city.trust || 0), wu: 0, cao: next.historyPath === "parley" ? 1 : 0 };
  next.companions ||= {};
  next.chapter3 = initialChapter();
  next.history.push("第三章：瑄宝应孙权邀请来到江东水寨，开始听取三方诉求。");
  return next;
}

export function visitChapterThreeStation(state, id, outcome) {
  const station = CHAPTER_THREE_STATIONS[id];
  if (state.chapter3?.stage !== "explore" || !station || state.chapter3.stations[id] || !outcomes.includes(outcome)) return null;
  const next = recordPractice(state, station.word, station.mode, outcome);
  next.chapter3.stations[id] = outcome;
  next.history.push(`水寨线索·${station.marker}：${station.fact}`);
  if (Object.keys(next.chapter3.stations).length === Object.keys(CHAPTER_THREE_STATIONS).length) {
    next.chapter3.stage = "interview";
    next.history.push("瑄宝走访水寨四处地点，带着地图与居民消息进入议事帐。");
  }
  return next;
}

export function askChapterThreePerson(state, person, topic, outcome) {
  const speaker = CHAPTER_THREE_PEOPLE[person];
  if (state.chapter3?.stage !== "interview" || !speaker?.ask[topic] ||
    state.chapter3.questions[person]?.[topic] || !outcomes.includes(outcome)) return null;
  const word = person === "zhouyu" ? topic === "river" ? "east" : "team" :
    person === "liu" ? topic === "river" ? "road" : "friend" :
      topic === "river" ? "map" : "share";
  const next = recordPractice(state, word, "read", outcome);
  next.chapter3.questions[person] ||= {};
  next.chapter3.questions[person][topic] = outcome;
  return next;
}

export function assignChapterThreeConcern(state, person, concern, outcome) {
  const speaker = CHAPTER_THREE_PEOPLE[person];
  if (state.chapter3?.stage !== "interview" || !speaker || concern !== speaker.concern ||
    state.chapter3.concerns[person] || !outcomes.includes(outcome) ||
    !state.chapter3.questions[person]?.river || !state.chapter3.questions[person]?.people) return null;
  const next = recordPractice(state, speaker.word, "listen", outcome);
  next.chapter3.concerns[person] = outcome;
  if (Object.keys(next.chapter3.concerns).length === Object.keys(CHAPTER_THREE_PEOPLE).length) {
    next.chapter3.stage = "draft";
    next.history.push("瑄宝听清了孙权、周瑜和刘备阵营的不同关切，开始拟定盟约。");
  }
  return next;
}

export function chapterThreePledge(state, slot) {
  return CHAPTER_THREE_PLEDGES[slot]?.find(item => item.id === state.chapter3?.pledges?.[slot]) || null;
}

export function chapterThreePledgeCosts(state) {
  const costs = { food: 0, material: 0, magic: 0 };
  for (const slot of Object.keys(CHAPTER_THREE_PLEDGES)) {
    const cost = chapterThreePledge(state, slot)?.cost;
    if (cost) costs[cost[0]] += cost[1];
  }
  return costs;
}

export function setChapterThreePledge(state, slot, id) {
  if (!["draft", "trial", "persuade", "seal"].includes(state.chapter3?.stage) ||
    !CHAPTER_THREE_PLEDGES[slot]?.some(item => item.id === id)) return null;
  const next = structuredClone(state);
  next.chapter3.pledges[slot] = id;
  next.chapter3.trialFeedback = "";
  return next;
}

export function advanceChapterThreeDraft(state) {
  if (state.chapter3?.stage !== "draft" || Object.values(state.chapter3.pledges).some(value => !value) || !state.chapter3.draftClue) return null;
  const next = structuredClone(state);
  next.chapter3.stage = "trial";
  next.history.push("瑄宝把江面、居民和小城三项承诺放上盟约桌，准备检验计划。");
  return next;
}

export function answerChapterThreeDraft(state, answer, outcome) {
  if (state.chapter3?.stage !== "draft" || state.chapter3.draftClue ||
    Object.values(state.chapter3.pledges).some(value => !value) || answer !== 0 || !outcomes.includes(outcome)) return null;
  const next = recordPractice(state, "choose", "read", outcome);
  next.chapter3.draftClue = outcome;
  return next;
}

export function answerChapterThreeTrial(state, answer, outcome) {
  const chapter = state.chapter3;
  const trial = CHAPTER_THREE_TRIALS[chapter?.trialIndex];
  if (chapter?.stage !== "trial" || !trial || chapter.trialClues[chapter.trialIndex] ||
    answer !== trial.correct || !outcomes.includes(outcome)) return null;
  const next = recordPractice(state, trial.word, trial.mode, outcome);
  next.chapter3.trialClues[chapter.trialIndex] = outcome;
  return next;
}

export function chooseChapterThreeTrialAction(state, choice) {
  const chapter = state.chapter3;
  const index = chapter?.trialIndex;
  if (chapter?.stage !== "trial" || !chapter.trialClues[index]) return null;
  const valid = index === 0 ? ["share_all", "tell_wu", "wait"] : ["west_notify", "west_only", "east"];
  if (!valid.includes(choice)) return null;
  const next = structuredClone(state);
  const good = choice === (index === 0 ? "share_all" : "west_notify");
  if (!good) {
    next.chapter3.trialFeedback = index === 0 ? "消息还没有传到每支队伍。试着让三方都知道浓雾。" :
      "只改路线还不够，负责居民的队伍也需要知道西侧可以通行。";
    return next;
  }
  next.chapter3.trials[index] = choice;
  next.chapter3.trialIndex += 1;
  next.chapter3.trialFeedback = "";
  if (next.chapter3.trialIndex === CHAPTER_THREE_TRIALS.length) {
    next.chapter3.stage = "persuade";
    next.history.push("瑄宝在沙盘中试过浓雾和东侧暂闭两种变化，及时修改了传讯约定。");
  }
  return next;
}

export function chapterThreeSealReadiness(state) {
  const chapter = state.chapter3;
  const river = chapter?.pledges?.river;
  const people = chapter?.pledges?.people;
  const city = chapter?.pledges?.city;
  const trialPassed = Boolean(chapter?.trials?.[0] && chapter?.trials?.[1]);
  return {
    wu: trialPassed && ["wu_patrol", "shared_map"].includes(river),
    liu: trialPassed && ["liu_care", "city_food"].includes(people),
    city: ["city_voice", "city_repair"].includes(city),
    zhouyu: trialPassed && Boolean(river && people && city),
  };
}

export function persuadeChapterThreePerson(state, person, outcome) {
  const speaker = CHAPTER_THREE_PEOPLE[person];
  if (state.chapter3?.stage !== "persuade" || !speaker || state.chapter3.persuasive[person] || !outcomes.includes(outcome)) return null;
  const next = recordPractice(state, speaker.word, "speak", outcome);
  next.chapter3.persuasive[person] = outcome;
  if (Object.keys(next.chapter3.persuasive).length === Object.keys(CHAPTER_THREE_PEOPLE).length) {
    next.chapter3.stage = "write";
    next.history.push("瑄宝分别向三方说明了承诺，准备把条款写成盟约。");
  }
  return next;
}

export function nextChapterThreeWriting(state) {
  return CHAPTER_THREE_WRITING.find(item => !state.chapter3?.writing?.[item.word]) || null;
}

export function writeChapterThreeWord(state, word, outcome) {
  const current = nextChapterThreeWriting(state);
  if (state.chapter3?.stage !== "write" || !current || current.word !== word || !outcomes.includes(outcome)) return null;
  const next = recordPractice(state, word, "write", outcome);
  next.chapter3.writing[word] = outcome;
  if (!nextChapterThreeWriting(next)) next.chapter3.stage = "seal";
  return next;
}

export function inviteChapterThreeGuest(state, invite, outcome = "independent") {
  if (state.chapter3?.stage !== "seal" || typeof invite !== "boolean" || !outcomes.includes(outcome)) return null;
  const next = invite && !state.chapter3.guestWord ? recordPractice(state, "join", "read", outcome) : structuredClone(state);
  next.chapter3.guestInvited = invite;
  if (invite) next.chapter3.guestWord = outcome;
  return next;
}

export function sealChapterThree(state, choice) {
  if (state.chapter3?.stage !== "seal" || !["sign", "independent"].includes(choice)) return null;
  const ready = chapterThreeSealReadiness(state);
  if (choice === "sign" && !ready.city) return null;
  const costs = choice === "sign" ? chapterThreePledgeCosts(state) : { food: 0, material: 0, magic: 0 };
  if (Object.entries(costs).some(([resource, amount]) => state.resources[resource] < amount)) return null;
  const next = structuredClone(state);
  for (const [resource, amount] of Object.entries(costs)) next.resources[resource] -= amount;
  const kind = choice === "independent" || !ready.city || !ready.wu && !ready.liu ? "independent" :
    ready.wu && ready.liu && ready.zhouyu ? "full" : "provisional";
  const signedWu = kind !== "independent" && ready.wu;
  const signedLiu = kind !== "independent" && ready.liu;
  if (kind === "full") next.city.route += 1;
  if (kind === "independent") next.city.defense += 1;
  if (choice === "sign" && next.chapter3.pledges.city === "city_repair") next.city.route += 1;
  next.factions.wu += signedWu ? kind === "full" ? 2 : 1 : 0;
  next.factions.liu += signedLiu ? kind === "full" ? 2 : 1 : 0;
  const guest = signedLiu && next.chapter3.guestInvited;
  if (guest) next.companions.zhaoyun = "guest";
  next.chapter3.result = { kind, signedWu, signedLiu, guest, costs };
  next.chapter3.stage = "outcome";
  next.history.push(kind === "full" ? "第三章：三方签下民生盟约，各自保留立场，共同守护居民。" :
    kind === "provisional" ? "第三章：部分盟友签下暂行约定，未签的一方愿意继续商议。" :
      "第三章：瑄宝发表独立守护声明，小城保留自主，未来仍可与各方谈判。");
  if (guest) next.history.push("赵云自愿临时同行，仍属于刘备阵营。");
  return next;
}

export function finishChapterThree(state, priority) {
  if (state.chapter3?.stage !== "outcome" || !["news", "people", "city"].includes(priority)) return null;
  const next = structuredClone(state);
  next.chapter3.priority = priority;
  next.chapter3.stage = "done";
  next.history.push(`第三章结束：瑄宝决定先${{ news: "共享消息", people: "照顾居民", city: "守护小城" }[priority]}。`);
  if (priority === "people") rewardResidentCare(next, 3);
  return next;
}

export function reviewChapterThreeWord(state, word, outcome) {
  if (state.chapter3?.stage !== "done" || !CHAPTER_THREE_NEW_WORDS.includes(word) ||
    state.chapter3.reviewed[word] || !outcomes.includes(outcome)) return null;
  const next = recordPractice(state, word, "listen", outcome);
  next.chapter3.reviewed[word] = outcome;
  return next;
}
