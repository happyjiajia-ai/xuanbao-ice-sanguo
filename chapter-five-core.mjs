import { recordPractice } from "./learning-core.mjs";
import { lessonFor, nextLesson, orderCards } from "./chapter-five-orders.mjs";

export const shops = [
  ["包子铺", "bun", "包子", "梅花包", "三鲜包"],
  ["茶肆", "tea", "茶", "桂花茶", "雪芽茶"],
  ["果子铺", "apple", "苹果", "蜜苹果", "苹果糕"],
  ["布庄", "silk", "丝绸", "云纹绸", "金线锦"],
  ["糖坊", "candy", "糖", "果糖", "冰糖葫芦"],
  ["花铺", "flower", "花", "梅花束", "冰莲花"],
];
export const arrivals = {
  repair: "修好的船队先到了！船家替每家新铺多送一件货。",
  people: "你照顾过的居民带来老街坊，开市就有 2 点民心。",
  supply: "你补的物资换成了货架，省下 6 枚铜钱。",
};
export const stops = [
  ["码头", "boat", "船", "老船长指着船上的果子说，没人开店收货，他只好把果子再运回去。"],
  ["石桥", "bridge", "桥", "商人伯伯在桥边等着收货。他认识许多外地卖家，可一家店要的货太少，单跑一趟太贵。"],
  ["粮栈", "food", "食物", "粮栈的账房姐姐翻开账本，第一批面粉够开张。等客人多了，就要再想办法进货。"],
];
export function startFive(state) {
  if (state.chapter4?.stage !== "done" || state.chapter5) return null;
  const next = structuredClone(state);
  const care = state.chapter4.aftercare || "repair";
  next.chapter5 = {
    stage: "arrival", teamVersion: 1, care, coins: care === "supply" ? 18 : 12, trust: care === "people" ? 2 : 0,
    visits: [], stores: shops.map(() => ({ level: 0, stock: 0, sales: 0, decor: 0 })),
    selected: 2, sales: 0, order: null, note: arrivals[care],
  };
  next.history.push("第五章：赤壁之后，瑄宝来到南郡。");
  return next;
}

export const trading = c => ["market", "done"].includes(c.stage);
export const opened = c => c.stores.filter(s => s.level).length;
export const ready = c => opened(c) >= 3 && c.sales >= 4 && c.trust >= 4;
export const units = c => 1 + c.sales % 2;
export const value = c => 3 + c.stores[c.selected].level + Number(c.pact === "trade");
export const upgradeCost = s => 5 * (s.level + 1);
export const caravanCost = pact => pact === "share" ? 4 : 6;
export const partners = [
  ["码头", "老船长", "boat", "我的船送完货常常空着回来。能有固定的生意，我愿意掌舵！"],
  ["商铺", "商人伯伯", "shop", "我认识江东的布商和荆南的果农。大家合在一起买，我就能谈个好价钱。"],
  ["粮栈账房", "账房姐姐", "grain", "你的店铺账目清楚，我愿意替大家记下每家要买的货和要付的钱。"],
];
export const routes = [
  { id: "silk", place: "江东", goods: "云纹丝绸", word: "silk", shop: 3 },
  { id: "apple", place: "荆南", goods: "蜜苹果", word: "apple", shop: 2 },
  { id: "flower", place: "邻村", goods: "山茶花", word: "flower", shop: 5 },
  { id: "home", place: "主城", goods: "水街特产", word: "home" },
];
export const tripTime = 6000;
export const voyageUsed = (c, today = marketDay()) => Boolean(c.sailedDay && c.sailedDay >= today);
export const premium = c => 2 * Math.min(units(c), c.stores[c.selected].special || 0);
export const teamReady = c => c.prep === 4;
export function routeProblem(c, route) {
  if (voyageUsed(c)) return "今天已经出过船了。";
  if (route.id === "home") {
    if (c.stores[c.selected].stock < 2) return "请先选一家有 2 件普通货的店。";
  } else if (!c.stores[route.shop].level) return "请先开" + shops[route.shop][0] + "。";
  if (c.coins < caravanCost(c.pact)) return "铜钱不够，先接单或兑换。";
  return "";
}

// Old saves may already have a city or a signed pact. Replay only the missing story.
export function restoreFive(state) {
  const c = state.chapter5;
  if (!c || c.teamVersion) return;
  c.teamVersion = 1;
  if (c.relief) {
    delete c.relief;
    c.note = "旧约定已取消。之前的选择保留，不补扣粮食，第一趟可以自由选择目的地。";
  }
  if (["residents","treaty","name"].includes(c.stage)) {
    c.resumeAfterTeam = c.stage;
    c.stage = "shortage";
    c.note = "原有决定保留。先回到水街，看看商户当初为何想一起进货。";
  }
}
export const ships = [
  { name: "粮船", resource: "food", label: "粮食", word: "food" },
  { name: "木船", resource: "material", label: "建材", word: "wood" },
  { name: "冰晶船", resource: "magic", label: "魔力", word: "magic" },
];
export const requestedShip = c => ships[(c.dockCount || 0) % ships.length];
export const decorations = ["花架", "红灯", "冰莲"];

// Both the preview and the final transaction use the current shared inventory.
export function exchangeOffers(state) {
  const c = state.chapter5;
  if (!c || !trading(c) || c.order || c.trip || state.chapter4?.stage !== "done") return [];
  const store = c.stores[c.selected];
  const offers = [
    ["food", "coins", 2, "铜钱", "coins"],
    ["material", "coins", 2, "铜钱", "coins"],
    ["magic", "coins", 3, "铜钱", "coins"],
    ["magic", "food", 1, "粮食", "food"],
    ["magic", "material", 1, "建材", "wood"],
  ];
  if (store.level) {
    const shop = shops[c.selected];
    if (store.stock < 6) offers.push(["magic", "stock", 1, shop[store.level + 1], shop[1]]);
    decorations.forEach((name, i) => {
      if (store.decor !== i + 1) offers.push(["magic", "decor" + (i + 1), 1, name, ["flowers", "lanterns", "an ice lotus"][i]]);
    });
  }
  return offers.map(([from, to, rate, label, english]) => {
    const source = ships.find(ship => ship.resource === from);
    const available = state.resources[from];
    const max = Math.min(available, to === "stock" ? 6 - store.stock : to.startsWith("decor") ? 1 : available);
    return { id: from + "-" + to, from, to, rate, label, english, source, available, max };
  });
}

export function exchangeFive(state, id, quantity) {
  const offer = exchangeOffers(state).find(item => item.id === id);
  if (!offer || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > offer.max) return null;
  const next = structuredClone(state);
  const c = next.chapter5, store = c.stores[c.selected];
  const { from, to, rate, label, source } = offer;
  const gain = quantity * rate;
  next.resources[from] -= quantity;
  if (to === "coins") c.coins += gain;
  else if (to === "stock") store.stock += gain;
  else if (to.startsWith("decor")) store.decor = Number(to.slice(-1));
  else next.resources[to] += gain;
  c.note = `成交！${source.label} −${quantity}，${label} +${gain}。`;
  const read = recordPractice(next, source.word, "read", "guided");
  if (to !== "coins") return read;
  const coins = recordPractice(read, "coin", "read", "guided");
  return from === "magic" ? coins : recordPractice(coins, "sell", "read", "guided");
}
export const fairStores = c => c.stores.filter(s => s.level && s.stock > 0);
export const fairIncome = stores => stores.length * 3;
export const marketDay = (now = Date.now()) => new Date(now + 8 * 3600000).toISOString().slice(0, 10);
export const fairUsed = (c, today = marketDay()) => Boolean(c.lastFairDay && c.lastFairDay >= today);
export function canDock(c) {
  if (c.dockedAtSale !== c.sales) return true;
  // Only allow additional trips until a shop can open or restock.
  const open = c.stores.filter(s => s.level);
  return open.length ? c.coins < 2 && open.every(s => s.stock + (s.special || 0) < units(c)) : c.coins < upgradeCost(c.stores[0]);
}
export const modes = ["listen", "read", "speak", "write"];

export function actFive(state, action, id, input = "") {
  if (!state.chapter5 || state.chapter4?.stage !== "done") return null;
  let next = structuredClone(state);
  const c = next.chapter5, stage = c.stage, shop = c.stores[c.selected], item = shops[c.selected];
  const o = c.order, index = Number(id);
  const market = trading(c);
  if (c.trip && action !== "unload") return null;
  if (c.prep !== undefined && !teamReady(c) && stage !== "prepare") return null;
  const spend = amount => c.coins >= amount && (c.coins -= amount) >= 0;
  const history = message => { c.note = message; next.history.push(message); };
  if (stage === "arrival" && action === "plan") {
    c.stage = "scout";
    c.note = "几个月后，曹仁撤出江陵。周瑜让瑄宝试开水街，准许船家在开市时临时停船。";
  } else if (stage === "scout" && action === "visit" && stops[index] && !c.visits.includes(index)) {
    c.visits.push(index);
    c.note = stops[index][3];
    if (c.visits.length === stops.length) c.stage = "bridge";
    return recordPractice(next, stops[index][1], "read", "guided");
  } else if (stage === "bridge" && action === "fix" && ["ice", "work"].includes(id)) {
    if (id === "ice" && !next.resources.magic) return null;
    if (id === "ice") next.resources.magic--;
    else c.trust++;
    c.stage = "market";
    c.ice = id === "ice";
    if (c.ice) c.coins += 3;
    c.note = c.ice ? "冰晶托住货箱，省下 3 枚搬运钱。" : "街坊合力抬货，民心 +1。";
  } else if (market && !o && action === "select" && shops[index]) {
    c.selected = index;
    c.note = shop === c.stores[index] ? "看看今天的货架。" : "来到" + shops[index][0] + "。";
  } else if (market && !o && action === "build" && shop.level < 3) {
    if (!spend(upgradeCost(shop))) return null;
    shop.level++;
    shop.stock = Math.max(shop.stock, 3 + Number(c.care === "repair") + shop.level - 1);
    c.note = item[0] + "挂起新招牌，货架摆满了" + item[shop.level + 1] + "。";
    if (shop.level === 1) return recordPractice(next, "shop", "read", "guided");
  } else if (market && !o && action === "dockHint" && canDock(c)) {
    c.dockHint = true;
  } else if (market && !o && action === "dock" && canDock(c)) {
    const ship = ships.find(ship => ship.resource === id);
    if (!ship) return null;
    const request = requestedShip(c), match = request === ship;
    c.coins += match ? 2 : 1;
    c.dockCount = (c.dockCount || 0) + 1;
    c.dockedAtSale = c.sales;
    c.note = match ? `Yes! We need ${request.word}. +2 coins!` : `We need ${request.word}. Try again next time! +1 coin.`;
    const outcome = !match ? "guided" : c.dockHint ? "assisted" : "independent";
    c.dockHint = false;
    return recordPractice(next, request.word, input === "heard" ? "listen" : "read", outcome);
  } else if (market && !o && action === "fair") {
    const stores = fairStores(c);
    const today = marketDay();
    if (stores.length < 2 || fairUsed(c, today)) return null;
    c.lastFairDay = today;
    for (const store of stores) store.stock--;
    c.coins += fairIncome(stores);
    c.note = `瑄宝办了场集市，${stores.length} 家铺子各卖出 1 件货，共赚 ${fairIncome(stores)} 枚铜钱。`;
  } else if (market && !o && action === "decor" && shop.level && [1, 2, 3].includes(index) && index !== shop.decor && spend(3)) {
    shop.decor = index;
    c.note = "门前已经布置好了，去街上看看！";
  } else if (market && !o && action === "stock" && shop.level && shop.stock < 6) {
    if (!spend(2)) return null;
    shop.stock = Math.min(6, shop.stock + 4);
    c.note = "商船靠岸，货架最多放 6 件。";
  } else if (market && !o && action === "order" && shop.level && shop.stock + (shop.special || 0) >= units(c)) {
    c.order = { step: 0, assisted: false, heard: false, ...nextLesson(shop, item[1], state.learning?.words) };
    c.note = "客人来了！";
  } else if (market && o && action === "cancel") {
    c.order = null;
    c.note = "货还在架上，可以重新接单。";
  } else if (market && o && action === "hear") {
    o.heard = true;
  } else if (market && o && action === "hint") {
    o.assisted = true;
    c.note = "";
  } else if (market && o && action === "answer") {
    const mode = modes[o.step], guided = id === "guide";
    const lesson = lessonFor(o, item[1]);
    if (!guided && (input.trim().toLowerCase() !== lesson.answer || (!o.heard && !o.assisted && !o.step))) {
      o.assisted = true;
      c.note = "Try again. You can do it!";
      return next;
    }
    const outcome = guided ? "guided" : o.assisted || mode === "speak" ? "assisted" : "independent";
    o.assisted = false;
    o.step++;
    c.note = "";
    if (o.step === 4) {
      const count = units(c), gain = count * value(c) + premium(c);
      const special = Math.min(count, shop.special || 0);
      shop.special = (shop.special || 0) - special;
      shop.stock -= count - special;
      shop.sales++;
      shop.lessons ||= [];
      shop.lessons.push(lesson.listen[0]);
      if (shop.lessons.length === orderCards[item[1]].length) {
        shop.lastTopics = shop.lessons.slice(-2);
        shop.lessons = [];
        shop.lessonRound = (shop.lessonRound || 0) + 1;
      }
      c.sales++;
      c.trust++;
      c.coins += gain;
      c.order = null;
      c.note = `Thank you! +${gain} coins · Trust +1`;
    }
    return recordPractice(next, lesson.focus, mode, outcome);
  } else if (market && !o && action === "council" && (stage === "done" ? !teamReady(c) : ready(c))) {
    if (stage === "done") c.resumeAfterTeam = "done";
    c.stage = teamReady(c) ? c.resumeTalk || "residents" : "shortage";
    c.note = teamReady(c) ? "账册收好了，回去继续商量。" : "水街热闹起来了。账房姐姐带着几张新采购单来找瑄宝。";
  } else if (stage === "shortage" && action === "inspect") {
    c.stage = "idea";
    c.note = "到了码头，瑄宝发现每条船卸完货，都空着船舱往回走。";
  } else if (stage === "idea" && action === "propose") {
    c.stage = "invite";
    c.crew = [];
    c.note = "先找三个熟悉水街的人，问问他们愿不愿意合作。";
  } else if (stage === "invite" && action === "meet" && partners[index] && !c.crew.includes(index)) {
    c.meeting = index;
    c.note = "瑄宝来到" + partners[index][0] + "。";
  } else if (stage === "invite" && action === "invite" && c.meeting === index && !c.crew.includes(index)) {
    c.crew.push(index);
    delete c.meeting;
    c.note = partners[index][1] + "答应加入！";
    if (c.crew.length === partners.length) {
      c.stage = "prepare";
      c.prep = 0;
      c.note = "三位伙伴到齐了！老船长请你选好运输工具，再帮账房姐姐写下要买的两样东西。";
    }
  } else if (stage === "prepare" && action === "clue") {
    c.clue = true;
  } else if (stage === "prepare" && action === "hearPack") {
    c.packHeard = true;
  } else if (stage === "prepare" && action === "pack" && c.prep < 4) {
    const [word, mode] = [["boat","listen"],["boat","speak"],["food","write"],["wood","write"]][c.prep];
    const guided = id === "guide";
    if (!guided && (c.prep === 1 ? id !== "said" : input.trim().toLowerCase() !== word)) {
      c.note = "Try again!";
      c.clue = true;
      return next;
    }
    const outcome = guided ? "guided" : c.clue || mode === "speak" || (mode === "listen" && !c.packHeard) ? "assisted" : "independent";
    c.clue = false;
    c.note = "";
    if (++c.prep === 4) {
      c.stage = "prepared";
      history("老船长拿出自己的船。商人备好货箱，账房收好了采购单。瑄宝给这条船挂上雪花旗。");
    }
    return recordPractice(next, word, mode, outcome);
  } else if (stage === "prepared" && teamReady(c) && action === "report") {
    c.stage = c.resumeAfterTeam || "residents";
    delete c.resumeAfterTeam;
    c.note = c.stage === "residents" ? "街坊联名请瑄宝管理南郡。消息传到刘备那里，他带着几户百姓来了。" : "商队筹备的故事补齐了，继续原来的进度。";
  } else if (["residents","treaty"].includes(stage) && action === "fund") {
    c.resumeTalk = stage;
    c.stage = "market";
    c.note = "先在水街赚些钱。准备好后，点「继续商议」。";
  } else if (stage === "residents" && action === "settle" && ["jobs", "food"].includes(id)) {
    if (id === "jobs" ? !spend(4) : next.resources.food < 2) return null;
    c.settle = id;
    delete c.resumeTalk;
    c.stage = "treaty";
    c.trust += 2;
    if (id === "jobs") {
      history("瑄宝花 4 钱添了桌椅和工具。新来的伙计开始摆货，码头也有了搬运工。民心 +2。");
    } else {
      next.resources.food -= 2;
      history("瑄宝从主城仓库拿出 2 份粮食。街坊煮好热粥，百姓排队领饭。民心 +2。");
    }
  } else if (stage === "treaty" && action === "pact" && ["trade", "share"].includes(id)) {
    if (id === "trade" && !spend(5)) return null;
    delete c.resumeTalk;
    c.pact = id;
    c.stage = "name";
    if (id === "trade") {
      history("瑄宝出资修商埠，江东商队常来，每件商品多得 1 枚铜钱。");
    } else {
      c.trust += 2;
      history("瑄宝与江东共用码头，给居民留出早市。民心 +2。");
    }
  } else if (stage === "name" && action === "name") {
    const name = input.trim();
    if (!name || [...name].length > 16 || /[<>\x00-\x1f]/.test(name)) return null;
    c.name = name;
    c.stage = "done";
    history(`第五章结束：瑄宝接掌南郡，为江陵取名「${name}」。雪花商队正式成立！关羽从长沙送来了信。`);
    history("各店凑钱买的第一批货到了。船长把面粉送到粮栈，把木料送到木匠铺。此后商户按采购单定期补货。");
    c.note = `雪花商队成立了！「${name}」的商户收到了面粉和木料。`;
  } else if (stage === "done" && !o && teamReady(c) && action === "routes") {
    c.showRoutes = !c.showRoutes;
  } else if (stage === "done" && !o && teamReady(c) && c.showRoutes && action === "sail") {
    const route = routes.find(r => r.id === id);
    if (!route || routeProblem(c, route) || !spend(caravanCost(c.pact))) return null;
    if (id === "home") shop.stock -= 2;
    c.trip = { id, start: Date.now() };
    c.sailedDay = marketDay(c.trip.start);
    c.showRoutes = false;
    c.note = "雪花商队出发了！目的地是" + route.place + "。";
  } else if (stage === "done" && c.trip && action === "unload" && Date.now() >= c.trip.start + tripTime) {
    const route = routes.find(r => r.id === c.trip.id);
    if (route.id === "home") {
      c.coins += 9;
      history("主城客人买下了两件水街特产，商队带回 9 钱。");
    } else {
      c.selected = route.shop;
      const store = c.stores[route.shop];
      store.special = (store.special || 0) + 3;
      history(`${shops[route.shop][0]}收到 3 件${route.goods}，接单时优先卖出，每件多赚 2 钱。`);
    }
    delete c.trip;
  } else return null;
  return next;
}
