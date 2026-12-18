import {
  STORAGE_KEY, BUILDINGS, LOCATIONS, SKILL_NAMES, BATTLE_OPTIONS, HISTORY_PATHS,
  CITY_WORK, DAILY_WORK_LIMIT, householdCount, dailyWorkStatus, dispatchResidents, restoreCareRewards,
  newGame, isValidState, canPlace, placeBuilding, moveBuilding,
  finishQuest, canStartBattle, chooseBattle, chooseHistoricalPath, repairCity, speechMatches,
} from "./game-core.mjs?v=40";
import { mountCityScene, cityThumbnail } from "./design/city-glb-scene.mjs?v=18";
import { mountExploreScene, mountBattleScene, mountChapterTwoScene } from "./explore-scene.mjs?v=29";
import { STORY_WORDS, practiceLevel, recordPractice, wordProgress } from "./learning-core.mjs?v=42";
import { renderChapterTwo } from "./chapter-two-view.mjs?v=24";
import { renderChapterThree } from "./chapter-three-view.mjs?v=40";
import { mountChapterThreeScene } from "./chapter-three-scene.mjs?v=29";
import { renderChapterFour } from "./chapter-four-view.mjs?v=42";
import { mountChapterFourScene } from "./chapter-four-scene.mjs?v=37";
import { CHAPTER_FOUR_REPORTS, CHAPTER_FOUR_REVIEW_PHRASES } from "./chapter-four-content.mjs";
import {
  canEnterChapterFour, chapterFourState, startChapterFour, inspectChapterFourReport,
  proposeChapterFourPlan, prepareChapterFourShips, setChapterFourRoute, useChapterFourIce, turnChapterFourShips, holdChapterFourShips,
  advanceChapterFourShips, returnChapterFourShips, chooseChapterFourFireOrder,
  supportChapterFourFire, finishChapterFourFire, speakChapterFourSignal,
  writeChapterFourWord, finishChapterFour, reviewChapterFourWord,
} from "./chapter-four-core.mjs?v=40";
import { CHAPTER_THREE_PEOPLE, CHAPTER_THREE_STATIONS, CHAPTER_THREE_TRIALS } from "./chapter-three-content.mjs";
import {
  canEnterChapterThree, chapterThreeState, startChapterThree, visitChapterThreeStation,
  askChapterThreePerson, assignChapterThreeConcern, setChapterThreePledge,
  advanceChapterThreeDraft, answerChapterThreeDraft, answerChapterThreeTrial, chooseChapterThreeTrialAction,
  persuadeChapterThreePerson, nextChapterThreeWriting, writeChapterThreeWord,
  inviteChapterThreeGuest, sealChapterThree, finishChapterThree, reviewChapterThreeWord,
} from "./chapter-three-core.mjs?v=40";
import {
  CHAPTER_CHECKPOINTS_KEY, CHAPTER_PRACTICE_KEY, CHAPTER_BACKUP_KEY,
  chapterUnlocked, chapterComplete, prepareChapterReplay, mergePracticeLearning,
} from "./chapter-replay.mjs?v=42";
import { isIOSInAppBrowser } from "./speech-environment.mjs";
import { CHAPTER_TWO_CARDS } from "./chapter-two-content.mjs?v=24";
import {
  canEnterChapterTwo, chapterTwoState, nextChapterTwoCard, startChapterTwo,
  answerChapterTwoCard, prepareChapterTwo, chooseChapterTwoVillage,
  inspectChapterTwoBoat, chooseChapterTwoPriority, chooseChapterTwoMethod,
  completeChapterTwoOrder, completeChapterTwoRecord, finishChapterTwo, reviewChapterTwoWord,
} from "./chapter-two-core.mjs?v=36";

const QUESTS = {
  village: {
    focusWord: "food",
    person: "村民阿禾", portrait: "villager", faction: "城外村庄",
    opening: "战事逼近，小城附近的邻村送来求助信。村民没有加入任何一方，正在江边等待瑄宝帮助他们进城避险。",
    sceneEnglish: "A letter comes to your city. The people need help.",
    english: "The village needs food. The children are hungry.",
    questionEnglish: "What does the village need?",
    questionChinese: "村庄需要什么？",
    choices: [
      { id: "food", title: "送去等待用的粮食", english: "Send food", resultEnglish: "The villagers have food while they wait.", detail: "用 2 份粮食设补给点，居民仍等船桥救援。", cost: "粮食 2" },
      { id: "road", title: "修通城边道路", english: "Build a road", resultEnglish: "The road to the city is ready.", detail: "用 1 份建材，为第二章护送作准备。", cost: "建材 1" },
    ],
    answers: [
      { id: "have-food", label: "村庄已经有粮食", english: "It has food.", correct: false },
      { id: "need-food", label: "村庄需要粮食", english: "It needs food.", correct: true },
      { id: "need-boat", label: "村庄需要船", english: "It needs a boat.", correct: false },
    ],
    hint: "看看 needs 后面的那个词。",
  },
  ferry: {
    focusWord: "boat",
    person: "赵云", portrait: "general", faction: "刘备阵营",
    opening: "赵云正探查江边。他愿意把发现告诉瑄宝，但仍要先顾及刘备阵营。",
    sceneEnglish: "Zhao Yun is by the river. He has news for you.",
    english: "The boat is near the bridge. It has food for the village.",
    questionEnglish: "Where is the boat?",
    questionChinese: "船在哪里？",
    choices: [
      { id: "repair", title: "修好渡口", english: "Fix the bridge", resultEnglish: "The bridge is safe for the boat.", detail: "用 2 份建材，让通路更稳定。", cost: "建材 2" },
      { id: "ice", title: "试验冰雪通路", english: "Test ice magic", resultEnglish: "The ice shows a safe way.", detail: "用 1 点魔力，试出可用的渡口路线。", cost: "魔力 1" },
    ],
    answers: [
      { id: "farm", label: "船在农田附近", english: "Near the farm", correct: false },
      { id: "gate", label: "船在城门附近", english: "Near the gate", correct: false },
      { id: "bridge", label: "船在桥附近", english: "Near the bridge", correct: true },
    ],
    hint: "再听一次 near the bridge。",
  },
  camp: {
    focusWord: "help",
    person: "诸葛亮", portrait: "sage", faction: "刘备阵营",
    opening: "刘备想保护自己的伙伴，诸葛亮正在考虑下一步。瑄宝可以开口提出合作。",
    sceneEnglish: "Zhuge Liang is at the camp. He asks: What do you need?",
    english: "We need help.",
    questionEnglish: "Tell Zhuge Liang what you need.",
    questionChinese: "向诸葛亮说出你需要帮助。",
    choices: [
      { id: "ally", title: "请求暂时结盟", english: "Ask for help", resultEnglish: "Our friends will help us.", detail: "带上 1 份粮食，用实际行动建立信任。", cost: "粮食 1" },
      { id: "independent", title: "先独立准备", english: "Get ready", resultEnglish: "Our city gets ready.", detail: "听取诸葛亮的建议，回城安排防守，城防 +1。", cost: "无需物资" },
    ],
    hint: "先听一遍，再说 We need help。",
    accepted: ["we need help", "need help", "we need some help"],
  },
  grove: {
    focusWord: "wood",
    person: "护路居民", portrait: "villager", faction: "山路林地",
    opening: "关羽和张飞正在照看另一条路。瑄宝的探索队在林地找到可以带回城中的木材。",
    sceneEnglish: "The team is on a forest road. They found something for the city.",
    english: "wood",
    questionEnglish: "What did the team find? Write one word.",
    questionChinese: "探索队找到了什么？写出英文单词。",
    choices: [
      { id: "gather", title: "带回建材", english: "Take the wood", resultEnglish: "The team brings wood home.", detail: "为城内修建储备更多木石。", cost: "获得建材" },
      { id: "escort", title: "请同行居民带路", english: "Follow the people", resultEnglish: "The people show a safe way.", detail: "确认安全林道，带回少量建材。", cost: "路线与建材" },
    ],
    hint: "木材的英文以 w 开头、以 d 结尾。",
  },
};

const REVIEWS = {
  village: { word: "food", mode: "listen", phrases: ["We need food.", "We need food for the village."], questionEnglish: "What do the people need?", question: "居民需要哪种物资？", answers: ["wood", "food", "boat"] },
  ferry: { word: "boat", mode: "read", phrases: ["The boat is near the bridge.", "The boat has food for the village."], questionEnglish: "It moves on the water. Which word is it?", question: "句子里哪一个词是“船”？", answers: ["bridge", "wood", "boat"] },
  camp: { word: "help", mode: "write", phrases: ["The village needs ____.", "Can you ____ the people?"], questionEnglish: "Complete the letter with one word.", question: "把“帮助”的英文写进求援信。" },
  grove: { word: "wood", mode: "listen", phrases: ["We need wood.", "We need wood to build a home."], questionEnglish: "What do we need to build?", question: "建造需要什么？", answers: ["food", "wood", "boat"] },
};

const BATTLE_INTEL = [
  { words: ["help"], mode: "read", phrase: "The village needs help. People are waiting by the river.", phraseChinese: "村庄需要帮助。人们正在江边等待。", questionEnglish: "Who needs help?", question: "谁需要帮助？", answers: [{ en: "The boat", zh: "船" }, { en: "The village", zh: "村庄" }, { en: "The gate", zh: "城门" }], correct: 1 },
  { words: ["boat"], mode: "listen", phrase: "The boat is near the bridge. It has food for the village.", phraseChinese: "船在桥附近。它为村庄运来了粮食。", questionEnglish: "Where is the boat?", question: "船在什么地方？", answers: [{ en: "Near the bridge", zh: "桥附近" }, { en: "Near the farm", zh: "农田附近" }, { en: "Near the gate", zh: "城门附近" }], correct: 0 },
  { words: ["food", "wood"], mode: "read", phrase: "We need food and wood. The road must be safe.", phraseChinese: "我们需要粮食和木材。道路必须安全。", questionEnglish: "What do we need?", question: "补给单写了哪两样？", answers: [{ en: "A boat and ice", zh: "船和冰晶" }, { en: "Food and ice", zh: "粮食和冰晶" }, { en: "Food and wood", zh: "粮食和木材" }], correct: 2 },
];
const BATTLE_STORY = [
  { english: "People are waiting by the river. They need a safe road.", chinese: "江边居民还在等待。先规划护送路线，或安排人手加固通路。" },
  { english: "The river is busy. Listen to the scout before you test ice magic.", chinese: "先听侦察消息，再决定是否用一点魔力试演冰雪路线。" },
  { english: "The team needs a plan. Read the supply note first.", chinese: "先看补给单，再定下第二章护送居民的预案。" },
];
const BATTLE_ENGLISH = {
  evacuate: "Plan a safe road", fortify: "Plan a strong road", shield: "Test an ice shield",
  freeze: "Test the frozen road", reserve: "Save the magic", hold: "Plan to guard the bridge",
  negotiate: "Ask for help", retreat: "Plan another way home",
};
const HISTORY_ENGLISH = { coalition: "Help our friends", parley: "Talk to Cao Cao", independent: "Protect our city" };
const SKILL_ENGLISH = { read: "Read", listen: "Listen", speak: "Speak", write: "Write" };
const NAV_ENGLISH = { city: "My City", journey: "Journey", words: "My Words", chronicle: "Story" };

const CHARACTERS = [
  { name: "诸葛亮", portrait: "sage", side: "刘备阵营", note: "愿意交流谋略，但首先为刘备的目标着想。" },
  { name: "赵云", portrait: "general", side: "刘备阵营", note: "重视护送与守护，能在合作时提供帮助。" },
  { name: "刘备", portrait: "ruler", side: "独立势力", note: "有自己的伙伴与目标，需要以行动建立信任。" },
  { name: "关羽", portrait: "general", side: "刘备阵营", note: "坚守自己的立场，重视约定与责任。" },
  { name: "张飞", portrait: "general", side: "刘备阵营", note: "行动果断，也关心同行伙伴的安全。" },
  { name: "曹操", portrait: "rival", side: "另一方势力", note: "有自己的谋划，不会为了瑄宝改变立场。" },
  { name: "孙权", portrait: "ruler", side: "江东势力", note: "江东之主。愿意商谈共同守护居民，仍有自己的目标。" },
  { name: "周瑜", portrait: "general", side: "江东势力", note: "奉孙权之命商议江路合作。" },
];

const root = document.getElementById("app");
const announcer = document.getElementById("announcer");
import { actFive, startFive, exchangeFive, requestedShip, trading, restoreFive, partners } from "./chapter-five-core.mjs?v=42";
import { renderFive, sourceFive, showExchange } from "./chapter-five-view.mjs?v=42";
import { mountFive } from "./chapter-five-scene.mjs?v=42";

let restoredHouseholds = 0;
let game = loadGame();
let fiveCamera;
restoreFive(game);
let mainGame = game;
let practice = loadPractice();
if (practice) game = practice.state;
if (practice) restoreFive(game);
let recognition = null;
let speechTimeout = null;
let unmountTownScene = null;
let unmountWorldScene = null;
let chapterThreeDrag = null;
const BETA_PORTRAITS = {
  "瑄宝": "xuanbao-head", "诸葛亮": "zhuge", "赵云": "zhaoyun",
  "刘备": "liubei", "关羽": "guanyu", "张飞": "zhangfei", "曹操": "cao",
  "孙权": "sunquan", "周瑜": "zhouyu",
};
const CITY_THUMBS = { granary: "chest", clinic: "pavilion", market: "table", tower: "gate",
  dock: "bridge", garden: "blossom", lamp: "gardenLantern", flag: "banner" };
const CHAPTER_TWO_BUILDING_HELP = {
  granary: "第二章：安置居民免粮",
  clinic: "第二章：回城照料免粮",
  tower: "城防 +1；第二章探查时保护居民",
  dock: "第二章：分队运粮、打通江路",
};
const BATTLE_DEFENSE_BONUS = { fortify: 2, freeze: 2, hold: 1 };
const ui = {
  view: new URLSearchParams(location.search).has("chapter4-preview") && canEnterChapterFour(game) ? "chapter4" :
    new URLSearchParams(location.search).has("chapter3-preview") && game.chapter3?.version === 2 ? "chapter3" : "city",
  palette: "building", selectedType: null, selectedBuilding: null, buildingAnchor: null,
  movingId: null, quest: null, questStep: "language", attempts: 0,
  feedback: "", transcript: "", listening: false, renameOpen: false, toast: "", pendingDecision: null,
  reviewDone: false, battleIntelStage: null, battleAttempts: 0, heard: false, clueShown: false, translationOpen: false,
  c2Attempts: 0, c2Feedback: "", c2Heard: false, c2ClueShown: false, c2Translation: false, c2ReviewWord: null,
  c3Attempts: 0, c3Feedback: "", c3Heard: false, c3ClueShown: false, c3Translation: false,
  c3Focus: null, c3LastQuestion: null, c3RenderedStage: null,
  c4Focus: null, c4Attempts: 0, c4Feedback: "", c4Translation: "", c4Heard: false, c4RenderedStage: null,
  chapterIntro: !practice && new URLSearchParams(location.search).has("chapter4-preview") && canEnterChapterFour(game) && !game.chapter4
    ? { chapter: 4, mode: "start" } : !practice && new URLSearchParams(location.search).has("chapter3-preview") && canEnterChapterThree(game) && !game.chapter3
      ? { chapter: 3, mode: "start" } : !practice && !game.rulesSeen && !game.chapterSeen && !game.historyPath ? { chapter: 1, mode: "start" } : null,
};

function loadPractice() {
  try {
    const value = JSON.parse(localStorage.getItem(CHAPTER_PRACTICE_KEY));
    return [1, 2, 3, 4, 5].includes(value?.chapter) && isValidState(value.state) && value.start?.words ? value : null;
  } catch { return null; }
}

function checkpoints() {
  try { return JSON.parse(localStorage.getItem(CHAPTER_CHECKPOINTS_KEY)) || {}; }
  catch { return {}; }
}

function rememberCheckpoint(chapter, state) {
  if (practice) return;
  try {
    const saved = checkpoints();
    if (!saved[chapter]) {
      saved[chapter] = state;
      localStorage.setItem(CHAPTER_CHECKPOINTS_KEY, JSON.stringify(saved));
    }
  } catch { announce("章节起点暂时无法保存。"); }
}

function loadGame() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (isValidState(stored)) {
      const rename = stored.cityName === "霜华城";
      if (rename) stored.cityName = "瑄宝的王国";
      restoredHouseholds = restoreCareRewards(stored);
      if (rename || restoredHouseholds) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stored)); }
        catch { /* Keep the existing city in memory if storage is full. */ }
      }
      return stored;
    }
  } catch { /* A fresh game is still playable when browser storage is unavailable. */ }
  return newGame();
}

function saveGame(next, message = "") {
  game = next;
  try {
    if (practice) {
      practice.state = next;
      localStorage.setItem(CHAPTER_PRACTICE_KEY, JSON.stringify(practice));
      if (chapterComplete(next, practice.chapter)) {
        mainGame = mergePracticeLearning(mainGame, next, practice.start);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mainGame));
        localStorage.removeItem(CHAPTER_PRACTICE_KEY);
        practice = null;
        game = mainGame;
        ui.view = "city";
        announce("练习完成，英语进步已记下。主线居民户数和故事进度不变。");
      }
    } else {
      mainGame = next;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (message) announce(message);
    }
  }
  catch { announce("当前浏览器无法保存进度，请检查隐私浏览设置。"); }
  render();
}

function announce(message) {
  announcer.textContent = message;
  ui.toast = message;
  renderToast();
  setTimeout(() => { if (ui.toast === message) { ui.toast = ""; renderToast(); } }, 3500);
}

function renderToast() {
  const toast = document.getElementById("toast");
  if (toast) {
    toast.textContent = ui.toast;
    toast.classList.toggle("is-visible", Boolean(ui.toast));
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function bilingualTitle(english, chinese) {
  return `<span lang="en">${escapeHtml(english)}</span><small>${escapeHtml(chinese)}</small>`;
}

function art(name, className = "") {
  return `<svg class="${className}" viewBox="0 0 120 100" aria-hidden="true"><use href="./assets/sprites.svg#${name}"></use></svg>`;
}

function storyDialogue(english, chinese) {
  return `<div class="story-dialogue"><p lang="en">${escapeHtml(english)}</p><div class="story-actions"><button type="button" class="sound-command" data-action="story-audio" data-phrase="${escapeHtml(english)}">▶ Listen</button>${ui.translationOpen ? "" : `<button type="button" class="text-clue" data-action="show-translation">Chinese help · 中文提示</button>`}</div>${ui.translationOpen ? `<p class="story-translation">${escapeHtml(chinese)}</p>` : ""}</div>`;
}

function languagePrompt(english, chinese) {
  return `<p class="task-question" lang="en">${escapeHtml(english)}</p>${ui.translationOpen ? `<p class="prompt-translation">${escapeHtml(chinese)}</p>` : ""}`;
}

function speechBrowserNote(phrase) {
  const inApp = isIOSInAppBrowser(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
  const feedback = ui.view === "chapter2" ? ui.c2Feedback : ui.view === "chapter3" ? ui.c3Feedback : ui.view === "chapter4" ? ui.c4Feedback : ui.feedback;
  return `<div class="speech-alternative" role="group" aria-label="跟读与键盘听写"><strong>${inApp ? "应用内网页的跟读办法" : "麦克风没反应？"}</strong>
    <p>点输入框，切换英文键盘，再点键盘上的麦克风读出句子。也可以输入句子核对；这条路径按提示练习记录。</p>
    <p class="speech-target" lang="en">${escapeHtml(phrase)}</p>
    <form id="speechFallbackForm"><label for="speechFallbackInput">Say or type · 说出或输入英文</label><input id="speechFallbackInput" name="phrase" type="text" lang="en-US" maxlength="120" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="English sentence" value="${escapeHtml(ui.transcript || "")}" required><button type="submit" class="secondary-command">Check · 核对句子</button></form>
    ${feedback ? `<p class="speech-feedback" role="status">${escapeHtml(feedback)}</p>` : ""}
    <p>想用网页麦克风自动识别，请在 iPad Safari 地址栏打开游戏。<button type="button" class="text-clue" data-action="copy-game-link">Copy link · 复制网址</button></p></div>`;
}

function portrait(name, label) {
  const beta = BETA_PORTRAITS[label];
  return `<span class="portrait">${beta ? `<img src="./assets/beta-portraits/${beta}.webp" alt="" loading="${ui.view === "chapter5" ? "eager" : "lazy"}">` : art(name, "portrait-art")}<span class="sr-only">${escapeHtml(label)}</span></span>`;
}

function resourceBar() {
  const { food, material, magic } = game.resources;
  return `<div class="resources" aria-label="城池物资">
    <span class="resource"><span class="resource-mark food-mark"></span><b><span lang="en">Food</span><small>粮食</small></b><strong>${food}</strong></span>
    <span class="resource"><span class="resource-mark material-mark"></span><b><span lang="en">Materials</span><small>建材</small></b><strong>${material}</strong></span>
    <span class="resource"><span class="resource-mark magic-mark"></span><b><span lang="en">Magic</span><small>魔力</small></b><strong>${magic}</strong></span>
    <span class="resource"><span class="resource-mark coin-mark"></span><b><span lang="en">Coins</span><small>铜钱</small></b><strong>${game.chapter5?.coins ?? 0}</strong></span>
  </div>`;
}

function gameDay() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date());
  const value = type => parts.find(part => part.type === type).value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

function careMessage(chapter) {
  const reward = chapter?.careReward;
  if (!Number.isInteger(reward?.total)) return "";
  const welcome = reward.returned ? "一户居民回家了！" : "一户新居民搬来了！";
  return `${welcome}主城居民 +1 户（${reward.total - 1} → ${reward.total} 户）${chapter.aftercare === "people" ? "，城池信任 +1" : ""}。`;
}

function renderResidentWork() {
  const work = dailyWorkStatus(game, gameDay());
  return `<section class="resident-work" aria-label="居民劳作与寻宝"><div class="work-heading"><span class="eyebrow">Resident Work · 居民劳作</span><strong>今日可派 ${work.remaining} / ${DAILY_WORK_LIMIT} 次</strong></div>
    <p>${game.chapter5 ? "由主城居民种地、收集木石和挖冰晶宝藏。每天可派遣 3 次，物资可在南郡兑换。" : "派居民种地、收集建材或挖冰晶宝藏。每天恢复 3 次；不玩不会扣物资。"}</p>
    <div class="work-actions">${Object.entries(CITY_WORK).map(([type, job]) => `<div class="work-option"><button type="button" data-action="dispatch-work" data-task="${type}" ${!work.remaining || householdCount(game) < job.people ? "disabled" : ""}><strong lang="en">${job.englishName}</strong><small>${job.name} · ${job.people} 户居民 · +${job.amount} ${job.resource === "food" ? "粮食" : job.resource === "material" ? "建材" : "魔力"}</small></button><button type="button" class="work-listen" data-action="story-audio" data-phrase="${job.phrase}" aria-label="听 ${job.englishName}">▶</button></div>`).join("")}</div>
    ${work.lastTask && work.lastDay === gameDay() ? `<p class="work-last">最近一次：${CITY_WORK[work.lastTask]?.name || "居民劳作"}。${work.remaining ? "还可以继续派遣。" : "明天会恢复派遣次数。"}</p>` : ""}
    ${game.city.displaced > 0 ? `<p class="work-last">${game.city.displaced} 户居民暂住别处；照料或修复家园后有机会回来。</p>` : ""}
    <p><strong>主城居民 · ${householdCount(game)} 户</strong><br>第 3 次派遣结束时，城池完好且还有粮食，居民就会增加 1 户。第三、四章结尾选择照顾居民，每章也能增加 1 户。主城有足够多的居民，才能帮助瑄宝统一天下。</p>
  </section>`;
}

function render() {
  const c3Scroll = root.querySelector(".c3-panel")?.scrollTop || 0;
  const c4Scroll = root.querySelector(".c4-panel")?.scrollTop || 0;
  const c3Stage = ui.view === "chapter3" ? chapterThreeState(game).stage : null;
  const c4Stage = ui.view === "chapter4" ? chapterFourState(game).stage : null;
  const care = careMessage(ui.view === "chapter3" ? game.chapter3 : ui.view === "chapter4" ? game.chapter4 : null);
  const chapterHelpers = { escapeHtml, bilingualTitle, portrait, speechBrowserNote, isPractice: Boolean(practice),
    careNotice: care ? `<p class="task-success" role="status"><strong lang="en">One more family!</strong><br>${escapeHtml(care)}</p>` : "" };
  unmountTownScene?.();
  unmountTownScene = null;
  unmountWorldScene?.();
  unmountWorldScene = null;
  root.innerHTML = `<div class="app-shell">
    <header class="topbar">
      <div class="brand"><img src="./assets/crest.svg" alt="" width="38" height="38"><span><strong>瑄宝的冰雪三国</strong><small lang="en">Liana's Ice Kingdom · Chapters One to Five</small></span></div>
      <nav class="main-nav" aria-label="游戏地图">
        ${navButton("city", "我的城池")}${navButton("journey", "章节旅程")}${navButton("words", "我的词库")}${navButton("chronicle", "天下纪事")}
      </nav>
      ${resourceBar()}
    </header>
      ${practice ? `<div class="practice-banner"><span>练习重玩第${["一", "二", "三", "四", "五"][practice.chapter - 1]}章：原主线已保留</span><button type="button" data-action="practice-exit">结束练习 · 返回主线</button></div>` : ""}
    <main class="main-stage" id="mainStage">
      ${ui.view === "city" ? renderCity() : ui.view === "explore" ? renderExplore() : ui.view === "battle" ? renderBattle() : ui.view === "chapter2" ? renderChapterTwo(game, ui, { escapeHtml, bilingualTitle, portrait, speechBrowserNote }) : ui.view === "chapter3" ? renderChapterThree(game, ui, chapterHelpers) : ui.view === "chapter4" ? renderChapterFour(game, ui, chapterHelpers) : ui.view === "chapter5" ? renderFive(game, { escapeHtml, portrait, practice: Boolean(practice) }) : ui.view === "journey" ? renderJourney() : ui.view === "words" ? renderWords() : renderChronicle()}
    </main>
    <div class="toast" id="toast" role="status"></div>
    ${ui.renameOpen ? renderRename() : ""}
    ${ui.chapterIntro ? renderChapterIntro() : ""}
  </div>`;
  renderToast();
  if (ui.view === "city") {
    const container = root.querySelector(".city-canvas");
    const cityScene = mountCityScene(container, {
      onBuilding: selectBuilding,
      onAnchor: positionBuildingPopover,
      onSlot: placeAt,
      onReady: () => {
        root.querySelectorAll(".palette-art").forEach(image => {
          image.src = cityThumbnail(image.dataset.type) || image.src;
        });
      },
      onError: error => {
        console.error("城池模型加载失败", error);
        container.classList.remove("has-3d");
        announce("城池模型暂时无法载入，仍可使用地块建造。");
      },
    });
    cityScene.update(game, ui.selectedType, ui.movingId, ui.selectedBuilding);
    if (!cityScene.failed) container.classList.add("has-3d");
    unmountTownScene = () => cityScene.dispose();
  }
  if (ui.view === "chapter5") {
    unmountWorldScene = mountFive(root.querySelector(".c5-stage"), game.chapter5, fiveCamera);
    fiveCamera = unmountWorldScene?.camera;
  } else if (["explore", "battle", "chapter2", "chapter3", "chapter4"].includes(ui.view)) {
    if (ui.view === "chapter4") {
      unmountWorldScene = mountChapterFourScene(root.querySelector(".c4-world"), game);
    } else if (ui.view === "chapter3") {
      unmountWorldScene = mountChapterThreeScene(root.querySelector(".c3-world"));
    } else {
    const container = root.querySelector(ui.view === "battle" ? ".battle-canvas" : ".realm-canvas");
    unmountWorldScene = ui.view === "explore" ? mountExploreScene(container) : ui.view === "battle" ? mountBattleScene(container, game) : mountChapterTwoScene(container, game);
    }
  }
  if (c3Stage && ui.c3RenderedStage === c3Stage) root.querySelector(".c3-panel")?.scrollTo(0, c3Scroll);
  ui.c3RenderedStage = c3Stage;
  if (c4Stage && ui.c4RenderedStage === c4Stage) root.querySelector(".c4-panel")?.scrollTo(0, c4Scroll);
  ui.c4RenderedStage = c4Stage;
  if (ui.quest === "grove" && ui.questStep === "language" || ui.view === "chapter2" && chapterTwoState(game).stage === "record") setupWritingPad();
}

function navButton(view, label) {
  const active = ui.view === view || view === "journey" && ["explore", "battle", "chapter2", "chapter3", "chapter4", "chapter5"].includes(ui.view);
  return `<button type="button" class="nav-button ${active ? "is-active" : ""}" data-action="view" data-view="${view}" ${active ? 'aria-current="page"' : ""}><span lang="en">${NAV_ENGLISH[view]}</span><small>${label}</small></button>`;
}

function renderCity() {
  const activeBuilding = game.buildings.find(item => item.id === ui.selectedBuilding);
  const movingBuilding = game.buildings.find(item => item.id === ui.movingId);
  const shownBuilding = activeBuilding || movingBuilding;
  const selected = ui.selectedType ? BUILDINGS[ui.selectedType] : null;
  return `<section class="scene city-scene" aria-labelledby="cityTitle">
    <div class="scene-main">
      <div class="scene-heading"><div><span class="eyebrow">My City · 我的城池</span><h1 id="cityTitle">${escapeHtml(game.cityName)}<small lang="en">Liana's City</small></h1></div>
        <button type="button" class="quiet-command" data-action="rename" aria-label="Name your city，为小城命名">Name your city</button></div>
      <div class="city-canvas ${game.city.damage ? "is-damaged" : ""}">
        <div class="city-grid" role="group" aria-label="城池建造区域">${Array.from({ length: 24 }, (_, slot) => renderTile(slot)).join("")}</div>
        <div class="city-hero"><img src="./assets/beta-portraits/xuanbao-head.webp" alt=""><span>瑄宝 · 城主</span></div>
        <div class="canvas-sign"><span>城中居民 ${householdCount(game)} 户</span><span>城防 ${game.city.defense}</span></div>
        ${game.dailyWork?.lastTask && game.dailyWork.day === gameDay() ? `<div class="city-work-result">${game.dailyWork.lastTask === "treasure" ? "❄" : game.dailyWork.lastTask === "farm" ? "✦" : "◆"} ${CITY_WORK[game.dailyWork.lastTask]?.name || "居民劳作"}</div>` : ""}
        ${shownBuilding && ui.buildingAnchor ? `<div class="building-popover ${ui.buildingAnchor.side ? "is-side" : ui.buildingAnchor.below ? "is-below" : ""}" style="left:${ui.buildingAnchor.x}px;top:${ui.buildingAnchor.y}px" role="group" aria-label="${BUILDINGS[shownBuilding.type].name}建筑信息"><button type="button" class="building-popover-close" data-action="close-building" aria-label="关闭建筑信息">×</button><span class="eyebrow">${movingBuilding ? "Move · 调整位置" : "Selected · 已选建筑"}</span><strong lang="en">${BUILDINGS[shownBuilding.type].englishName}</strong><p>${BUILDINGS[shownBuilding.type].name} · ${movingBuilding ? "点亮起的空地，完成移动。" : BUILDINGS[shownBuilding.type].description}</p><button type="button" class="secondary-command" data-action="${movingBuilding ? "cancel-placement" : "move-building"}" ${movingBuilding ? "" : `data-id="${shownBuilding.id}"`}>${movingBuilding ? "Cancel · 取消移动" : "Move · 移动位置"}</button></div>` : ""}
      </div>
      <div class="scene-footer">${game.chapter5?.name ? `<button class="primary-command" data-action="start-chapter5">南郡 · ${escapeHtml(game.chapter5.name)}</button>` : ""}<p>${game.chapter4?.stage === "done" ? "瑄宝与孙刘联盟赢得赤壁之战，城池还有新的故事。" : game.chapter3?.stage === "done" ? "江东的盟约已写入天下纪事。" : game.chapter2?.stage === "done" ? "江路救援已写入天下纪事，城池还有新的故事。" : game.battle.planVersion === 2 ? "渡口预案已定；江边居民仍在等待第二章的船桥救援。" : game.battle.finished ? game.city.damage ? "旧版渡口救援后，城门仍待修复。" : "旧版渡口救援已完成，小城继续向前。" : "赤壁前夕，各方都在行动。瑄宝的选择会从这里改变故事。"}</p>
        <button type="button" class="primary-command" data-action="view" data-view="journey">Journey · 前往章节旅程 <span aria-hidden="true">→</span></button></div>
    </div>
    <aside class="side-panel city-panel" aria-label="城池建设">
      <div class="panel-topline"><span class="eyebrow">City Plans · 城主事务</span><strong><span lang="en">${game.chapterSeen || canEnterChapterTwo(game) ? "Build & Decorate" : "Welcome, Liana"}</span><small>${game.chapterSeen || canEnterChapterTwo(game) ? "建设与装点" : "欢迎来到小城"}</small></strong></div>
      ${!game.chapterSeen && !canEnterChapterTwo(game) ? `<div class="arrival-note"><p>瑄宝，城主印已经交到你手中。先为小城添一处喜欢的冰雪装饰，再去看看城外的消息。</p><button type="button" class="secondary-command" data-action="accept-seal">Take the Seal · 接过城主印</button></div>` : ""}
      <section class="defense-guide" aria-label="城防规则"><strong>城防 ${game.city.defense} · 小城的防御准备</strong><p>${game.battle.finished && !game.battle.planVersion ? "旧版渡口救援按当时的城防结算；城门受损可用 2 建材修复。" : "初始为 1。建哨塔或在营地选“先独立准备”，各加 1。第一章用城防评估预案；真正的江路救援和居民归城在第二章。"}</p></section>
      ${renderResidentWork()}
      ${game.chapter5 && trading(game.chapter5) && !game.chapter5.order && !game.chapter5.trip ? '<button type="button" class="secondary-command" data-action="c5-exchange">Trade · 兑换南郡铜钱</button>' : ""}
      <div class="city-english"><span class="eyebrow">English in the City · 城中英语</span><p lang="en">${game.resources.material < 2 ? "We need wood to build." : "Let's build our city."}</p><button type="button" class="sound-command" data-action="speak-audio" data-phrase="${game.resources.material < 2 ? "We need wood to build." : "Let's build our city."}">▶ Listen</button></div>
      <div class="segmented" role="group" aria-label="建设种类">
        <button type="button" data-action="palette" data-palette="building" class="${ui.palette === "building" ? "is-active" : ""}"><span lang="en">Build</span><small>建设</small></button>
        <button type="button" data-action="palette" data-palette="decor" class="${ui.palette === "decor" ? "is-active" : ""}"><span lang="en">Decorate</span><small>冰雪装点</small></button>
      </div>
      <div class="palette-list">${Object.entries(BUILDINGS).filter(([, item]) => item.kind === ui.palette).map(([type, item]) => renderPaletteItem(type, item)).join("")}</div>
      ${shownBuilding ? "" : selected ? `<div class="selection-detail"><span class="eyebrow">Place · 准备放置</span><strong lang="en">${selected.englishName}</strong><p>${selected.name} · ${selected.description}</p><button type="button" class="quiet-command" data-action="cancel-placement">Cancel · 取消选择</button></div>` : `<div class="selection-detail muted-detail"><span class="eyebrow">Build your city · 城主印记</span><p>选一座建筑，再选城中的一处空地。</p></div>`}
      ${game.battle.finished && game.city.damage ? `<button type="button" class="secondary-command repair-command" data-action="repair-city" ${game.resources.material < 2 ? "disabled" : ""}>Repair Gate · 修复城门 · Materials 2</button>` : ""}
    </aside>
  </section>`;
}

function renderTile(slot) {
  if (slot % 6 === 5) return `<div class="city-tile water-tile" aria-hidden="true"></div>`;
  const building = game.buildings.find(item => item.slot === slot);
  if (building) {
    const definition = BUILDINGS[building.type];
    const selected = ui.selectedBuilding === building.id;
    return `<button type="button" class="city-tile occupied-tile ${selected ? "is-selected" : ""} ${definition.kind === "decor" ? "decor-tile" : ""}" data-action="select-building" data-id="${building.id}" aria-label="${definition.name}，第 ${slot + 1} 块地">
      ${art(building.type, "tile-art")}<span class="tile-name">${definition.name}</span></button>`;
  }
  const placement = ui.selectedType || ui.movingId;
  const moving = game.buildings.find(item => item.id === ui.movingId);
  const allowed = ui.selectedType ? canPlace(game, ui.selectedType, slot) : moving ? canPlace(game, moving.type, slot, moving.id) : true;
  return `<button type="button" class="city-tile empty-tile ${placement && allowed ? "can-place" : ""} ${placement && !allowed ? "cannot-place" : ""}" data-action="place-slot" data-slot="${slot}" aria-label="空地，第 ${slot + 1} 块${placement ? allowed ? "，可以放置" : "，无法放置" : ""}"><span class="place-marker">${placement && allowed ? "+" : ""}</span></button>`;
}

function renderPaletteItem(type, item) {
  const owned = game.buildings.filter(building => building.type === type).length;
  const unavailable = owned >= item.limit || game.resources.material < item.cost;
  return `<button type="button" class="palette-item ${ui.selectedType === type ? "is-selected" : ""}" data-action="select-palette-item" data-type="${type}" ${unavailable ? "disabled" : ""}>
    <img class="palette-art" data-type="${type}" src="${cityThumbnail(type) || `./assets/imperial-china/models/${CITY_THUMBS[type]}.webp`}" alt=""><span><strong lang="en">${item.englishName}</strong><small>${item.name} · ${owned >= item.limit ? "已建成" : item.cost ? `建材 ${item.cost}` : "可自由放置"}</small>${CHAPTER_TWO_BUILDING_HELP[type] ? `<em>${CHAPTER_TWO_BUILDING_HELP[type]}</em>` : ""}</span></button>`;
}

function renderExplore() {
  const completed = LOCATIONS.filter(location => game.quests[location.id]).length;
  return `<section class="scene explore-scene ${ui.quest ? "has-quest" : ""}" aria-labelledby="exploreTitle">
    <div class="scene-main"><div class="scene-heading"><div><span class="eyebrow">赤壁前夕 · Explore</span><h1 id="exploreTitle" class="dual-title">${bilingualTitle("Explore the World", "小城周边")}</h1></div><span class="progress-note">已探查 ${completed} / ${LOCATIONS.length}</span></div>
      <div class="realm-canvas" role="group" aria-label="探索地图">
        <div class="realm-home">${art("hall", "realm-home-art")}<strong>${escapeHtml(game.cityName)}</strong></div>
        ${LOCATIONS.map(location => `<button type="button" class="realm-marker marker-${location.id} ${game.quests[location.id] ? "is-complete" : ""} ${ui.quest === location.id ? "is-selected" : ""}" data-action="open-quest" data-id="${location.id}" aria-label="${location.englishName}，${location.name}${game.quests[location.id] ? "，已完成" : ""}">
          ${art(location.icon, "marker-art")}<span><strong lang="en">${location.englishName}</strong><small>${location.name}${game.quests[location.id] ? " · 已探查" : ""}</small></span></button>`).join("")}
      </div>
      <div class="scene-footer"><p>各处的消息会改变小城的准备，也会改变瑄宝与各方的关系。</p><button type="button" class="secondary-command" data-action="view" data-view="city">Back to City · 返回城池</button></div>
    </div>
    <aside class="side-panel quest-panel" aria-label="探索事件">${ui.quest ? renderQuest() : `<div class="empty-quest"><span class="eyebrow">Explore · 出城路线</span><h2 class="dual-title">${bilingualTitle("Where will you go?", "先去哪儿看看？")}</h2><p>选一处地方，听消息、读线索，再决定如何帮助小城。</p>
      <div class="location-list">${LOCATIONS.map(location => `<button type="button" data-action="open-quest" data-id="${location.id}"><span class="location-name"><strong lang="en">${location.englishName}</strong><em>${location.name}</em></span><small lang="en">${game.quests[location.id] ? "Review" : SKILL_ENGLISH[location.skill]}</small></button>`).join("")}</div>
      ${canStartBattle(game) ? `<button type="button" class="primary-command full-command" data-action="view" data-view="battle">Go to Plan · 制定预案 <span aria-hidden="true">→</span></button>` : ""}
    </div>`}</aside>
  </section>`;
}

function renderQuest() {
  const location = LOCATIONS.find(item => item.id === ui.quest);
  const quest = QUESTS[ui.quest];
  if (game.quests[ui.quest] && ui.questStep === "review") return renderReview(location);
  if (game.quests[ui.quest] && ui.questStep !== "outcome") return `<div class="quest-content"><button type="button" class="back-command" data-action="close-quest">← Back to map · 返回地图</button><span class="eyebrow">${location.name} · 已完成</span><h2 class="dual-title">${bilingualTitle(location.englishSubtitle, location.subtitle)}</h2><p>${game.history.findLast(item => item.includes(location.name)) || location.detail}</p><button type="button" class="secondary-command" data-action="close-quest">Continue · 继续探索</button></div>`;
  return `<div class="quest-content"><button type="button" class="back-command" data-action="close-quest">← Back to map · 返回地图</button>
    <div class="quest-person">${portrait(quest.portrait, quest.person)}<span><strong>${quest.person}</strong><small>${quest.faction}</small></span></div>
    <span class="eyebrow">${location.englishName} · ${ui.questStep === "language" ? `${SKILL_ENGLISH[location.skill]} / ${SKILL_NAMES[location.skill]}` : ui.questStep === "decision" ? "Choose / 城主决定" : ui.questStep === "execute" ? "Act / 执行计划" : "Result / 探索结果"}</span>
    <h2 class="dual-title">${bilingualTitle(location.englishSubtitle, location.subtitle)}</h2>
    ${ui.questStep === "language" ? renderLanguageTask(location, quest) : ui.questStep === "decision" ? renderQuestDecision(quest) : ui.questStep === "execute" ? renderQuestExecution(quest) : renderQuestOutcome()}
  </div>`;
}

function renderReview(location) {
  const review = REVIEWS[location.id];
  const phrase = review.phrases[practiceLevel(game, review.word) - 1];
  const progress = wordProgress(game, review.word);
  const activity = review.mode === "listen"
    ? `<button type="button" class="sound-command" data-action="speak-audio" data-phrase="${phrase}">▶ Listen</button><button type="button" class="text-clue" data-action="reveal-listening">Read clue · 看文字线索</button>${ui.clueShown || ui.attempts && ui.feedback ? `<p lang="en" class="review-clue">${phrase}</p>` : ""}`
    : `<div class="letter"><span>新的故事线索</span><p lang="en">${phrase}</p></div>`;
  const answer = review.mode === "write"
    ? `<form id="reviewWordForm" class="word-form"><label for="reviewWordInput" lang="en">${review.questionEnglish}</label>${ui.translationOpen ? `<p class="prompt-translation">${review.question}</p>` : ""}<div class="word-row"><input id="reviewWordInput" name="word" type="text" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="English word"><button type="submit" class="primary-command">Write</button></div></form>`
    : `${languagePrompt(review.questionEnglish, review.question)}<div class="answer-list">${review.answers.map(word => `<button type="button" class="answer-button" data-action="review-answer" data-id="${word}" lang="en" ${review.mode === "listen" && !ui.heard ? "disabled" : ""}>${word}</button>`).join("")}</div>`;
  return `<div class="quest-content"><button type="button" class="back-command" data-action="close-quest">← Back to map · 返回地图</button>
    <span class="eyebrow">Review · ${location.name}</span><h2 class="dual-title">${bilingualTitle(location.englishSubtitle, location.subtitle)}</h2>
    <p class="quest-opening" lang="en">${progress.independent >= 2 ? "You know this word. Try a longer sentence." : "You met this word before. Use it again."}</p>
    ${ui.reviewDone ? `<p class="task-success">${ui.feedback}</p><button type="button" class="secondary-command" data-action="close-quest">Continue · 继续探索</button>`
      : `${activity}${answer}${ui.translationOpen ? "" : `<button type="button" class="text-clue" data-action="show-translation">Chinese help · 中文提示</button>`}${ui.feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.feedback)}</p>` : ""}${ui.attempts >= 2 ? `<button type="button" class="hint-command" data-action="review-guided">Follow the clue · 跟着线索完成</button>` : ""}`}
  </div>`;
}

function renderLanguageTask(location, quest) {
  const answers = quest.answers ? `<div class="answer-list">${quest.answers.map(answer => `<button type="button" class="answer-button" data-action="answer" data-id="${answer.id}" ${location.skill === "listen" && !ui.heard ? "disabled" : ""}><strong lang="en">${answer.english}</strong>${ui.translationOpen ? `<small>${answer.label}</small>` : ""}</button>`).join("")}</div>` : "";
  let task = "";
  if (location.skill === "read") task = `<div class="letter"><span>Letter · 村民来信</span><p lang="en">${quest.english}</p></div><button type="button" class="sound-command" data-action="story-audio" data-phrase="${quest.english}">▶ Listen to the letter</button>
    ${languagePrompt(quest.questionEnglish, quest.questionChinese)}${answers}`;
  if (location.skill === "listen") task = `<div class="listening-scene">${art("dock", "listening-art")}<p lang="en">Listen to Zhao Yun.</p><button type="button" class="sound-command" data-action="speak-audio" data-phrase="${quest.english}">▶ Listen</button></div><button type="button" class="text-clue" data-action="reveal-listening">Read clue · 看文字线索</button>${ui.clueShown || ui.attempts && ui.feedback ? `<p lang="en" class="review-clue">${quest.english}</p>` : ""}
    ${languagePrompt(quest.questionEnglish, quest.questionChinese)}${answers}`;
  if (location.skill === "speak") task = `${languagePrompt(quest.questionEnglish, quest.questionChinese)}<div class="phrase-card"><span lang="en">${quest.english}</span><button type="button" class="sound-command" data-action="speak-audio" data-phrase="${quest.english}">▶ Listen</button></div>
    ${speechBrowserNote(quest.english)}
    <button type="button" class="mic-command ${ui.listening ? "is-listening" : ""}" data-action="start-speaking">${ui.listening ? "Listening… 点击停止" : "Speak English · 说一句英语"}</button>
    ${ui.transcript ? `<p class="transcript">听到：<span lang="en">${escapeHtml(ui.transcript)}</span></p>` : ""}`;
  if (location.skill === "write") task = `${languagePrompt(quest.questionEnglish, quest.questionChinese)}<div class="writing-scene">${art("granary", "writing-art")}<span>木材 <small>4 个字母</small></span></div>
    <form id="wordForm" class="word-form"><label for="wordInput">Write the word · 写出单词</label><div class="word-row"><input id="wordInput" name="word" type="text" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false" inputmode="text" placeholder="English word"><button type="submit" class="primary-command">Write · 确认</button></div></form>
    <div class="handwriting"><div class="handwriting-head"><span>也可以用手指或笔练写</span><button type="button" class="quiet-command" data-action="clear-pad">Clear · 擦掉</button></div><canvas id="writingPad" width="600" height="180" aria-label="手写练习区"></canvas></div>`;
  return `${storyDialogue(quest.sceneEnglish, quest.opening)}${task}
    ${ui.feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.feedback)}</p>` : ""}
    ${ui.attempts >= 2 ? `<button type="button" class="hint-command" data-action="guided-continue">Follow the clue · 跟着线索继续</button>` : ""}`;
}

function renderQuestDecision(quest) {
  return `<p class="quest-opening" lang="en">You have the clue. What will you do?</p><p class="task-success">瑄宝已经拿到线索。接下来由你决定怎么行动。</p>
    <div class="decision-list">${quest.choices.map(choice => `<button type="button" class="decision-button" data-action="quest-decision" data-id="${choice.id}"><strong lang="en">${choice.english}</strong><span>${choice.title} · ${choice.detail}</span><small>${choice.cost}</small></button>`).join("")}</div>`;
}

function renderQuestExecution(quest) {
  const choice = quest.choices.find(item => item.id === ui.pendingDecision);
  if (!choice) return "";
  const task = ui.quest === "village"
    ? `<p lang="en">Tell your team your plan.</p><p>向同行的人说出计划，队伍才会出发。</p><div class="phrase-card"><span lang="en">${choice.english}.</span><button type="button" class="sound-command" data-action="speak-audio" data-phrase="${choice.english}.">▶ Listen</button></div>
      ${speechBrowserNote(`${choice.english}.`)}
      <button type="button" class="mic-command ${ui.listening ? "is-listening" : ""}" data-action="start-speaking">${ui.listening ? "Listening… 点击停止" : "Say your plan · 说出指令"}</button>
      <button type="button" class="text-clue" data-action="execute-guided" ${!ui.heard && !ui.attempts ? "disabled" : ""}>Repeat and continue · 跟读后继续</button>${ui.transcript ? `<p class="transcript">听到：<span lang="en">${escapeHtml(ui.transcript)}</span></p>` : ""}`
    : `<p lang="en">Write the word in your plan.</p><p>把船只记进渡口的物资单，再执行计划。</p><div class="letter"><span>Plan · 出发记录</span><p lang="en">We need a ____.</p></div>
      <form id="executeWordForm" class="word-form"><label for="executeWordInput">Write boat · 写出“船”的英文</label><div class="word-row"><input id="executeWordInput" name="word" type="text" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="English word"><button type="submit" class="primary-command">Add to list · 写入物资单</button></div></form>`;
  return `<div class="execution-card"><p class="task-success">已决定：${choice.title}</p>${task}
    ${ui.feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.feedback)}</p>` : ""}
    ${ui.quest === "ferry" && ui.attempts >= 2 ? `<button type="button" class="hint-command" data-action="execute-guided">Follow the clue · 跟着线索填写</button>` : ""}
    <button type="button" class="back-command" data-action="back-to-decision">Change plan · 改变决定</button></div>`;
}

function renderQuestOutcome() {
  const choice = QUESTS[ui.quest].choices.find(item => item.id === game.choices[ui.quest]);
  return `<div class="outcome-english"><p lang="en">${choice?.resultEnglish || "The plan is done."}</p><button type="button" class="sound-command" data-action="story-audio" data-phrase="${choice?.resultEnglish || "The plan is done."}">▶ Listen</button></div><p class="outcome-text">${escapeHtml(ui.feedback)}</p><div class="outcome-actions"><button type="button" class="secondary-command" data-action="close-quest">Continue · 继续探索</button>${canStartBattle(game) ? `<button type="button" class="primary-command" data-action="view" data-view="battle">Plan · 制定预案</button>` : ""}</div>`;
}

function renderBattle() {
  const ready = canStartBattle(game);
  const stage = game.battle.stage;
  const phaseTitles = ["先定居民路线还是加固通路", "试演冰雪魔法", "定下最终预案"];
  const phaseEnglish = ["Plan for the People", "Test the Magic", "The Last Plan"];
  const preparation = game.battle.choices[0];
  const magicChoice = game.battle.choices[1];
  const planned = game.battle.planVersion === 2 || !game.battle.finished;
  const mapMessage = game.battle.finished ? planned ? ["The river plan is ready", "预案已定 · 第二章执行江路救援"] : ["Help people after the rescue", "旧版救援结束 · 回城照料居民"]
    : magicChoice === "shield" ? ["Test the ice shield", "已试演冰幕路线"]
    : magicChoice === "freeze" ? ["Test the frozen road", "已试演冰封路段"]
    : preparation === "evacuate" ? ["Plan a safe route", "已规划居民撤离路线"]
    : preparation === "fortify" ? ["Plan a stronger road", "已规划加固通路"]
    : ["Find clues · Make a plan", "搜集消息 · 制定预案"];
  const battleBrief = `<details class="defense-guide battle-story-guide" ${stage === 0 && ui.battleIntelStage !== stage ? "open" : ""}><summary>第一章定预案，第二章救居民</summary><p>邻村先送来求助信，江边居民仍在等待。瑄宝要先弄清道路、船只和补给，拟定护送预案；第二章才用桥和船执行救援。这座渡口没有两军交战。</p><p>先规划居民路线或加固通路，再用一点魔力试演冰雪办法或保留魔力，最后决定守路、商议盟友支援或准备备用路线。每一步先读或听英语消息。</p><p>预案完成后，城中调拨 2 份建材作准备；再选择赤壁前夜的道路，第一章才结束。居民是否平安归城由第二章的实际行动决定。</p></details>`;
  return `<section class="scene battle-scene" aria-labelledby="battleTitle"><div class="scene-main">
    <div class="scene-heading"><div><span class="eyebrow">Chapter One · ${planned ? "赤壁前夜预案" : "旧版渡口救援"}</span><h1 id="battleTitle" class="dual-title">${planned ? bilingualTitle("Ferry Plan", "渡口预案") : bilingualTitle("Ferry Rescue", "旧版渡口救援")}</h1></div><span class="progress-note">${game.battle.finished ? planned ? "预案已定" : "救援后" : ready ? `阶段 ${stage + 1} / 3` : "准备中"}</span></div>
    <div class="battle-canvas" role="group" aria-label="渡口预案地图"><div class="battle-river"></div><div class="battle-location village-location">${art("village", "battle-art")}<span><strong lang="en">Village</strong><small>村庄</small></span></div><div class="battle-location city-location">${art("hall", "battle-art")}<span><strong lang="en">Our City</strong><small>${escapeHtml(game.cityName)}</small></span></div><div class="battle-location ferry-location">${art("ferry", "battle-art")}<span><strong lang="en">Ferry</strong><small>渡口</small></span></div><div class="battle-route"></div>
      <div class="battle-banner"><strong lang="en">${mapMessage[0]}</strong><small>${mapMessage[1]}</small></div></div>
    <div class="scene-footer"><p>${planned ? "先搜集消息并定下预案；第二章再用船桥护送江边居民归城。" : "此存档保留旧版渡口救援的结果，可在章节旅程中重玩第一章体验新预案。"}</p><button type="button" class="secondary-command" data-action="view" data-view="city">Back to City · 返回城池</button></div>
  </div><aside class="side-panel battle-panel" aria-label="渡口行动决定">${game.battle.finished ? renderBattleOutcome() : ready ? `<div class="battle-content"><span class="eyebrow">Plan · 阶段 ${stage + 1}</span><h2 class="dual-title">${bilingualTitle(phaseEnglish[stage], phaseTitles[stage])}</h2>${battleBrief}${storyDialogue(BATTLE_STORY[stage].english, BATTLE_STORY[stage].chinese)}<div class="battle-situation"><span>安顿准备 ${game.city.people}</span><span>城防 ${game.city.defense}</span><span>盟友信任 ${game.city.trust}</span></div><p class="defense-guide battle-defense-guide">这里评估护送与守城预案，不判定居民已归城。准备不足仍可在第二章调整路线和补给。</p>
    ${ui.battleIntelStage === stage ? renderBattleChoices(stage) : renderBattleIntel(stage)}</div>` : `<div class="battle-content"><span class="eyebrow">Before the Plan · 制定预案前</span><h2 class="dual-title">${bilingualTitle("Find Four Clues", "城外的消息还没有齐")}</h2><p lang="en" class="battle-intro">Find four clues before the plan. Read, listen, speak, and write.</p><p>第一章先建城、探查四处地方，再定下渡口预案和赤壁前夜的道路。江边居民仍在等待；第二章才用桥和船执行护送。</p><div class="battle-progress">${LOCATIONS.map(location => `<span class="${game.quests[location.id] ? "done" : ""}">${game.quests[location.id] ? "✓" : "·"} <strong lang="en">${location.englishName}</strong> · ${location.name}</span>`).join("")}</div><button type="button" class="primary-command full-command" data-action="view" data-view="explore">Explore · 去地图探查</button></div>`}</aside></section>`;
}

function renderBattleIntel(stage) {
  const intel = BATTLE_INTEL[stage];
  const clue = intel.mode === "listen"
    ? `<button type="button" class="sound-command" data-action="speak-audio" data-phrase="${intel.phrase}">▶ Listen to the scout</button><button type="button" class="text-clue" data-action="reveal-listening">Read clue · 看文字线索</button>${ui.clueShown || ui.battleAttempts && ui.feedback ? `<p lang="en" class="review-clue">${intel.phrase}</p>` : ""}`
    : `<div class="letter"><span>Scout's Note · 侦察消息</span><p lang="en">${intel.phrase}</p></div><button type="button" class="sound-command" data-action="story-audio" data-phrase="${intel.phrase}">▶ Listen</button>`;
  return `<div class="intel-card"><span class="eyebrow">Find the clue · 找线索</span>${clue}${ui.translationOpen ? `<p class="prompt-translation">${intel.phraseChinese}</p>` : ""}${languagePrompt(intel.questionEnglish, intel.question)}
    <div class="answer-list">${intel.answers.map((answer, index) => `<button type="button" class="answer-button" data-action="battle-answer" data-id="${index}" ${intel.mode === "listen" && !ui.heard ? "disabled" : ""}><strong lang="en">${answer.en}</strong>${ui.translationOpen ? `<small>${answer.zh}</small>` : ""}</button>`).join("")}</div>
    ${ui.feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.feedback)}</p>` : ""}
    ${ui.battleAttempts >= 2 ? `<button type="button" class="hint-command" data-action="battle-guided">Follow the clue · 跟着线索指挥</button>` : ""}</div>`;
}

function renderBattleChoices(stage) {
  return `<p class="task-success"><strong lang="en">You have the clue. Choose your plan.</strong><br>瑄宝拿到了情报，现在决定如何行动。</p><div class="decision-list">${BATTLE_OPTIONS[stage].map(option => `<div class="order-option"><button type="button" class="decision-button" data-action="battle-choice" data-id="${option.id}" ${game.resources.magic < (option.magic ?? 0) ? "disabled" : ""}><strong lang="en">${BATTLE_ENGLISH[option.id]}</strong><span>${option.title} · ${option.detail}${BATTLE_DEFENSE_BONUS[option.id] ? ` · 预案加成 +${BATTLE_DEFENSE_BONUS[option.id]}` : ""}</span></button><button type="button" class="order-listen" data-action="story-audio" data-phrase="${BATTLE_ENGLISH[option.id]}." aria-label="听 ${BATTLE_ENGLISH[option.id]}">▶</button></div>`).join("")}</div>`;
}

function renderBattleOutcome() {
  const outcome = game.battle.outcome;
  const planned = game.battle.planVersion === 2;
  const plan = game.battle.plan || {};
  const riverFollowUp = game.chapter2?.stage === "done" ? "第二章已经执行江路救援，并记录了实际结果。" : game.chapter2 ? "第二章正在安排船桥，居民的实际结果尚未结算。" : "江边居民还在等待；第二章才安排船桥，实际护送他们归城。";
  const title = planned ? "渡口预案已定" : outcome === "alliance" ? "盟友伸出了援手" : outcome === "hold" ? "小城守住了渡口" : "大家有序退回城中";
  const englishTitle = planned ? "The River Plan Is Ready" : outcome === "alliance" ? "Friends Help Us" : outcome === "hold" ? "The Ferry Is Safe" : "We Go Home";
  const story = planned ? `瑄宝根据四处消息定下预案。${outcome === "alliance" ? "盟友愿意继续商议支援。" : "各方仍保留自己的安排。"}${riverFollowUp}` : outcome === "alliance" ? "之前建立的信任发挥了作用。各方仍有自己的目标，但这一次愿意共同保护通路。" : outcome === "hold" ? "瑄宝的准备让防线稳住。守住渡口之后，仍要照顾受战事影响的人。" : "瑄宝保存了力量，带大家退回小城。道路与城门需要修复，故事仍能继续。";
  const english = planned ? "We have a plan for the river." : outcome === "alliance" ? "Our friends help us keep the road safe." : outcome === "hold" ? "Our city keeps the bridge safe." : "We go home and help our people.";
  const aftermath = planned ? game.chapter2?.stage === "done" ? "The river rescue is done." : game.chapter2 ? "The boats are on their way." : "The people are waiting. We will help them next." : `${game.battle.peopleSafe ? "Most people are home." : "Some people still need help."} ${game.city.damage ? "The city needs repair." : "The city is safe."}`;
  const results = planned ? `<span>${plan.escortReady ? "护送路线已规划" : "护送路线还需第二章完善"}</span><span>${plan.cityReady ? "小城防备较充分" : "小城还可补强防备"}</span><span>城中调拨 2 份建材</span>` : `<span>${game.battle.peopleSafe ? "居民大多安全回城" : "部分居民仍需照料与安置"}</span><span>${game.city.damage ? "城门和街道需要修复" : "城门仍可继续守护小城"}</span>`;
  return `<div class="battle-content"><span class="eyebrow">${planned ? "Plan Ready · 第一章预案" : "After the Rescue · 旧版救援记录"}</span><h2 class="dual-title">${bilingualTitle(englishTitle, title)}</h2><div class="outcome-english"><p lang="en">${english} ${aftermath}</p><button type="button" class="sound-command" data-action="story-audio" data-phrase="${english} ${aftermath}">▶ Listen</button></div><p>${story}</p><div class="aftermath-list">${results}</div>
    ${game.historyPath ? `<div class="chapter-result"><span class="eyebrow">第一章已完成</span><h3 class="dual-title">${bilingualTitle(HISTORY_ENGLISH[game.historyPath], HISTORY_PATHS.find(path => path.id === game.historyPath).title)}</h3><p>${escapeHtml(game.history.findLast(item => item.startsWith("赤壁前夜")) || game.history.at(-1))}</p></div><button type="button" class="primary-command full-command" data-action="start-chapter2">${game.chapter2 ? "Continue Chapter Two · 继续第二章" : "Start Chapter Two · 开始第二章"}</button><button type="button" class="secondary-command full-command" data-action="view" data-view="city">Back to My City · 回到城池</button>`
      : `<div class="history-decision"><span class="eyebrow">历史节点 · 赤壁前夜</span><h3 class="dual-title">${bilingualTitle("What comes next?", "瑄宝下一步怎么做？")}</h3><p>历史中的各方仍坚持自己的立场。瑄宝可以选一条属于自己的路。</p><div class="decision-list">${HISTORY_PATHS.map(path => `<button type="button" class="decision-button history-option" data-action="history-choice" data-id="${path.id}" ${path.id === "coalition" && game.resources.food < 1 ? "disabled" : ""}>${portrait(path.portrait === "xuanbao" ? "villager" : "ruler", path.portrait === "xuanbao" ? "瑄宝" : path.portrait === "cao" ? "曹操" : "刘备")}<span><strong lang="en">${HISTORY_ENGLISH[path.id]}</strong><small>${path.title} · ${path.detail}</small></span></button>`).join("")}</div></div>`}</div>`;
}

function renderReplaySection() {
  if (practice) return "";
  return `<section class="chronicle-section journey-replay"><h2 class="dual-title">${bilingualTitle("Play Again", "重玩章节")}</h2><p>练习重玩保留主线，只记录英语进步；改写主线从所选章节重新开始，并备份原进度。</p><div class="chapter-replay-list">${[1, 2, 3, 4, 5].filter(chapter => chapterUnlocked(game, chapter)).map(chapter => `<div><strong>第${["一", "二", "三", "四", "五"][chapter - 1]}章</strong><button type="button" class="secondary-command" data-action="chapter-replay" data-chapter="${chapter}" data-mode="practice">Practice · 练习重玩</button><button type="button" class="secondary-command" data-action="chapter-replay" data-chapter="${chapter}" data-mode="rewrite">Rewrite · 改写主线</button></div>`).join("")}</div></section>`;
}

function renderJourney() {
  const explored = LOCATIONS.filter(location => game.quests[location.id]).length;
  const battleReady = canStartBattle(game) || game.battle.finished;
  const legacyBattle = game.battle.finished && !game.battle.planVersion;
  const firstStatus = game.historyPath ? "已完成" : game.battle.finished ? "等待赤壁前夜的选择" : battleReady ? "渡口预案待完成" : `探索 ${explored} / 4`;
  const secondStatus = game.chapter2?.stage === "done" ? "已完成" : game.chapter2 ? "进行中" : canEnterChapterTwo(game) ? "可开始" : "尚未解锁";
  const thirdStatus = game.chapter3?.stage === "done" ? "已完成" : game.chapter3 ? "进行中" : canEnterChapterThree(game) ? "可开始" : "尚未解锁";
  const fourthStatus = game.chapter4?.stage === "done" ? "已完成" : game.chapter4 ? "进行中" : canEnterChapterFour(game) ? "可开始" : "尚未解锁";
  return `<section class="chronicle-scene journey-scene" aria-labelledby="journeyTitle"><div class="chronicle-header"><span class="eyebrow">Liana's Journey · 瑄宝的旅程</span><h1 id="journeyTitle" class="dual-title">${bilingualTitle("Chapter Journey", "章节旅程")}</h1><p>按章节走进故事。每章的探索、救援、议事和战役都在这里进入；开始新章节前会先说明规则。</p></div>
    <div class="journey-grid"><article class="journey-card"><div class="journey-card-head"><span>01</span><div><small>Chapter One</small><h2>赤壁前夜</h2></div><strong>${firstStatus}</strong></div><p>${legacyBattle ? "此存档保留旧版渡口救援结果；重玩第一章可体验新的渡口预案。" : "先去四处寻找消息，制定渡口预案并选择赤壁前夜的道路；第二章再实际护送江边居民。"}</p><div class="journey-detail">已探查 ${explored} / 4 处 · ${legacyBattle ? "旧版救援已完成" : game.battle.finished ? game.chapter2?.stage === "done" ? "预案已衔接第二章救援" : game.chapter2 ? "第二章正在执行江路救援" : "预案已定，居民仍在江边等待" : battleReady ? `预案阶段 ${game.battle.stage + 1} / 3` : "继续探查后解锁预案"}</div><div class="journey-actions"><button type="button" class="primary-command" data-action="view" data-view="explore">Explore · ${explored === 4 ? "回访探索" : "出城探索"}</button><button type="button" class="secondary-command" data-action="view" data-view="battle" ${battleReady ? "" : "disabled"}>Plan · ${legacyBattle ? "回看旧版救援" : game.battle.finished ? "回看预案" : "制定预案"}</button></div></article>
      <article class="journey-card ${canEnterChapterTwo(game) ? "" : "is-locked"}"><div class="journey-card-head"><span>02</span><div><small>Chapter Two</small><h2>江上的归路</h2></div><strong>${secondStatus}</strong></div><p>回城准备、核对桥和船队，再决定怎样帮助居民归城。</p><div class="journey-detail">${canEnterChapterTwo(game) ? "承接第一章的城池、物资与人物关系" : "完成第一章并选择赤壁前夜的道路后解锁"}</div><div class="journey-actions"><button type="button" class="primary-command" data-action="start-chapter2" ${canEnterChapterTwo(game) ? "" : "disabled"}>${game.chapter2?.stage === "done" ? "Review · 回看第二章" : game.chapter2 ? "Continue · 继续第二章" : "Start · 开始第二章"}</button></div></article>
      <article class="journey-card ${canEnterChapterThree(game) ? "" : "is-locked"}"><div class="journey-card-head"><span>03</span><div><small>Chapter Three</small><h2>江东的盟约</h2></div><strong>${thirdStatus}</strong></div><p>走访江东水寨，听清三方诉求，在盟约桌上推演、商议并盖印。</p><div class="journey-detail">${canEnterChapterThree(game) ? "孙权江东势力与刘备阵营保留各自立场" : "完成第二章后解锁"}</div><div class="journey-actions"><button type="button" class="primary-command" data-action="start-chapter3" ${canEnterChapterThree(game) ? "" : "disabled"}>${game.chapter3?.stage === "done" ? "Review · 回看第三章" : game.chapter3 ? "Continue · 继续第三章" : "Start · 开始第三章"}</button></div></article>
      <article class="journey-card ${canEnterChapterFour(game) ? "" : "is-locked"}"><div class="journey-card-head"><span>04</span><div><small>Chapter Four</small><h2>赤壁：借箭与江火</h2></div><strong>${fourthStatus}</strong></div><p>周瑜提出箭矢不足，瑄宝献计并率草船借箭，再与孙刘联盟并肩打赢赤壁之战。</p><div class="journey-detail">${canEnterChapterFour(game) ? "草船借箭是《演义》桥段；瑄宝献计参战属于原创改写" : "完成第三章后解锁"}</div><div class="journey-actions"><button type="button" class="primary-command" data-action="start-chapter4" ${canEnterChapterFour(game) ? "" : "disabled"}>${game.chapter4?.stage === "done" ? "Review · 回看第四章" : game.chapter4 ? "Continue · 继续第四章" : "Start · 开始第四章"}</button></div></article>
      <article class="journey-card ${chapterUnlocked(game, 5) ? "" : "is-locked"}"><div class="journey-card-head"><span>05</span><div><small>Chapter Five</small><h2>荆州风云：三家争南郡</h2></div></div><p>重开江陵水街，安顿百姓，为第二座城命名。</p><div class="journey-actions"><button class="primary-command" data-action="start-chapter5" ${chapterUnlocked(game, 5) ? "" : "disabled"}>${game.chapter5?.name ? "经营 · " + escapeHtml(game.chapter5.name) : game.chapter5 ? "继续第五章" : chapterUnlocked(game,5) ? "开始第五章" : "通关赤壁后解锁"}</button></div></article></div>
    ${renderReplaySection()}</section>`;
}

const campKey=STORAGE_KEY+'.camp2';
let campRound, campPage='', campFlash='', campAudio;
const campNames=['冰晶消消乐','魔法泡泡','冰雪拼拼乐'];
function campLoad(){
 const old=game.learning?.iceBook;
 return JSON.parse(localStorage.getItem(campKey)||'null')||{points:old?.points||0,days:old?.days||{},cards:old?.cards||{},best:0};
}
function campMix(items){
 const a=[...items];
 for(let i=a.length-1;i>0;i--){
  const k=Math.floor(Math.random()*(i+1));
  [a[i],a[k]]=[a[k],a[i]];
 }
 return a;
}
function campCard(d,w){
 const p=wordProgress(game,w.id).independentModes||{};
 return {read:!!p.read,listen:!!p.listen,level:p.write?3:0,...d.cards[w.id]};
}
function campMode(c){
 return c.retry??(!c.read?0:!c.listen?1:2);
}
function campButton(action,label,n='',extra=''){
 return `<button type="button" data-camp="${action}" data-i="${n}" ${extra}>${label}</button>`;
}
function campStart(mode,only){
 const d=campLoad(), today=d.days[gameDay()]||[];
 const rank=w=>{
  const c=campCard(d,w);
  return (today.includes(w.id)?30:0)+(c.error?-10:c.master?10:c.first?-3:0)+(mode===campMode(c)?-2:0);
 };
 let pool=campMix(STORY_WORDS).sort((a,b)=>rank(a)-rank(b));
 if(only)pool=[only,...pool.filter(w=>w!==only)];
 const m=mode<0?campMode(campCard(d,pool[0])):mode;
 if(mode<0){
  const group=pool.filter(w=>campMode(campCard(d,w))===m);
  pool=m===0&&group.length<3?[...group,...pool.filter(w=>!group.includes(w)).slice(0,3-group.length)]:group;
 }
 const words=pool.slice(0,only&&m!==0?1:5);
 campPage='';
 campRound={m,words,done:[],miss:[],chain:0,auto:mode<0&&!only,
 tiles:campMix(words.flatMap((w,i)=>[i,i+words.length])),hidden:words.every(w=>campCard(d,w).read)};
 campPrepare();
}
function campPrepare(){
 const r=campRound,w=r.words[r.done.length];
 if(!w)return;
 const c=campCard(campLoad(),w);
 r.msg='';r.picked=[];r.show=false;
 if(r.m===1){
  r.opts=campMix([w,...campMix(STORY_WORDS.filter(x=>x!==w)).slice(0,c.listen?4:2)]);
  speakEnglish(w.id);
 }
 if(r.m===2){
  r.level=c.level;
  const count=[1,2,w.id.length,w.id.length][r.level];
  r.mask=campMix(Array.from(w.id,(_,i)=>i)).slice(0,count).sort((a,b)=>a-b);
  r.letters=campMix([...r.mask.map(i=>w.id[i]),...campMix('abcdefghijklmnopqrstuvwxyz').filter(x=>!w.id.includes(x)).slice(0,count<3?3:1)]);
 }
}
function campTone(){
 try{
  const ctx=campAudio??=new AudioContext();
  [659,988,1318].forEach((f,i)=>{
   const t=ctx.currentTime+i*.08,o=ctx.createOscillator(),g=ctx.createGain();
   o.frequency.value=f;o.connect(g).connect(ctx.destination);
   g.gain.setValueAtTime(.04,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.start(t);o.stop(t+.35);
  });
 }catch{}
}
function campMark(w,ok){
 const r=campRound,d=campLoad(),c=d.cards[w.id]=campCard(d,w),day=gameDay(),today=d.days[day]??=[];
 const before=d.points;
 if(!ok){
  if(!r.miss.includes(w)&&r.m===2)c.level=Math.max(0,c.level-1);
  r.miss.push(w);r.chain=0;c.error=true;c.retry=r.m;
  r.msg='再试一次 · '+w.id+' 是「'+w.meaning+'」';
 }else{
  r.done.push(w);
  if(!r.miss.includes(w)){
   if(c.retry===r.m||c.retry==null){delete c.retry;c.error=false}
   if(r.m===0)c.read=true;
   if(r.m===1)c.listen=true;
   if(r.m===2)c.level=Math.min(3,c.level+1);
   if(!today.includes(w.id)){
    today.push(w.id);
    if(today.length===5)d.points+=2;
   }
   if(!c.master&&!c.error&&c.read&&c.listen&&r.level===3&&r.m===2&&c.first&&c.first!==day){
    c.master=true;d.points++;
   }
   c.first||=day;
   d.best=Math.max(d.best,++r.chain);
  }
  r.msg='✦ '+w.id+' · '+w.meaning+(d.points>before?'　军功 +'+(d.points-before):'');
  campTone();speakEnglish(w.id);
 }
 localStorage.setItem(campKey,JSON.stringify(d));
}
function campCrystal(){
 return `<span class="rune" aria-hidden="true"><svg viewBox="0 0 48 64">
 <path fill="#95ffff" stroke="white" stroke-width="2" d="M24 2 44 23 39 45 24 62 6 42 4 22Z"/>
 <path fill="#438cff" d="M4 22 17 26 24 62 6 42Z"/>
 <path fill="#7944ee" d="M32 24 44 23 39 45 24 62Z"/>
 <path fill="#34caff" d="M17 26 32 24 24 62Z"/>
 <path fill="white" d="M24 2 17 26 4 22Z M32 9 34 17 42 19 34 21 32 30 30 21 22 19 30 17Z"/>
 </svg></span>`;
}
function campCast(amount){
 const button=document.querySelector('#camp [data-camp=cash]');
 if(!button||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 button.classList.add('casting');
 const rune=button.querySelector('.rune');
 for(let i=0;i<26;i++){
  const star=document.createElement('i');
  star.textContent=i%4?'✦':'❄';
  star.style.setProperty('--angle',i*137.5+'deg');
  star.style.setProperty('--radius',48+i%6*9+'px');
  star.style.animationDelay=i%6*32+'ms';
  rune.append(star);
 }
 const gain=document.createElement('strong');
 gain.textContent='✧ 魔力 +'+amount+' ✧';
 button.append(gain);
 setTimeout(()=>{
  rune.querySelectorAll('i').forEach(el=>el.remove());
  gain.remove();
  button.classList.remove('casting');
 },1750);
}
function renderWords(){
 const d=campLoad(),b=campButton,r=campRound,all=STORY_WORDS,card=w=>campCard(d,w);
 const n=all.filter(w=>card(w).master).length,num=Math.min(5,d.days[gameDay()]?.length||0);
 let body='';
 if(r){
  const w=r.words[r.done.length],size=r.words.length;
  body='<div class="cplay">'+b('home','‹ 退出')+'　'+campNames[r.m]+'　'+r.done.length+' / '+size+'　🔥 '+r.chain;
  if(!w)body+='<h1>🏆 挑战完成</h1><p>独立答对 '+r.words.filter(x=>!r.miss.includes(x)).length+' 个 · 今日进度 '+num+'/5</p>'+b('go','再玩一局',r.auto?-1:r.m)+b('home','回训练营');
  else if(r.wait&&r.m)body+='<h1>✨ '+(r.m===2?'🎁':'🫧')+'</h1>';
  else if(!r.m){
   body+='<h2>找出意思相同的两块冰晶</h2><div class="cpairs">'+r.tiles.map((v,i)=>{
    const x=r.words[v%size],gone=r.done.includes(x);
    return b('tile',r.hidden&&!r.picked.includes(i)?'❄':v<size?x.id:x.meaning,i,gone?'disabled style="visibility:hidden"':r.picked.includes(i)?'class="lit"':'');
   }).join('')+'</div>';
  }else if(r.m===1){
   body+='<h2>听一听，戳破正确的泡泡</h2>'+b('hear','▶ 再听一次')+b('hint',r.show?w.meaning:'看提示')+'<div class="cbubbles">'+r.opts.map((x,i)=>b('pop',x.id,i,'style="animation-delay:-'+i+'s;animation-duration:'+(r.opts.length===3?5:3)+'s"')).join('')+'</div>';
  }else{
   body+='<h2>🔒 '+w.meaning+'</h2>'+b('hear','▶ 听单词');
   if(r.level===3)body+='<form id="spellCamp"><input aria-label="英文拼写" autocomplete="off" spellcheck="false" required><button>开宝箱</button></form>';
   else body+='<h1>'+Array.from(w.id,(x,i)=>r.mask.includes(i)?r.letters[r.picked[r.mask.indexOf(i)]]||'_':x).join(' ')+'</h1>'+r.letters.map((x,i)=>b('letter',x,i,r.picked.includes(i)?'disabled':'')).join('');
  }
  body+='<p role="status">'+(r.msg||'✧ 最高连击 '+d.best)+'</p></div>';
 }else if(campPage){
  body=b('home','‹ 返回训练营')+'<h2>'+campPage+'</h2><div class="clist">'+(all.filter(w=>campPage==='我的词库'||card(w).error).map(w=>{
   const c=card(w),i=all.indexOf(w);
   return '<article>'+b('say','▶ '+w.id,i)+' '+w.meaning+'<p>'+(c.master?'★ 已掌握　':'')+(c.read?'✓':'○')+'认读　'+(c.listen?'✓':'○')+'听音　拼写 '+c.level+'/3</p>'+b('single',campNames[campMode(c)],i)+'</article>';
  }).join('')||'没有错词，继续保持！')+'</div>';
 }else{
  body=`<div class="chero"><small>❄　LIANA’S ICE KINGDOM　❄</small><h1>单词训练营</h1>已掌握 ${n} / ${all.length}　 ·　最高连击 ${d.best}
  <p>今日挑战　${num} / 5　 ·　${num===5?'已获得 2 军功':'独立答对 5 个不同单词，得 2 军功'}</p>
  ${b('go',num===5?'继续训练 ›':'开始训练 ›',-1)}</div>
  <div class="cgames">${campNames.map((x,i)=>b('go','<span>'+['🧊','🫧','🧩'][i]+'</span>'+x+'<small>'+['配对消除','听音戳泡泡','拼词开宝箱'][i]+'</small>',i)).join('')}</div>
  ${b('list','📖 我的词库')}${b('wrong','⭐ 错词复习 · '+all.filter(w=>card(w).error).length)}
  <p>军功 ${d.points}　 ·　魔力 ${game.resources.magic}</p>
  ${b('cash',campCrystal()+(practice?'重玩中暂停兑换':'一键转化魔力 · 1 : 1'),'',(practice||!d.points)?'disabled':'')}
  <div role="status">${campFlash}</div>
  <section class="campRules" aria-label="怎么赚军功">
   <h2>🏅 怎么赚军功？</h2>
   <p><b>每日挑战　+2 军功</b><br>三个游戏都算！今天自己答对 5 个不同的词，就能领一次。同一个词一天只算一次。</p>
   <p><b>首次掌握　+1 军功</b><br>先会配对、听音，再练到能自己输入整个单词。第一次独立答对这个词后，最早第二天才能靠完整拼写拿到奖励。每个词只奖一次。</p>
   <details><summary>答错了、看了提示怎么办？</summary>
    <p>不扣军功！这个词本局不计进度，下一局再自己答对就算。可以反复听发音。有错词时，先去「错词复习」练对那一项。</p>
    <p>两种奖励可以一起拿。比如今天完成每日挑战，还首次掌握了 1 个词，就能得到 3 军功。连击和重复练习不额外发军功。</p>
   </details>
   <p>1 军功换 1 魔力，点一次会换掉全部军功。</p>
  </section>`;
 }
 return '<section id="camp">'+body+'</section>';
}

function campPaint(){
 const el=document.querySelector('#camp');
 if(el)el.outerHTML=renderWords();
}
function campFinish(ok){
 const r=campRound,w=r.words[r.done.length];
 campMark(w,ok);
 if(!ok){r.picked=[];campPaint();return}
 r.wait=true;campPaint();
 setTimeout(()=>{
  if(r!==campRound)return;
  r.wait=false;campPrepare();campPaint();
 },950);
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='spellCamp')return;
 e.preventDefault();
 const r=campRound;
 if(r&&!r.wait)campFinish(e.target.querySelector('input').value.trim().toLowerCase()===r.words[r.done.length].id);
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('#camp [data-camp]');
 if(!btn)return;
 const a=btn.dataset.camp,i=Number(btn.dataset.i),r=campRound,w=r?.words[r.done.length];
 campFlash='';
 if(a==='home'){campRound=null;campPage=''}
 else if(a==='go')campStart(i);
 else if(a==='list'||a==='wrong')campPage=a==='list'?'我的词库':'错词复习';
 else if(a==='say')return speakEnglish(STORY_WORDS[i].id);
 else if(a==='single')campStart(-1,STORY_WORDS[i]);
 else if(a==='cash'){
  const d=campLoad(),amount=d.points;
  if(!amount||practice)return;
  const s=structuredClone(game);
  s.resources.magic+=amount;
  d.points=0;
  localStorage.setItem(campKey,JSON.stringify(d));
  campTone();campFlash='✨ 魔力 +'+amount;
  saveGame(s,campFlash);campCast(amount);return;
 }
 else if(!w||r.wait)return;
 else if(a==='hear')return speakEnglish(w.id);
 else if(a==='hint'){r.show=true;campMark(w,false);r.msg='看中文找泡泡，下次再独立听一听'}
 else if(a==='pop')return campFinish(r.opts[i]===w);
 else if(a==='letter'){
  r.picked.push(i);
  if(r.picked.length===r.mask.length)return campFinish(r.mask.every((k,j)=>w.id[k]===r.letters[r.picked[j]]));
 }
 else if(a==='tile'){
  if(r.picked.includes(i))return;
  r.picked.push(i);
  if(r.picked.length===2){
   const [x,y]=r.picked.map(k=>r.tiles[k]),n=r.words.length,target=r.words[x%n];
   const ok=Math.abs(x-y)===n;
   r.wait=true;campPaint();
   if(ok)document.querySelectorAll('#camp .lit').forEach(el=>el.classList.add('shatter'));
   setTimeout(()=>{
    if(campRound!==r)return;
    campMark(target,ok);r.wait=false;r.picked=[];campPaint();
   },ok?400:800);
   return;
  }
 }
 campPaint();
},true);

function renderChronicle() {
  const done = LOCATIONS.filter(location => game.quests[location.id]).length;
  return `<section class="chronicle-scene" aria-labelledby="chronicleTitle"><div class="chronicle-header"><span class="eyebrow">Liana's Journey · 城主的记录</span><h1 id="chronicleTitle" class="dual-title">${bilingualTitle("Our Story", "天下纪事")}</h1><p>同一个三国故事，有历史记载、文学演绎，也有瑄宝走出的新道路。</p></div>
    <div class="chronicle-grid"><section class="chronicle-section"><h2 class="dual-title">${bilingualTitle("Three Kinds of Stories", "三种故事")}</h2><div class="source-row"><span class="source-tag fact">史实</span><p>孙权与刘备方面联合抗曹；周瑜参与指挥，黄盖提出并执行火攻。</p></div><div class="source-row"><span class="source-tag legend">演义</span><p>诸葛亮在赤壁前草船借箭是《三国演义》的文学桥段，不是史实。</p></div><div class="source-row"><span class="source-tag xuan">瑄宝改写</span><p>周瑜提出箭矢不足，瑄宝献计并率队借箭；她带冰雪船队与孙刘联盟共同获胜。这是本游戏的原创改写。</p><p>${sourceFive}</p></div></section>
      <section class="chronicle-section"><h2 class="dual-title">${bilingualTitle("People We Met", "遇见的人物")}</h2><div class="character-list">${CHARACTERS.map(character => `<div class="character-row">${portrait(character.portrait, character.name)}<div><strong>${character.name}</strong><small>${character.side}</small><p>${character.note}</p></div></div>`).join("")}</div></section>
      <section class="chronicle-section"><h2 class="dual-title">${bilingualTitle("Our Journey", "小城的足迹")}</h2><p class="record-count">已探查 ${done} 处 · ${game.historyPath ? `第一章：${HISTORY_PATHS.find(path => path.id === game.historyPath).title}` : game.battle.finished ? "等待决定赤壁前夜的道路" : "渡口预案尚未开始"}</p><ol class="history-list">${game.history.map(item => `<li>${escapeHtml(game.battle.planVersion === 2 ? item : item.replace(/渡口之战|渡口救援/, "旧版渡口救援"))}</li>`).join("")}</ol></section>
      <section class="chronicle-section parent-note"><h2 class="dual-title">${bilingualTitle("For Parents & Privacy", "家长与隐私")}</h2><p>进度只保存在当前浏览器。游戏不会上传或保存录音、听写文本，也不会建立儿童账号。网页语音识别由浏览器提供，键盘听写由 iPadOS 提供；这些服务可能处理语音数据。</p><p>本章是可玩内测内容，历史节点与故事分支后续会继续扩展。</p></section>
    </div></section>`;
}

function renderRename() {
  return `<div class="modal-backdrop"><form id="renameForm" class="rename-dialog" role="dialog" aria-modal="true" aria-labelledby="renameTitle"><h2 id="renameTitle" class="dual-title">${bilingualTitle("Name your city", "为小城命名")}</h2><label for="cityNameInput">City name · 城池名字</label><p class="rename-hint">Try an English name, like <span lang="en">Liana's City</span>. · 试着用英文给城池起名。</p><input id="cityNameInput" name="cityName" maxlength="24" placeholder="Liana's City" value="${escapeHtml(game.cityName)}" required><div class="dialog-actions"><button type="button" class="secondary-command" data-action="cancel-rename">Cancel · 取消</button><button type="submit" class="primary-command">Save name · 保存</button></div></form></div>`;
}

function renderChapterIntro() {
  const { chapter, mode } = ui.chapterIntro;
  const names = ["", "独立小城与赤壁前夜", "江上的归路", "江东的盟约", "赤壁：借箭与江火", "荆州风云：三家争南郡"];
  const oldSave = mode === "rewrite" && chapter > 1 && !isValidState(checkpoints()[chapter]);
  return `<div class="modal-backdrop"><div class="rename-dialog chapter-rules" role="dialog" aria-modal="true" aria-labelledby="chapterRulesTitle"><span class="eyebrow">Chapter ${chapter} · 行动前先看规则</span><h2 id="chapterRulesTitle">第${["", "一", "二", "三", "四", "五"][chapter]}章 · ${names[chapter]}</h2>
    <p>${chapter === 5 ? "走访江陵，开三家铺，做四单生意，争取居民支持。通关后可继续升级、装饰与通商。单指转动，双指缩放。" : chapter === 1 ? "经营小城、探索四处地点，再定三轮渡口预案和赤壁前夜的道路；第二章才实际护送江边居民。" : chapter === 2 ? game.battle.planVersion === 2 ? "按第一章的预案回城准备，核对两艘船和江路，再实际护送居民、下令并记录安全路线；粮仓、医馆、哨塔和渡口可提供帮助。" : "旧版第一章的救援结果会保留；本章接应仍在江边的居民和物资，再核对船桥、下令并记录安全路线。" : chapter === 3 ? "第三章分三段：走访江东水寨并听三方诉求；在盟约桌摆承诺、用两轮沙盘检验；逐一商议、写下三条约定并邀请盖印。承诺可反复调整，签约时才扣显示的物资。" : "周瑜提出联军箭矢不足；瑄宝查看江雾和现有船只，提出草船借箭，再准备草船并亲自率队执行。之后与孙刘联盟参加赤壁之战。点选航线、转向和返航；每一步会改变江面。冰雪魔法可选，没有魔力也能完成。"}</p>
    ${chapter === 3 || chapter === 4 ? `<p class="rules-note">${mode === "practice" ? "练习中选择照顾居民，主线户数不变。" : `本章结尾选择“照顾居民”，主城居民 +1 户${chapter === 4 ? "，城池信任 +1" : ""}。有暂时迁出的居民时，优先迎回一户。`}</p>` : ""}
    <p>${chapter === 5 ? "Listen, look and choose. 点 Listen 听英语，点 Hint 看英文提示，点 Help me 跟着做。" : "英语线索可听、可读，中文提示可随时打开。"}答错可以重试或跟着线索继续。${chapter === 1 ? "这一章只评估预案准备，第二章的行动才决定江边居民能否归城。" : "居民的结果由行动选择决定。"}进度在当前浏览器分段保存。</p>
    <p>${chapter === 5 ? sourceFive : chapter === 4 ? "来源说明：孙刘联合抗曹、黄盖火攻属于史实背景；诸葛亮草船借箭来自《三国演义》；周瑜提出缺箭、瑄宝献计并执行、冰雪船队参战是瑄宝原创改写。赤壁由瑄宝与孙刘联盟共同获胜。" : "史实背景：赤壁前夕存在孙权、刘备和曹操等势力。瑄宝的小城、冰雪魔法、江路救助和结盟选择是原创改写，长期目标是统一天下。"}</p>
    ${mode === "practice" ? `<p class="rules-note">练习重玩：原主线保留，通关后只把英语练习记录合回主线。</p>` : mode === "rewrite" ? `<p class="rules-note">改写主线：从本章重新开始，后续章节进度重置；旧主线会留在本机备份。${oldSave ? "这份旧存档没有本章开场检查点，将以当前城池状态开始重玩。" : ""}</p>` : ""}
    <div class="dialog-actions"><button type="button" class="secondary-command" data-action="chapter-rules-close">${chapter === 1 && mode === "start" ? "稍后再看" : "Cancel · 返回"}</button><button type="button" class="primary-command" data-action="chapter-rules-confirm">${mode === "practice" ? "Start practice · 开始练习" : mode === "rewrite" ? "Rewrite story · 改写主线" : "Start · 明白规则"}</button></div></div></div>`;
}

function showView(view) {
  if (view === "chapter2" && !canEnterChapterTwo(game)) return;
  if (view === "chapter3" && !canEnterChapterThree(game)) return;
  if (view === "chapter5" && !chapterUnlocked(game, 5)) return;
  if (view === "chapter4" && !canEnterChapterFour(game)) return;
  cancelSpeech();
  ui.view = view;
  ui.quest = null;
  ui.selectedType = null;
  ui.selectedBuilding = null;
  ui.buildingAnchor = null;
  ui.movingId = null;
  ui.pendingDecision = null;
  ui.feedback = "";
  ui.translationOpen = false;
  ui.clueShown = false;
  resetChapterTwoUi();
  resetChapterThreeUi();
  resetChapterFourUi();
  ui.c3Focus = null;
  ui.c3LastQuestion = null;
  if (view === "chapter2" && !game.chapter2) {
    rememberCheckpoint(2, game);
    saveGame(startChapterTwo(game)); return;
  }
  if (view === "chapter3" && !game.chapter3) {
    rememberCheckpoint(3, game);
    saveGame(startChapterThree(game)); return;
  }
  if (view === "chapter5" && !game.chapter5) {
    fiveCamera = null;
    rememberCheckpoint(5, game);
    saveGame(startFive(game)); return;
  }
  if (view === "chapter4" && !game.chapter4) {
    rememberCheckpoint(4, game);
    saveGame(startChapterFour(game)); return;
  }
  render();
  window.scrollTo(0, 0);
}

function resetChapterThreeUi() {
  ui.c3Attempts = 0;
  ui.c3Feedback = "";
  ui.c3Heard = false;
  ui.c3ClueShown = false;
  ui.c3Translation = false;
}

function resetChapterFourUi() {
  ui.c4Focus = null;
  ui.c4Attempts = 0;
  ui.c4Feedback = "";
  ui.c4Translation = "";
  ui.c4Heard = false;
}

function chapterFourPracticeOutcome(guided = false) {
  return guided ? "guided" : ui.c4Attempts || ui.c4Translation ? "assisted" : "independent";
}

function chapterThreePracticeOutcome(guided = false) {
  return guided ? "guided" : ui.c3Attempts || ui.c3Translation || ui.c3ClueShown ? "assisted" : "independent";
}

function confirmChapterIntro() {
  const { chapter, mode } = ui.chapterIntro || {};
  if (!chapter) return;
  ui.chapterIntro = null;
  if (mode === "practice" || mode === "rewrite") {
    const prepared = prepareChapterReplay(game, chapter, checkpoints()[chapter]);
    if (!prepared) return;
    if (mode === "practice") {
      practice = { chapter, state: prepared.state, start: structuredClone(prepared.state.learning || { words: {} }) };
      game = prepared.state;
      try { localStorage.setItem(CHAPTER_PRACTICE_KEY, JSON.stringify(practice)); }
      catch { practice = null; game = mainGame; announce("浏览器无法保存练习进度。"); return; }
    } else {
      try { localStorage.setItem(CHAPTER_BACKUP_KEY, JSON.stringify(game)); }
      catch { announce("旧主线备份失败，改写已取消。"); return; }
      game = prepared.state;
      mainGame = game;
      try {
        const saved = checkpoints();
        for (const number of [2, 3, 4, 5]) if (number >= chapter) delete saved[number];
        localStorage.setItem(CHAPTER_CHECKPOINTS_KEY, JSON.stringify(saved));
      } catch { /* Main save and backup remain available. */ }
      saveGame(game);
    }
    ui.view = chapter === 1 ? "city" : chapter === 2 ? "chapter2" : chapter === 3 ? "chapter3" : chapter === 5 ? "chapter5" : "chapter4";
    if (chapter > 1) { showView(ui.view); return; }
    render();
    return;
  }
  if (chapter === 1) { const next = structuredClone(game); next.rulesSeen = true; saveGame(next); return; }
  showView(chapter === 2 ? "chapter2" : chapter === 3 ? "chapter3" : chapter === 5 ? "chapter5" : "chapter4");
}

function resetChapterTwoUi() {
  ui.c2Attempts = 0;
  ui.c2Feedback = "";
  ui.c2Heard = false;
  ui.c2ClueShown = false;
  ui.c2Translation = false;
  ui.c2ReviewWord = null;
}

function answerChapterTwo(index, review = false, guided = false) {
  const card = review ? CHAPTER_TWO_CARDS.find(item => item.word === ui.c2ReviewWord) : nextChapterTwoCard(game);
  const task = review ? card?.review : card;
  if (!card || !task) return;
  if (guided || index === task.correct) {
    const outcome = guided ? "guided" : ui.c2Attempts || ui.c2Translation || ui.c2ClueShown ? "assisted" : "independent";
    const next = review ? reviewChapterTwoWord(game, card.word, outcome) : answerChapterTwoCard(game, card.word, outcome);
    if (!next) return;
    resetChapterTwoUi();
    saveGame(next);
    announce(review ? "瑄宝把这个词用在了新的消息里。" : "瑄宝找到了英语线索，继续看看下一步。 ");
  } else {
    ui.c2Attempts += 1;
    ui.c2Feedback = ui.c2Attempts < 2 ? "再读或再听一次，答案就在消息里。" : `${card.hint || "看看句子中的关键词。"}也可以跟着线索继续。`;
    render();
  }
}

function startQuest(id) {
  cancelSpeech();
  ui.view = "explore";
  ui.quest = id;
  ui.questStep = game.quests[id] ? "review" : "language";
  ui.attempts = 0;
  ui.feedback = "";
  ui.transcript = "";
  ui.reviewDone = false;
  ui.heard = false;
  ui.clueShown = false;
  ui.pendingDecision = null;
  ui.translationOpen = false;
  render();
}

function savePractice(words, mode, outcome) {
  let next = game;
  for (const word of Array.isArray(words) ? words : [words]) next = recordPractice(next, word, mode, outcome);
  saveGame(next);
}

function acceptAnswer(answerId) {
  const quest = QUESTS[ui.quest];
  const answer = quest.answers.find(item => item.id === answerId);
  if (answer?.correct) {
    ui.questStep = "decision";
    ui.feedback = "";
    savePractice(quest.focusWord, LOCATIONS.find(item => item.id === ui.quest).skill, ui.attempts ? "assisted" : "independent");
    announce("瑄宝听懂了线索。现在由你决定。 ");
  } else {
    ui.attempts += 1;
    ui.feedback = ui.attempts === 1 ? "再看或再听一次，线索就在里面。" : quest.hint;
    render();
  }
}

function answerReview(word) {
  const review = REVIEWS[ui.quest];
  if (word === review.word) {
    ui.reviewDone = true;
    ui.feedback = "瑄宝把这个词用在了新的故事里。";
    savePractice(review.word, review.mode, ui.attempts ? "assisted" : "independent");
  } else {
    ui.attempts += 1;
    ui.feedback = ui.attempts < 2 ? "再听或再读一次，熟悉的词就在消息里。" : `线索里的词是 ${review.word}。可以照着再试一次。`;
    render();
  }
}

function finishBattleIntel(outcome) {
  const stage = game.battle.stage;
  const intel = BATTLE_INTEL[stage];
  ui.battleIntelStage = stage;
  ui.battleAttempts = 0;
  ui.heard = false;
  ui.feedback = "";
  savePractice(intel.words, intel.mode, outcome);
}

function answerBattleIntel(index) {
  if (index === BATTLE_INTEL[game.battle.stage].correct) {
    finishBattleIntel(ui.battleAttempts ? "assisted" : "independent");
  } else {
    ui.battleAttempts += 1;
    ui.feedback = ui.battleAttempts < 2 ? "再看或再听一次，找出消息里的关键词。" : `消息是“${BATTLE_INTEL[game.battle.stage].phrase}”。可以照着线索再选。`;
    render();
  }
}

function finishDecision(decisionId) {
  if (ui.quest === "village" || ui.quest === "ferry") {
    ui.pendingDecision = decisionId;
    ui.questStep = "execute";
    ui.attempts = 0;
    ui.feedback = "";
    ui.heard = false;
    render();
    return;
  }
  commitDecision(decisionId);
}

function commitDecision(decisionId = ui.pendingDecision, outcome = null) {
  let next = finishQuest(game, ui.quest, decisionId);
  if (!next) { announce("城中物资还不够，换一种办法试试。"); return; }
  if (outcome && ui.quest === "ferry") next = recordPractice(next, "boat", "write", outcome);
  if (outcome && ui.quest === "village" && decisionId === "food") next = recordPractice(next, "food", "speak", outcome);
  ui.pendingDecision = null;
  ui.questStep = "outcome";
  ui.feedback = next.history.at(-1);
  saveGame(next);
}

function guidedExecution() {
  if (ui.quest === "village") { commitDecision(ui.pendingDecision, "guided"); announce("瑄宝跟读了指令，队伍出发。下次再试着独立说。 "); }
  else if (ui.quest === "ferry") { commitDecision(ui.pendingDecision, "guided"); announce("跟着线索记好了船只，下次再独立拼写。 "); }
}

function speakEnglish(phrase) {
  if (!("speechSynthesis" in window)) { announce("此浏览器暂时不能播放语音，可以看文字线索。"); return false; }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.lang = "en-US";
  utterance.rate = 0.82;
  window.speechSynthesis.speak(utterance);
  return true;
}

function revealListening() {
  ui.heard = true;
  ui.clueShown = true;
  if (ui.view === "battle") ui.battleAttempts = Math.max(1, ui.battleAttempts);
  else ui.attempts = Math.max(1, ui.attempts);
  render();
}

function cancelSpeech() {
  if (speechTimeout) clearTimeout(speechTimeout);
  speechTimeout = null;
  const active = recognition;
  recognition = null;
  ui.listening = false;
  active?.abort();
}

function submitSpeechFallback(text) {
  ui.transcript = text.trim().slice(0, 120);
  const chapterTwoOrder = ui.view === "chapter2" && chapterTwoState(game).stage === "speak";
  const chapterThreeOrder = ui.view === "chapter3" && chapterThreeState(game).stage === "persuade" &&
    Boolean(CHAPTER_THREE_PEOPLE[ui.c3Focus] && !game.chapter3.persuasive[ui.c3Focus]);
  const chapterFourOrder = ui.view === "chapter4" && chapterFourState(game).stage === "speak";
  const retry = message => {
    if (chapterTwoOrder) { ui.c2Feedback = message; ui.c2Attempts += 1; }
    else if (chapterThreeOrder) { ui.c3Feedback = message; ui.c3Attempts += 1; }
    else if (chapterFourOrder) { ui.c4Feedback = message; ui.c4Attempts += 1; }
    else { ui.feedback = message; ui.attempts += 1; }
    render();
    const input = root.querySelector("#speechFallbackInput");
    input?.scrollIntoView({ block: "center" });
    input?.focus();
  };
  if (!ui.transcript) { retry("先用英文键盘麦克风说一句，或输入屏幕上的英语句子。"); return; }
  if (chapterTwoOrder) {
    const full = speechMatches(ui.transcript, ["Send the big boat first"]);
    if (!full && !speechMatches(ui.transcript, ["Send the boat"])) {
      retry("句子还没对上。可以说 Send the boat；先听一遍再试试。"); return;
    }
    const next = completeChapterTwoOrder(game, "assisted", full);
    if (next) { resetChapterTwoUi(); ui.transcript = ""; saveGame(next); announce("句子对上了！瑄宝的指令已传达。"); }
    return;
  }
  if (chapterThreeOrder) {
    const person = ui.c3Focus;
    const phrase = CHAPTER_THREE_PEOPLE[person].speech;
    const short = { sunquan: "We can share", zhouyu: "We can guard", liu: "We can help" }[person];
    if (!speechMatches(ui.transcript, [phrase, short])) {
      retry(`句子还没对上。先听一遍，再说 ${short}。`); return;
    }
    const next = persuadeChapterThreePerson(game, person, "assisted");
    if (next) { ui.c3Focus = null; resetChapterThreeUi(); ui.transcript = ""; saveGame(next); announce("句子对上了！这位人物听到了瑄宝的提议。"); }
    return;
  }
  if (chapterFourOrder) {
    if (!speechMatches(ui.transcript, ["Send the signal", "Signal the team"])) {
      retry("句子还没对上。先听一遍，再说 Send the signal。"); return;
    }
    const next = speakChapterFourSignal(game, "assisted");
    if (next) { resetChapterFourUi(); ui.transcript = ""; saveGame(next); announce("瑄宝把信号传给了联军。"); }
    return;
  }
  const execution = ui.quest === "village" && ui.questStep === "execute";
  const phrase = execution ? QUESTS.village.choices.find(item => item.id === ui.pendingDecision)?.english : null;
  if (!speechMatches(ui.transcript, execution ? [phrase] : QUESTS.camp.accepted)) {
    retry(`句子还没对上。先听一遍，再说 ${execution ? phrase : "We need help"}。`); return;
  }
  ui.transcript = "";
  if (execution) { commitDecision(ui.pendingDecision, "assisted"); announce("句子对上了！队伍出发。"); return; }
  ui.questStep = "decision";
  ui.feedback = "";
  savePractice("help", "speak", "assisted");
  announce("句子对上了！瑄宝的请求已传达。");
}

function startSpeechRecognition() {
  const chapterTwoOrder = () => ui.view === "chapter2" && chapterTwoState(game).stage === "speak";
  const chapterThreeOrder = () => ui.view === "chapter3" && chapterThreeState(game).stage === "persuade" &&
    Boolean(CHAPTER_THREE_PEOPLE[ui.c3Focus] && !game.chapter3.persuasive[ui.c3Focus]);
  const chapterFourOrder = () => ui.view === "chapter4" && chapterFourState(game).stage === "speak";
  const speechFailure = (message, focusInput = false) => {
    if (chapterTwoOrder()) { ui.c2Feedback = message; ui.c2Attempts += 1; }
    else if (chapterThreeOrder()) { ui.c3Feedback = message; ui.c3Attempts += 1; }
    else if (chapterFourOrder()) { ui.c4Feedback = message; ui.c4Attempts += 1; }
    else { ui.feedback = message; ui.attempts += 1; }
    render();
    const alternative = root.querySelector(".speech-alternative");
    alternative?.scrollIntoView({ block: "center" });
    if (focusInput) root.querySelector("#speechFallbackInput")?.focus();
    announce(message);
  };
  if (ui.listening) {
    cancelSpeech();
    speechFailure("已停止收听，准备好后再试一次。");
    return;
  }
  if (isIOSInAppBrowser(navigator.userAgent, navigator.platform, navigator.maxTouchPoints)) {
    speechFailure("应用内网页无法可靠启用网页麦克风。请用下方输入框和 iPad 英文键盘麦克风跟读，或在 Safari 打开游戏。", true);
    return;
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    speechFailure("这个浏览器暂不支持网页语音识别。请用下方输入框和键盘麦克风跟读。", true);
    return;
  }
  window.speechSynthesis?.cancel();
  cancelSpeech();
  const active = new Recognition();
  recognition = active;
  let started = false;
  active.lang = "en-US";
  active.continuous = false;
  active.interimResults = false;
  active.maxAlternatives = 3;
  const updateMicButton = label => {
    const button = root.querySelector('.mic-command[data-action="start-speaking"]');
    if (!button) return;
    button.textContent = label;
    button.classList.add("is-listening");
    button.setAttribute("aria-pressed", "true");
  };
  const finishListening = () => {
    if (recognition !== active) return false;
    recognition = null;
    if (speechTimeout) clearTimeout(speechTimeout);
    speechTimeout = null;
    ui.listening = false;
    return true;
  };
  active.onstart = () => {
    if (recognition !== active) return;
    started = true;
    if (speechTimeout) clearTimeout(speechTimeout);
    speechTimeout = setTimeout(() => {
      if (!finishListening()) return;
      active.abort();
      speechFailure("没有收到识别结果。请用下方键盘听写，或在 iPad Safari 中打开游戏。");
    }, 15000);
    updateMicButton("正在听… 点击停止");
    announce("正在听，请读出屏幕上的英语句子。");
  };
  active.onresult = event => {
    if (!finishListening()) return;
    const alternatives = Array.from(event.results[0], item => item.transcript);
    ui.transcript = alternatives[0] || "";
    if (chapterTwoOrder()) {
      const full = alternatives.some(text => speechMatches(text, ["Send the big boat first"]));
      const short = alternatives.some(text => speechMatches(text, ["Send the boat"]));
      if (full || short) {
        const next = completeChapterTwoOrder(game, ui.c2Attempts ? "assisted" : "independent", full);
        resetChapterTwoUi();
        saveGame(next);
        announce("瑄宝的指令传达了，船队开始行动。 ");
      } else speechFailure(`听到了“${ui.transcript}”。先听一遍，再说 Send the boat。`);
      return;
    }
    if (chapterThreeOrder()) {
      const person = ui.c3Focus;
      const phrase = CHAPTER_THREE_PEOPLE[person].speech;
      const short = { sunquan: "We can share", zhouyu: "We can guard", liu: "We can help" }[person];
      if (alternatives.some(text => speechMatches(text, [phrase, short]))) {
        const next = persuadeChapterThreePerson(game, person, ui.c3Attempts ? "assisted" : "independent");
        ui.c3Focus = null;
        resetChapterThreeUi();
        saveGame(next);
        announce("这位人物听到了瑄宝的提议。");
      } else speechFailure(`听到了“${ui.transcript}”。先听一遍，再说 ${short}。`);
      return;
    }
    if (chapterFourOrder()) {
      if (alternatives.some(text => speechMatches(text, ["Send the signal", "Signal the team"]))) {
        const next = speakChapterFourSignal(game, ui.c4Attempts ? "assisted" : "independent");
        resetChapterFourUi();
        saveGame(next);
        announce("瑄宝的信号已经传达。");
      } else speechFailure(`听到了“${ui.transcript}”。先听一遍，再说 Send the signal。`);
      return;
    }
    const execution = ui.quest === "village" && ui.questStep === "execute";
    const phrase = execution ? QUESTS.village.choices.find(item => item.id === ui.pendingDecision)?.english : null;
    if (alternatives.some(text => speechMatches(text, execution ? [phrase] : QUESTS.camp.accepted))) {
      if (execution) { commitDecision(ui.pendingDecision, ui.attempts ? "assisted" : "independent"); announce("瑄宝的指令传达了，队伍出发。 "); return; }
      ui.questStep = "decision";
      ui.feedback = "";
      savePractice("help", "speak", ui.attempts ? "assisted" : "independent");
      announce("瑄宝的请求传达到了。 ");
    } else {
      ui.attempts += 1;
      ui.feedback = `听到了“${ui.transcript}”。听一遍后再说 ${execution ? phrase : "We need help"}。`;
      render();
    }
  };
  active.onerror = event => {
    if (!finishListening()) return;
    const messages = { "not-allowed": "网页麦克风未获授权。请检查 Safari 麦克风权限，或用下方键盘听写。", "no-speech": "没有听清，再靠近一点说一次。", "network": "语音服务暂时没有连接，请用下方键盘听写。", "service-not-allowed": "当前应用未开放网页语音识别，请用下方键盘听写，或在 Safari 打开游戏。" };
    speechFailure(messages[event.error] || "语音识别暂时没有完成，请用下方键盘听写。", ["not-allowed", "service-not-allowed"].includes(event.error));
  };
  active.onend = () => {
    if (finishListening()) speechFailure("没有听清，再说一次就好。");
  };
  try {
    active.start();
    ui.listening = true;
    if (chapterTwoOrder()) ui.c2Feedback = "";
    else if (chapterThreeOrder()) ui.c3Feedback = "";
    else if (chapterFourOrder()) ui.c4Feedback = "";
    else ui.feedback = "";
    ui.transcript = "";
    if (!started) speechTimeout = setTimeout(() => {
      if (!finishListening()) return;
      active.abort();
      speechFailure("网页麦克风没有启动。请用下方键盘听写，或在 iPad Safari 中打开游戏。", true);
    }, 6000);
    updateMicButton("等待麦克风… 点击停止");
    announce("正在请求麦克风。允许后请读出英语句子。");
  } catch {
    finishListening();
    speechFailure("网页麦克风暂时无法启动，请用下方键盘听写。", true);
  }
}

function setupWritingPad() {
  const canvas = document.getElementById("writingPad");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  context.lineWidth = 7;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#22565c";
  let drawing = false;
  const point = event => {
    const bounds = canvas.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) * canvas.width / bounds.width, y: (event.clientY - bounds.top) * canvas.height / bounds.height };
  };
  canvas.addEventListener("pointerdown", event => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = point(event);
    context.beginPath(); context.moveTo(x, y); context.lineTo(x + 0.1, y + 0.1); context.stroke();
  });
  canvas.addEventListener("pointermove", event => {
    if (!drawing) return;
    const { x, y } = point(event);
    context.lineTo(x, y); context.stroke();
  });
  canvas.addEventListener("pointerup", () => { drawing = false; });
  canvas.addEventListener("pointercancel", () => { drawing = false; });
}

function positionBuildingPopover(point) {
  const id = ui.selectedBuilding || ui.movingId;
  if (!id) return;
  const canvas = root.querySelector(".city-canvas");
  const bounds = canvas.getBoundingClientRect();
  const panel = root.querySelector(".city-panel");
  const visibleRight = panel && getComputedStyle(panel).position === "absolute"
    ? panel.getBoundingClientRect().left - bounds.left - 12 : bounds.width - 12;
  const tile = root.querySelector(`.city-tile[data-id="${id}"]`);
  const tileBounds = tile?.getBoundingClientRect();
  const rawX = (point?.x || tileBounds?.left + tileBounds?.width / 2 || bounds.left + bounds.width / 2) - bounds.left;
  const rawY = (point?.y || tileBounds?.top + tileBounds?.height / 2 || bounds.top + bounds.height / 2) - bounds.top;
  const cardWidth = 260;
  const gap = 36;
  const side = bounds.width >= 600 && visibleRight - rawX >= cardWidth + gap ? "right"
    : bounds.width >= 600 && rawX >= cardWidth + gap ? "left" : null;
  const inset = Math.min(140, visibleRight / 2);
  const below = rawY < 190;
  ui.buildingAnchor = {
    x: Math.round(side === "right" ? rawX + gap : side === "left" ? rawX - cardWidth - gap
      : Math.min(Math.max(rawX, inset), visibleRight - inset)),
    y: Math.round(side ? Math.min(Math.max(rawY - 70, 12), bounds.height - 202)
      : below ? Math.min(Math.max(rawY, 12), bounds.height - 204) : Math.max(rawY, 204)),
    side,
    below,
  };
  const popup = root.querySelector(".building-popover");
  if (popup) {
    popup.style.left = `${ui.buildingAnchor.x}px`;
    popup.style.top = `${ui.buildingAnchor.y}px`;
    popup.classList.toggle("is-side", Boolean(side));
    popup.classList.toggle("is-below", !side && below);
  }
}

function selectBuilding(id, point) {
  ui.selectedBuilding = id;
  ui.selectedType = null;
  ui.movingId = null;
  positionBuildingPopover(point);
  render();
}

function placeAt(slot) {
  const next = ui.movingId ? moveBuilding(game, ui.movingId, slot) : ui.selectedType ? placeBuilding(game, ui.selectedType, slot) : null;
  if (!next) {
    if (ui.selectedType || ui.movingId) announce("这里暂时不能放置，换一处试试。 ");
    return;
  }
  const message = ui.movingId ? "建筑已经搬到新位置。" : `${BUILDINGS[ui.selectedType].englishName} is ready! ${BUILDINGS[ui.selectedType].name}建好了。`;
  ui.movingId = null;
  ui.selectedType = null;
  ui.selectedBuilding = null;
  ui.buildingAnchor = null;
  saveGame(next);
  announce(message);
}

function handleChapterTwoAction(target) {
  const action = target.dataset.action;
  if (action === "start-chapter2") {
    if (game.chapter2) showView("chapter2");
    else { ui.chapterIntro = { chapter: 2, mode: "start" }; render(); }
    return;
  }
  if (action === "c2-word-link") {
    showView("chapter2");
    if (chapterTwoState(game).stage === "done" && !game.chapter2.reviewed[target.dataset.word]) {
      ui.c2ReviewWord = target.dataset.word;
      render();
    }
    return;
  }
  if (action === "c2-translation") { ui.c2Translation = true; ui.c2Attempts = Math.max(1, ui.c2Attempts); render(); return; }
  if (action === "c2-listen") {
    const played = speakEnglish(target.dataset.phrase);
    ui.c2Heard = true;
    if (!played) { ui.c2ClueShown = true; ui.c2Attempts = Math.max(1, ui.c2Attempts); }
    render(); return;
  }
  if (action === "c2-read-clue") { ui.c2Heard = true; ui.c2ClueShown = true; ui.c2Attempts = Math.max(1, ui.c2Attempts); render(); return; }
  if (action === "c2-answer") { answerChapterTwo(Number(target.dataset.id)); return; }
  if (action === "c2-guided") { answerChapterTwo(-1, false, true); return; }
  if (action === "c2-review-answer") { answerChapterTwo(Number(target.dataset.id), true); return; }
  if (action === "c2-review-guided") { answerChapterTwo(-1, true, true); return; }
  if (action === "c2-review") {
    if (chapterTwoState(game).stage !== "done" || game.chapter2.reviewed[target.dataset.word]) return;
    resetChapterTwoUi(); ui.c2ReviewWord = target.dataset.word; render(); return;
  }
  if (action === "c2-review-close") { resetChapterTwoUi(); render(); return; }
  if (action === "c2-order-audio") { speakEnglish("Send the big boat first."); ui.c2Heard = true; render(); return; }
  if (action === "c2-order-guided") {
    if (!ui.c2Heard && !ui.c2Attempts) return;
    const next = completeChapterTwoOrder(game, "guided");
    if (next) { resetChapterTwoUi(); saveGame(next); announce("瑄宝跟读了指令，船队出发。下次可以再独立试。 "); }
    return;
  }
  if (action === "c2-record-guided") {
    if (ui.c2Attempts < 2) return;
    const next = completeChapterTwoRecord(game, "guided");
    if (next) { resetChapterTwoUi(); saveGame(next); }
    return;
  }
  const transitions = {
    "c2-prepare": prepareChapterTwo, "c2-village": chooseChapterTwoVillage,
    "c2-boat": inspectChapterTwoBoat, "c2-priority": chooseChapterTwoPriority,
    "c2-method": chooseChapterTwoMethod, "c2-aftercare": finishChapterTwo,
  };
  const transition = transitions[action];
  if (transition) {
    const next = transition(game, target.dataset.id);
    if (!next) { announce("先完成当前线索，或换一种可行的办法。"); return; }
    resetChapterTwoUi();
    saveGame(next);
    if (action === "c2-boat") announce(target.dataset.id === "big" ? "大船载着居民。" : "小船载着粮食。");
    else announce("瑄宝的决定已记录，江路继续向前。 ");
  }
}

function handleChapterThreeAction(target) {
  const action = target.dataset.action;
  if (action === "start-chapter3") {
    if (game.chapter3) showView("chapter3");
    else { ui.chapterIntro = { chapter: 3, mode: "start" }; render(); }
    return;
  }
  if (action === "c3-site" || action === "c3-person") {
    ui.c3Focus = target.dataset.id;
    resetChapterThreeUi(); render(); return;
  }
  if (action === "c3-translation") { ui.c3Translation = true; ui.c3Attempts = Math.max(1, ui.c3Attempts); render(); return; }
  if (action === "c3-listen") {
    const played = speakEnglish(target.dataset.phrase);
    ui.c3Heard = true;
    if (!played) { ui.c3ClueShown = true; ui.c3Attempts = Math.max(1, ui.c3Attempts); }
    render(); return;
  }
  if (action === "c3-read-clue") { ui.c3Heard = true; ui.c3ClueShown = true; ui.c3Attempts = Math.max(1, ui.c3Attempts); render(); return; }
  if (action === "c3-station-answer" || action === "c3-station-guided") {
    const station = CHAPTER_THREE_STATIONS[ui.c3Focus];
    if (!station) return;
    if (action === "c3-station-answer" && Number(target.dataset.id) !== station.correct) {
      ui.c3Attempts += 1; ui.c3Feedback = "再看或再听一次地点消息。"; render(); return;
    }
    const next = visitChapterThreeStation(game, ui.c3Focus, chapterThreePracticeOutcome(action === "c3-station-guided"));
    if (next) { ui.c3Focus = null; resetChapterThreeUi(); saveGame(next); announce(`瑄宝找到了${station.marker}。`); }
    return;
  }
  if (action === "c3-ask") {
    const next = askChapterThreePerson(game, ui.c3Focus, target.dataset.id, chapterThreePracticeOutcome());
    if (next) { ui.c3LastQuestion = { person: ui.c3Focus, topic: target.dataset.id }; resetChapterThreeUi(); saveGame(next); }
    return;
  }
  if (action === "c3-concern") {
    const next = assignChapterThreeConcern(game, ui.c3Focus, target.dataset.id, chapterThreePracticeOutcome());
    if (!next) { ui.c3Attempts += 1; ui.c3Feedback = "再听听这位人物说的两件事，找出最关心的一件。"; render(); return; }
    ui.c3Focus = null; ui.c3LastQuestion = null; resetChapterThreeUi(); saveGame(next); return;
  }
  if (action === "c3-pledge") {
    const next = setChapterThreePledge(game, target.dataset.slot, target.dataset.id);
    if (next) { saveGame(next); announce("承诺卡已放上盟约桌，签约前还可以更换。"); }
    return;
  }
  if (action === "c3-advance-draft") {
    const next = advanceChapterThreeDraft(game);
    if (next) { resetChapterThreeUi(); saveGame(next); }
    return;
  }
  if (action === "c3-draft-answer" || action === "c3-draft-guided") {
    if (action === "c3-draft-answer" && target.dataset.id !== "0") {
      ui.c3Attempts += 1; ui.c3Feedback = "看看 Choose 后面是什么。"; render(); return;
    }
    const next = answerChapterThreeDraft(game, 0, chapterThreePracticeOutcome(action === "c3-draft-guided"));
    if (next) { resetChapterThreeUi(); saveGame(next); }
    return;
  }
  if (action === "c3-trial-answer" || action === "c3-trial-guided") {
    const trial = CHAPTER_THREE_TRIALS[game.chapter3?.trialIndex];
    if (!trial) return;
    if (action === "c3-trial-answer" && Number(target.dataset.id) !== trial.correct) {
      ui.c3Attempts += 1; ui.c3Feedback = "再听一次信使的消息，看看哪条路能用。"; render(); return;
    }
    const next = answerChapterThreeTrial(game, trial.correct, chapterThreePracticeOutcome(action === "c3-trial-guided"));
    if (next) { resetChapterThreeUi(); saveGame(next); }
    return;
  }
  if (action === "c3-trial-action") {
    const next = chooseChapterThreeTrialAction(game, target.dataset.id);
    if (next) { resetChapterThreeUi(); saveGame(next); }
    return;
  }
  if (action === "c3-speech-audio") {
    speakEnglish(CHAPTER_THREE_PEOPLE[ui.c3Focus]?.speech || "We can work together.");
    ui.c3Heard = true; render(); return;
  }
  if (action === "c3-speech-guided") {
    if (!ui.c3Heard && !ui.c3Attempts) return;
    const next = persuadeChapterThreePerson(game, ui.c3Focus, "guided");
    if (next) { ui.c3Focus = null; resetChapterThreeUi(); saveGame(next); announce("这位人物听到了瑄宝的提议。"); }
    return;
  }
  if (action === "c3-write-guided") {
    if (ui.c3Attempts < 2) return;
    const word = nextChapterThreeWriting(game)?.word;
    const next = writeChapterThreeWord(game, word, "guided");
    if (next) { resetChapterThreeUi(); saveGame(next); }
    return;
  }
  if (action === "c3-guest-choice") {
    if (target.dataset.id === "sunquan") {
      ui.c3Attempts += 1; ui.c3Feedback = "孙权仍是江东之主。可以邀请赵云临时同行。"; render(); return;
    }
    const next = inviteChapterThreeGuest(game, target.dataset.id === "zhaoyun", chapterThreePracticeOutcome());
    if (next) { resetChapterThreeUi(); saveGame(next); }
    return;
  }
  if (action === "c3-seal") {
    const next = sealChapterThree(game, target.dataset.id);
    if (!next) { announce("物资不足，请更换承诺卡或发表独立守护声明。"); return; }
    saveGame(next); announce("盟约结果已写入天下纪事。 "); return;
  }
  if (action === "c3-finish") {
    const next = finishChapterThree(game, target.dataset.id);
    if (next) saveGame(next, careMessage(next.chapter3));
    return;
  }
  if (action === "c3-review") {
    const next = reviewChapterThreeWord(game, target.dataset.id, "independent");
    if (next) { speakEnglish(target.dataset.id); saveGame(next); }
  }
}

function handleChapterFourAction(target) {
  const action = target.dataset.action;
  if (action === "start-chapter4") {
    if (game.chapter4) showView("chapter4");
    else { ui.chapterIntro = { chapter: 4, mode: "start" }; render(); }
    return;
  }
  if (action === "c4-report") {
    ui.c4Focus = target.dataset.id;
    ui.c4Feedback = ""; ui.c4Translation = ""; ui.c4Heard = false;
    render(); return;
  }
  if (action === "c4-audio") {
    const played = speakEnglish(target.dataset.phrase);
    ui.c4Heard = true;
    if (!played) { ui.c4Attempts += 1; ui.c4Feedback = "朗读暂不可用，可以查看文字和中文提示继续。"; }
    render(); return;
  }
  if (action === "c4-translation") { ui.c4Translation = target.dataset.text || ""; ui.c4Attempts += 1; render(); return; }
  const outcome = chapterFourPracticeOutcome();
  let next = null;
  if (action === "c4-confirm-report") {
    if (CHAPTER_FOUR_REPORTS[ui.c4Focus]?.mode === "listen" && !ui.c4Heard) return;
    next = inspectChapterFourReport(game, ui.c4Focus, outcome);
  }
  else if (action === "c4-propose") next = proposeChapterFourPlan(game);
  else if (action === "c4-prepare") next = prepareChapterFourShips(game);
  else if (action === "c4-route") next = setChapterFourRoute(game, target.dataset.id, outcome);
  else if (action === "c4-ice") next = useChapterFourIce(game);
  else if (action === "c4-turn") next = turnChapterFourShips(game, outcome);
  else if (action === "c4-hold") next = holdChapterFourShips(game, outcome);
  else if (action === "c4-advance") next = advanceChapterFourShips(game, outcome);
  else if (action === "c4-return") next = returnChapterFourShips(game, target.dataset.id, outcome);
  else if (action === "c4-fire-order") next = chooseChapterFourFireOrder(game, target.dataset.id, outcome);
  else if (action === "c4-fire-support") next = supportChapterFourFire(game, target.dataset.id, outcome);
  else if (action === "c4-fire-finish") next = finishChapterFourFire(game, target.dataset.id, outcome);
  else if (action === "c4-speech-guided") next = speakChapterFourSignal(game, "guided");
  else if (action === "c4-write-guided") {
    if (ui.c4Attempts < 2) return;
    next = writeChapterFourWord(game, game.chapter4.writing.arrow ? "fire" : "arrow", "guided");
  }
  else if (action === "c4-aftercare") next = finishChapterFour(game, target.dataset.id);
  else if (action === "c4-review") {
    next = reviewChapterFourWord(game, target.dataset.id, "independent");
    if (next) speakEnglish(CHAPTER_FOUR_REVIEW_PHRASES[target.dataset.id]);
  }
  if (next) {
    resetChapterFourUi();
    saveGame(next, action === "c4-aftercare" ? careMessage(next.chapter4) : "");
  }
}

root.addEventListener("click", event => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "start-chapter5") {
    if (game.chapter5) showView("chapter5");
    else { ui.chapterIntro = { chapter: 5, mode: "start" }; render(); }
    return;
  }
  if (action.startsWith("c5-")) {
    const id = target.dataset.id;
    if (action === "c5-view") { unmountWorldScene?.focusView?.(Number(id)); return; }
    if (action === "c5-exchange") {
      showExchange(game, (offer, amount) => {
        const next = exchangeFive(game, offer, amount);
        if (!next) return announce("请重新核对库存和数量。");
        if (ui.view === "chapter5" && /^magic-(stock|decor)/.test(offer)) fiveCamera = "shop";
        saveGame(next);
        announce(next.chapter5.note);
      });
      return;
    }
    if (action === "c5-request") {
      ui.dockHeard = speakEnglish(`We need ${requestedShip(game.chapter5).word}.`);
      return;
    }
    if (action === "c5-audio" && game.chapter5.order?.step > 0) { speakEnglish(id); return; }
    if (action === "c5-hearPack") {
      if (speakEnglish(id) && !game.chapter5.prep) saveGame(actFive(game, "hearPack"));
      return;
    }
    const input = action === "c5-dock" && ui.dockHeard ? "heard" : root.querySelector("#c5-input")?.value ?? id;
    const next = actFive(game, action === "c5-audio" ? "hear" : action.slice(3), id, input);
    if (next) {
      if (["c5-select", "c5-build", "c5-decor"].includes(action)) fiveCamera = "shop";
      if (action === "c5-dock") { fiveCamera = "boat"; ui.dockHeard = false; }
      if (action === "c5-fair") fiveCamera = 0;
      if (action === "c5-fix") fiveCamera = 0;
      if (action === "c5-meet") fiveCamera = partners[Number(id)][2];
      if (["c5-inspect","c5-routes","c5-sail"].includes(action) || next.chapter5.stage === "prepared") fiveCamera = "boat";
      if (action === "c5-unload") fiveCamera = "shop";
      if (action === "c5-settle") fiveCamera = id === "jobs" ? "boat" : "grain";
      if (action === "c5-fund" || action === "c5-report") fiveCamera = 0;
      if (action === "c5-visit") { speakEnglish(["boat","bridge","food"][id]); fiveCamera = ["boat",3,"grain"][id]; }
      if (["c5-pact", "c5-name"].includes(action)) fiveCamera = "festival";
      saveGame(next);
      if (action === "c5-audio") speakEnglish(id);
    } else if (action === "c5-name") announce("请写一个 1 到 16 字的城名，不含尖括号。");
    return;
  }
  if (action === "start-chapter2" || action.startsWith("c2-")) { handleChapterTwoAction(target); return; }
  if (action === "start-chapter3" || action.startsWith("c3-")) { handleChapterThreeAction(target); return; }
  if (action === "start-chapter4" || action.startsWith("c4-")) { handleChapterFourAction(target); return; }
  if (action === "chapter-replay") {
    const chapter = Number(target.dataset.chapter);
    if (practice || !chapterUnlocked(game, chapter)) return;
    ui.chapterIntro = { chapter, mode: target.dataset.mode };
    render(); return;
  }
  if (action === "chapter-rules-close") { ui.chapterIntro = null; render(); return; }
  if (action === "chapter-rules-confirm") { confirmChapterIntro(); return; }
  if (action === "practice-exit") {
    const merged = mergePracticeLearning(mainGame, game, practice.start);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      localStorage.removeItem(CHAPTER_PRACTICE_KEY);
    } catch { announce("练习记录暂时无法保存，请稍后再试。"); return; }
    mainGame = merged;
    practice = null; game = mainGame; ui.view = "city"; render(); return;
  }
  if (action === "view") showView(target.dataset.view);
  else if (action === "accept-seal") { const next = structuredClone(game); next.chapterSeen = true; saveGame(next); }
  else if (action === "dispatch-work") {
    if (ui.view !== "city") return;
    const job = CITY_WORK[target.dataset.task];
    const before = householdCount(game);
    const next = dispatchResidents(game, target.dataset.task, gameDay());
    if (!next || !job) { announce("今天的派遣次数已用完，或居民人数还不够。"); return; }
    const panelScroll = root.querySelector(".city-panel")?.scrollTop || 0;
    const pageScroll = window.scrollY;
    saveGame(next);
    root.querySelector(".city-panel")?.scrollTo(0, panelScroll);
    if (pageScroll) window.scrollTo(0, pageScroll);
    announce(`居民完成${job.name}，获得${job.amount} ${job.resource === "food" ? "粮食" : job.resource === "material" ? "建材" : "魔力"}。${householdCount(next) > before ? "城里又搬来一户新居民！" : ""}`);
  }
  else if (action === "rename") { ui.renameOpen = true; render(); document.getElementById("cityNameInput")?.focus(); }
  else if (action === "cancel-rename") { ui.renameOpen = false; render(); }
  else if (action === "palette") { ui.palette = target.dataset.palette; ui.selectedType = null; ui.selectedBuilding = null; ui.buildingAnchor = null; ui.movingId = null; render(); }
  else if (action === "select-palette-item") { ui.selectedType = target.dataset.type; ui.selectedBuilding = null; ui.buildingAnchor = null; ui.movingId = null; render(); }
  else if (action === "cancel-placement") { ui.selectedType = null; ui.movingId = null; ui.buildingAnchor = null; render(); }
  else if (action === "select-building") selectBuilding(Number(target.dataset.id), { x: event.clientX, y: event.clientY });
  else if (action === "close-building") { ui.selectedBuilding = null; ui.movingId = null; ui.buildingAnchor = null; render(); }
  else if (action === "move-building") { ui.movingId = Number(target.dataset.id); ui.selectedBuilding = null; render(); announce("选一处空地，把建筑搬过去。 "); }
  else if (action === "place-slot") placeAt(Number(target.dataset.slot));
  else if (action === "repair-city") { const next = repairCity(game); if (next) { saveGame(next); announce("城门和街道修好了。 "); } }
  else if (action === "open-quest") startQuest(target.dataset.id);
  else if (action === "close-quest") { ui.quest = null; ui.feedback = ""; ui.translationOpen = false; render(); }
  else if (action === "answer") acceptAnswer(target.dataset.id);
  else if (action === "review-answer") answerReview(target.dataset.id);
  else if (action === "review-guided") { ui.reviewDone = true; ui.feedback = "这次跟着线索完成了，下次再试着自己用。"; savePractice(REVIEWS[ui.quest].word, REVIEWS[ui.quest].mode, "guided"); }
  else if (action === "execute-guided") guidedExecution();
  else if (action === "back-to-decision") { cancelSpeech(); ui.questStep = "decision"; ui.pendingDecision = null; ui.feedback = ""; render(); }
  else if (action === "battle-answer") answerBattleIntel(Number(target.dataset.id));
  else if (action === "battle-guided") finishBattleIntel("guided");
  else if (action === "story-audio") speakEnglish(target.dataset.phrase);
  else if (action === "copy-game-link") {
    if (!navigator.clipboard?.writeText) { announce("请复制当前网页地址，在 iPad Safari 地址栏打开。"); return; }
    navigator.clipboard.writeText(location.href).then(() => announce("网址已复制。请打开 iPad Safari，在地址栏粘贴。"),
      () => announce("复制失败，请手动复制当前网页地址到 Safari。"));
  }
  else if (action === "show-translation") {
    ui.translationOpen = true;
    if (ui.view === "battle" && canStartBattle(game) && ui.battleIntelStage !== game.battle.stage) ui.battleAttempts = Math.max(1, ui.battleAttempts);
    if (ui.view === "explore" && ui.quest && ["language", "review"].includes(ui.questStep)) ui.attempts = Math.max(1, ui.attempts);
    render();
  }
  else if (action === "speak-audio") {
    const played = speakEnglish(target.dataset.phrase);
    if (ui.view === "battle" && game.battle.stage === 1 && ui.battleIntelStage !== 1 ||
      ui.view === "explore" && ui.quest === "ferry" && ui.questStep === "language" ||
      ui.view === "explore" && ui.questStep === "review" && REVIEWS[ui.quest].mode === "listen" ||
      ui.view === "explore" && ui.quest === "village" && ui.questStep === "execute") {
      ui.heard = true;
      if (!played) revealListening();
      else render();
    }
  }
  else if (action === "reveal-listening") revealListening();
  else if (action === "start-speaking") startSpeechRecognition();
  else if (action === "guided-continue") { ui.questStep = "decision"; ui.feedback = ""; savePractice(QUESTS[ui.quest].focusWord, LOCATIONS.find(item => item.id === ui.quest).skill, "guided"); announce("跟着线索继续，之后还有机会再练。 "); }
  else if (action === "quest-decision") finishDecision(target.dataset.id);
  else if (action === "battle-choice") { const next = chooseBattle(game, target.dataset.id); if (next) { ui.battleAttempts = 0; ui.heard = false; ui.clueShown = false; ui.translationOpen = false; saveGame(next); announce(next.battle.finished ? "预案已定，江边居民仍在等待第二章救援。" : "决定已做出，局势继续变化。 "); } }
  else if (action === "history-choice") { const next = chooseHistoricalPath(game, target.dataset.id); if (next) { saveGame(next); announce("瑄宝的决定已经写入天下纪事。"); } }
  else if (action === "clear-pad") { const canvas = document.getElementById("writingPad"); canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height); }
});

root.addEventListener("dragstart", event => {
  const card = event.target.closest(".c3-pledge[data-slot]");
  if (!card || !event.dataTransfer) return;
  event.dataTransfer.setData("text/plain", `${card.dataset.slot}:${card.dataset.id}`);
  event.dataTransfer.effectAllowed = "move";
});

root.addEventListener("pointerdown", event => {
  const card = event.target.closest(".c3-pledge[data-slot]");
  if (!card || event.pointerType === "touch" && !event.target.closest(".c3-drag-handle")) return;
  chapterThreeDrag = { slot: card.dataset.slot, id: card.dataset.id, x: event.clientX, y: event.clientY, moved: false };
});

root.addEventListener("pointermove", event => {
  if (!chapterThreeDrag) return;
  if (Math.hypot(event.clientX - chapterThreeDrag.x, event.clientY - chapterThreeDrag.y) > 12) chapterThreeDrag.moved = true;
  if (chapterThreeDrag.moved && event.pointerType === "touch") event.preventDefault();
  root.querySelectorAll(".c3-slot-current.is-over").forEach(item => item.classList.remove("is-over"));
  const drop = document.elementFromPoint(event.clientX, event.clientY)?.closest(".c3-slot-current");
  if (chapterThreeDrag.moved && drop?.closest(".c3-slot")?.dataset.dropSlot === chapterThreeDrag.slot) drop.classList.add("is-over");
});

root.addEventListener("pointerup", event => {
  if (!chapterThreeDrag) return;
  const dragged = chapterThreeDrag;
  chapterThreeDrag = null;
  root.querySelectorAll(".c3-slot-current.is-over").forEach(item => item.classList.remove("is-over"));
  if (!dragged.moved) return;
  const drop = document.elementFromPoint(event.clientX, event.clientY)?.closest(".c3-slot-current");
  if (drop?.closest(".c3-slot")?.dataset.dropSlot !== dragged.slot) return;
  const next = setChapterThreePledge(game, dragged.slot, dragged.id);
  if (next) saveGame(next);
});

root.addEventListener("pointercancel", () => { chapterThreeDrag = null; });

root.addEventListener("dragover", event => {
  if (event.target.closest(".c3-slot[data-drop-slot]")) event.preventDefault();
});

root.addEventListener("drop", event => {
  const slot = event.target.closest(".c3-slot[data-drop-slot]");
  if (!slot || !event.dataTransfer) return;
  event.preventDefault();
  chapterThreeDrag = null;
  const [sourceSlot, id] = event.dataTransfer.getData("text/plain").split(":");
  if (sourceSlot !== slot.dataset.dropSlot) return;
  const next = setChapterThreePledge(game, sourceSlot, id);
  if (next) saveGame(next);
});

root.addEventListener("submit", event => {
  if (event.target.id === "speechFallbackForm") {
    event.preventDefault();
    submitSpeechFallback(event.target.querySelector('input[name="phrase"]').value);
    return;
  }
  if (event.target.id === "renameForm") {
    event.preventDefault();
    const name = event.target.cityName.value.trim().slice(0, 24);
    if (!name) return;
    const next = structuredClone(game);
    next.cityName = name;
    ui.renameOpen = false;
    saveGame(next);
    announce(`Your city is now ${name}. 小城改名成功。`);
  }
  if (event.target.id === "wordForm") {
    event.preventDefault();
    const word = event.target.word.value.trim().toLowerCase();
    if (word === "wood") { ui.questStep = "decision"; ui.feedback = ""; savePractice("wood", "write", ui.attempts ? "assisted" : "independent"); announce("物资单写好了，接下来决定带什么回城。 "); }
    else { ui.attempts += 1; ui.feedback = ui.attempts === 1 ? "再想一想木材的英文。" : QUESTS.grove.hint; render(); }
  }
  if (event.target.id === "reviewWordForm") {
    event.preventDefault();
    answerReview(event.target.word.value.trim().toLowerCase());
  }
  if (event.target.id === "executeWordForm") {
    event.preventDefault();
    if (event.target.word.value.trim().toLowerCase() === "boat") { commitDecision(ui.pendingDecision, ui.attempts ? "assisted" : "independent"); announce("物资单写好了，渡口计划开始执行。 "); }
    else { ui.attempts += 1; ui.feedback = ui.attempts < 2 ? "想想刚才赵云提到的船。" : "船的英文是 boat。可以照着写一次。"; render(); }
  }
  if (event.target.id === "chapterTwoWordForm") {
    event.preventDefault();
    if (event.target.word.value.trim().toLowerCase() === "safe") {
      const next = completeChapterTwoRecord(game, ui.c2Attempts || ui.c2Translation ? "assisted" : "independent");
      if (next) { resetChapterTwoUi(); saveGame(next); announce("安全通路已写进瑄宝的记录。 "); }
    } else {
      ui.c2Attempts += 1;
      ui.c2Feedback = ui.c2Attempts < 2 ? "再想想“安全的”怎么写。" : "safe 有四个字母，可以照着线索再写一次。";
      render();
    }
  }
  if (event.target.id === "chapterThreeWordForm") {
    event.preventDefault();
    const task = nextChapterThreeWriting(game);
    if (!task) return;
    if (event.target.word.value.trim().toLowerCase() === task.word) {
      const next = writeChapterThreeWord(game, task.word, chapterThreePracticeOutcome());
      if (next) { resetChapterThreeUi(); saveGame(next); announce("这一条约定已写好。"); }
    } else {
      ui.c3Attempts += 1;
      ui.c3Feedback = ui.c3Attempts < 2 ? "再听一次完整句子，找出空缺的词。" : `可以看中文提示，或照着 ${task.word} 再写一次。`;
      render();
    }
  }
  if (event.target.id === "chapterFourWordForm") {
    event.preventDefault();
    const word = game.chapter4?.writing.arrow ? "fire" : "arrow";
    const value = event.target.elements.word.value.trim().toLowerCase();
    if (value === word) {
      const next = writeChapterFourWord(game, word, chapterFourPracticeOutcome());
      if (next) { resetChapterFourUi(); saveGame(next); announce("瑄宝把这次行动写进航行记录。"); }
    } else {
      ui.c4Attempts += 1;
      ui.c4Feedback = ui.c4Attempts < 2 ? "再听一次句子，找找要写的词。" : `可以看中文提示，再试着写 ${word}。`;
      render();
    }
  }
});

render();
if (restoredHouseholds) announce(`已补发照顾居民奖励，主线居民 +${restoredHouseholds} 户，共 ${householdCount(mainGame)} 户。`);
let renderedGameDay = gameDay();
setInterval(() => {
  const today = gameDay();
  if (today === renderedGameDay) return;
  renderedGameDay = today;
  if (ui.view === "city" || ui.view === "chapter5" && trading(game.chapter5) && !game.chapter5.order && !root.querySelector(".c5-exchange")) render();
}, 60000);
