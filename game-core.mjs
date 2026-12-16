export const STORAGE_KEY = "xuanbao-ice-sanguo-v1";

export const BUILDINGS = {
  hall: { name: "冰纹议事厅", englishName: "Ice Hall", kind: "landmark", cost: 0, limit: 1, description: "瑄宝的小城，从这里开始。" },
  home: { name: "民居", englishName: "Home", kind: "landmark", cost: 0, limit: 1, description: "城里有人安居，街巷才会热闹。" },
  farm: { name: "农田", englishName: "Farm", kind: "landmark", cost: 0, limit: 1, description: "供应城中的日常粮食。" },
  gate: { name: "城门", englishName: "City Gate", kind: "landmark", cost: 0, limit: 1, description: "守护小城与出行的道路。" },
  granary: { name: "粮仓", englishName: "Granary", kind: "building", cost: 2, limit: 1, description: "储存补给；探索归来获得更多粮食。" },
  clinic: { name: "医馆", englishName: "Clinic", kind: "building", cost: 2, limit: 1, description: "照顾战事中需要帮助的居民。" },
  market: { name: "集市", englishName: "Market", kind: "building", cost: 2, limit: 1, description: "让商人停留，也为小城带来建材。" },
  tower: { name: "哨塔", englishName: "Tower", kind: "building", cost: 3, limit: 1, description: "提前发现危险，增强城防。" },
  dock: { name: "渡口", englishName: "Dock", kind: "building", cost: 2, limit: 1, terrain: "bank", description: "连接水路，便于探查和护送。" },
  garden: { name: "冰晶庭院", englishName: "Ice Garden", kind: "decor", cost: 0, limit: 3, description: "在汉风庭院里点亮瑄宝的冰雪魔法。" },
  lamp: { name: "冰灯", englishName: "Ice Lamp", kind: "decor", cost: 0, limit: 4, description: "让街巷在夜里也有柔和的光。" },
  flag: { name: "雪纹王旗", englishName: "Snow Flag", kind: "decor", cost: 0, limit: 2, description: "这是瑄宝亲手建起的王国。" },
};

export const LOCATIONS = [
  { id: "village", name: "邻村", englishName: "Village", subtitle: "居民来信", englishSubtitle: "A Letter from the Village", skill: "read", icon: "village", detail: "村民需要帮助。读懂来信，再决定如何支援。" },
  { id: "ferry", name: "江边渡口", englishName: "Ferry", subtitle: "水路消息", englishSubtitle: "News from the River", skill: "listen", icon: "ferry", detail: "听侦察员说出线索，寻找安全通路。" },
  { id: "camp", name: "盟友营地", englishName: "Camp", subtitle: "求援交谈", englishSubtitle: "Ask for Help", skill: "speak", icon: "camp", detail: "刘备阵营有自己的打算。瑄宝要亲自说出请求。" },
  { id: "grove", name: "山路林地", englishName: "Forest Road", subtitle: "物资记录", englishSubtitle: "The Supply List", skill: "write", icon: "grove", detail: "记录带回城中的物资，也留意山路上的居民。" },
];

export const SKILL_NAMES = {
  read: "阅读",
  listen: "听力",
  speak: "口语",
  write: "写单词",
};

export const BATTLE_OPTIONS = [
  [
    { id: "evacuate", title: "先规划居民路线", detail: "确定江边居民进城的安全路线。" },
    { id: "fortify", title: "先规划加固通路", detail: "安排人手和木石，为后续护送做准备。" },
  ],
  [
    { id: "shield", title: "试演冰幕路线", detail: "消耗 1 点魔力，试出安全的护送路线。", magic: 1 },
    { id: "freeze", title: "试演冰封路段", detail: "消耗 1 点魔力，试出可避开的危险路段。", magic: 1 },
    { id: "reserve", title: "保留魔力", detail: "先记下方案，实际救援时再决定。" },
  ],
  [
    { id: "hold", title: "准备守护渡口", detail: "把城防和补给写进护送预案。" },
    { id: "negotiate", title: "商议盟友支援", detail: "先前建立的信任会影响对方的回应。" },
    { id: "retreat", title: "准备备用归城路", detail: "江路不稳时，先有安全的回城方案。" },
  ],
];

export const HISTORY_PATHS = [
  { id: "coalition", title: "支援孙刘联军", detail: "把渡口消息送给诸葛亮，并提供一份粮食。刘备阵营会更信任瑄宝。", portrait: "liubei" },
  { id: "parley", title: "与曹操谈判", detail: "派使者带着安全通路的计划去见曹操。彼此仍是不同势力，但对话有了可能。", portrait: "cao" },
  { id: "independent", title: "先守护自己的城", detail: "接纳受战事影响的居民，保持独立，等待更合适的结盟时机。", portrait: "xuanbao" },
];

export const LAND_SLOTS = Array.from({ length: 24 }, (_, slot) => slot).filter(slot => slot % 6 !== 5);
export const BANK_SLOTS = [4, 10, 16, 22];
export const DAILY_WORK_LIMIT = 3;
export const CITY_WORK = {
  farm: { name: "种地收粮", englishName: "Gather food", phrase: "The people gather food.", people: 1, resource: "food", amount: 2 },
  wood: { name: "收集木石", englishName: "Collect wood", phrase: "The people collect wood.", people: 1, resource: "material", amount: 2 },
  treasure: { name: "挖掘冰晶宝藏", englishName: "Dig for crystals", phrase: "The people find an ice crystal.", people: 2, resource: "magic", amount: 1 },
};

export function householdCount(state) {
  return Math.max(1, (Number.isFinite(state.city?.people) ? state.city.people : 1) + 3);
}

export function changeHouseholds(state, amount) {
  const before = householdCount(state);
  state.city.people = Math.max(-2, (Number.isFinite(state.city.people) ? state.city.people : 1) + amount);
  return householdCount(state) - before;
}

// Each completed care choice belongs to its own chapter, including in older saves.
export function rewardResidentCare(state, number) {
  const chapter = number === 3 ? state.chapter3 : state.chapter4;
  const choice = number === 3 ? chapter?.priority : chapter?.aftercare;
  if (chapter?.stage !== "done" || choice !== "people" || chapter.careReward) return false;
  const returned = state.city.displaced > 0;
  if (returned) state.city.displaced -= 1;
  changeHouseholds(state, 1);
  chapter.careReward = { returned, total: householdCount(state) };
  state.history.push(`第${number === 3 ? "三" : "四"}章照顾居民，${returned ? "一户居民回到主城" : "一户新居民搬进主城"}。主城居民 +1 户，共 ${chapter.careReward.total} 户。`);
  return true;
}

export function restoreCareRewards(state) {
  return [3, 4].filter(number => rewardResidentCare(state, number)).length;
}

export function dailyWorkStatus(state, day) {
  const work = state.dailyWork;
  const sameDay = work?.day === day;
  const used = sameDay && Number.isInteger(work.used) ? Math.min(DAILY_WORK_LIMIT, Math.max(0, work.used)) : 0;
  return { used, remaining: DAILY_WORK_LIMIT - used, lastTask: work?.lastTask || null, lastDay: work?.day || null };
}

export function dispatchResidents(state, task, day) {
  const job = CITY_WORK[task];
  if (!job || !/^\d{4}-\d{2}-\d{2}$/.test(day) || householdCount(state) < job.people) return null;
  const status = dailyWorkStatus(state, day);
  if (status.remaining < 1 || status.lastDay && day < status.lastDay) return null;
  const next = structuredClone(state);
  next.dailyWork = { day, used: status.used + 1, lastTask: task };
  next.resources[job.resource] += job.amount;
  next.history.push(`瑄宝派居民${job.name}，获得${job.resource === "food" ? "粮食" : job.resource === "material" ? "建材" : "冰雪魔力"} ${job.amount}。`);
  if (next.dailyWork.used === DAILY_WORK_LIMIT && !next.city.damage && next.resources.food > 0) {
    changeHouseholds(next, 1);
    if (next.city.displaced > 0) {
      next.city.displaced -= 1;
      next.history.push("城里有了稳定的劳作与生活，一户暂住别处的居民回来了。");
    } else next.history.push("城里有了稳定的劳作与生活，一户新居民搬进了瑄宝的王国。");
  }
  return next;
}

export function newGame() {
  return {
    version: 1,
    cityName: "瑄宝的王国",
    nextId: 5,
    resources: { food: 5, material: 5, magic: 2 },
    city: { people: 1, defense: 1, route: 0, trust: 0, damage: 0 },
    dailyWork: { day: null, used: 0, lastTask: null },
    buildings: [
      { id: 1, type: "hall", slot: 7 },
      { id: 2, type: "home", slot: 14 },
      { id: 3, type: "farm", slot: 18 },
      { id: 4, type: "gate", slot: 21 },
    ],
    quests: {},
    choices: {},
    battle: { stage: 0, choices: [], finished: false, outcome: null, peopleSafe: false },
    historyPath: null,
    chapterSeen: false,
    learning: { words: {} },
    history: ["瑄宝来到赤壁之战前夕，成为一座独立小城的城主。"],
  };
}

export function isValidState(value) {
  return Boolean(value && value.version === 1 && value.resources && value.city &&
    Array.isArray(value.buildings) && value.quests && value.choices && value.battle);
}

export function canPlace(state, type, slot, movingId = null) {
  const item = BUILDINGS[type];
  if (!item || !LAND_SLOTS.includes(slot)) return false;
  if (item.terrain === "bank" && !BANK_SLOTS.includes(slot)) return false;
  if (state.buildings.some(building => building.slot === slot && building.id !== movingId)) return false;
  if (movingId === null && state.buildings.filter(building => building.type === type).length >= item.limit) return false;
  if (movingId === null && state.resources.material < item.cost) return false;
  return true;
}

export function placeBuilding(state, type, slot) {
  if (!canPlace(state, type, slot)) return null;
  const next = structuredClone(state);
  next.resources.material -= BUILDINGS[type].cost;
  next.buildings.push({ id: next.nextId++, type, slot });
  if (type === "tower") next.city.defense += 1;
  if (type === "clinic") next.city.people += 1;
  if (type === "dock") next.city.route += 1;
  next.history.push(`瑄宝在城中建起了${BUILDINGS[type].name}。`);
  return next;
}

export function moveBuilding(state, id, slot) {
  const building = state.buildings.find(item => item.id === id);
  if (!building || !canPlace(state, building.type, slot, id)) return null;
  const next = structuredClone(state);
  next.buildings.find(item => item.id === id).slot = slot;
  return next;
}

export function finishQuest(state, questId, decisionId) {
  if (state.quests[questId]) return null;
  const next = structuredClone(state);
  const effects = {
    village: {
      food: { food: -2, route: 1, text: "瑄宝在江边设好粮食补给点，居民继续等待船桥救援。" },
      road: { material: -1, route: 2, text: "瑄宝先修通城边道路，为第二章护送居民作准备。" },
    },
    ferry: {
      repair: { material: -2, route: 2, text: "渡口修好，粮船有了稳定的通路。" },
      ice: { magic: -1, route: 1, text: "瑄宝试出一条可用的冰雪通路，记下渡口路线。" },
    },
    camp: {
      ally: { food: -1, trust: 2, text: "瑄宝带着补给与刘备阵营达成暂时合作。" },
      independent: { defense: 1, text: "瑄宝听取建议，决定先由自己的小城做好准备。" },
    },
    grove: {
      gather: { material: 3, text: "探索队带回了可用于修建的木石。" },
      escort: { material: 1, route: 1, text: "同行居民带路找到安全林道，也带回一些建材。" },
    },
  };
  const effect = effects[questId]?.[decisionId];
  if (!effect) return null;
  for (const key of ["food", "material", "magic"]) {
    if ((effect[key] ?? 0) + next.resources[key] < 0) return null;
  }
  for (const key of ["food", "material", "magic"]) next.resources[key] += effect[key] ?? 0;
  for (const key of ["people", "defense", "route", "trust"]) next.city[key] += effect[key] ?? 0;
  if (questId === "village" && next.buildings.some(item => item.type === "granary")) next.resources.food += 1;
  if (questId === "grove" && next.buildings.some(item => item.type === "market")) next.resources.material += 1;
  next.quests[questId] = true;
  next.choices[questId] = decisionId;
  next.history.push(effect.text);
  return next;
}

export function canStartBattle(state) {
  return LOCATIONS.every(location => state.quests[location.id]) && !state.battle.finished;
}

export function chooseBattle(state, optionId) {
  if (!canStartBattle(state)) return null;
  const stage = state.battle.stage;
  const option = BATTLE_OPTIONS[stage]?.find(item => item.id === optionId);
  if (!option || state.resources.magic < (option.magic ?? 0)) return null;
  const next = structuredClone(state);
  next.resources.magic -= option.magic ?? 0;
  next.battle.choices.push(optionId);
  next.battle.stage += 1;
  if (stage < 2) return next;

  const [preparation, magic, finale] = next.battle.choices;
  const protection = next.city.people + Math.min(2, next.city.route) + (preparation === "evacuate" ? 2 : 0) +
    (magic === "shield" ? 2 : 0) + (finale === "retreat" ? 1 : 0);
  const defense = next.city.defense + (preparation === "fortify" ? 2 : 0) +
    (magic === "freeze" ? 2 : 0) + (finale === "hold" ? 1 : 0);
  next.battle.planVersion = 2;
  next.battle.plan = { escortReady: protection >= 4, cityReady: defense >= 4 };
  next.battle.outcome = finale === "negotiate" && next.city.trust >= 2
    ? "alliance"
    : defense >= 4 ? "hold" : "withdraw";
  next.battle.finished = true;
  next.resources.material += 2;
  next.history.push("渡口预案已定。城中调拨 2 份建材作准备；江边居民仍在等待第二章的船桥救援。");
  return next;
}

export function chooseHistoricalPath(state, pathId) {
  if (!state.battle.finished || state.historyPath) return null;
  const path = HISTORY_PATHS.find(item => item.id === pathId);
  if (!path || (pathId === "coalition" && state.resources.food < 1)) return null;
  const next = structuredClone(state);
  next.historyPath = pathId;
  if (pathId === "coalition") {
    next.resources.food -= 1;
    next.city.trust += 2;
    next.history.push("赤壁前夜，瑄宝把渡口消息和粮食交给孙刘联军。诸葛亮愿意继续与她商议，但两方仍各有目标。");
  } else if (pathId === "parley") {
    next.city.route += 1;
    next.history.push("赤壁前夜，瑄宝派使者向曹操提出保护百姓的通路。曹操有自己的谋划，双方暂时留下谈判的可能。");
  } else {
    next.city.people += 1;
    next.history.push("赤壁前夜，瑄宝先接纳流离的居民，守住独立的小城。她还没有承诺加入任何一方。");
  }
  return next;
}

export function repairCity(state) {
  if (!state.battle.finished || !state.city.damage || state.resources.material < 2) return null;
  const next = structuredClone(state);
  next.resources.material -= 2;
  next.city.damage = 0;
  if (next.city.displaced > 0) {
    changeHouseholds(next, 1);
    next.city.displaced -= 1;
    next.history.push("城门修好后，一户暂时迁出的居民回到了小城。");
  }
  next.history.push("瑄宝带领居民修复了受损的街道和城门。 ");
  return next;
}

export function speechMatches(transcript, accepted) {
  const normalize = text => text.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  const said = normalize(transcript);
  return accepted.some(phrase => said === normalize(phrase) || said.includes(normalize(phrase)));
}
