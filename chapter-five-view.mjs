import { lessonFor } from "./chapter-five-orders.mjs";
import { shops, stops, ready, opened, trading, value, upgradeCost, units,
  ships, requestedShip, exchangeOffers, decorations, fairStores, fairIncome, fairUsed, canDock, caravanCost,
  partners, routes, teamReady, premium, voyageUsed, routeProblem, tripTime } from "./chapter-five-core.mjs";

const button = (action, label, id = "", disabled = false, style = "") =>
  `<button type="button" class="${style}" data-action="c5-${action}" data-id="${id}" ${disabled ? "disabled" : ""}>${label}</button>`;
const primary = (action, label, id, disabled) => button(action, label, id, disabled, "prime");
export const sourceFive = "史实中，周瑜等与曹仁争夺江陵，周瑜领南郡太守。《三国演义》写赵云抢先取城。瑄宝复市、获授南郡是原创改写。";

const pictures = ["🥟", "🍵", "🍎", "🧵", "🍬", "🌷"];
const shopNames = [["Bun Shop", "包子铺"], ["Tea Shop", "茶肆"], ["Fruit Shop", "果子铺"], ["Silk Shop", "布庄"], ["Candy Shop", "糖坊"], ["Flower Shop", "花铺"]];
const shipPictures = ["🌾", "🌲", "❄️"];

function orderPanel(c) {
  const { step, assisted, heard } = c.order;
  const { request, note, reply, choices, answer, spell } = lessonFor(c.order, shops[c.selected][1]);
  const phrase = [request, note.replace("___", " ... "), reply, spell][step];
  const hint = [request, `The word starts with “${answer[0]}”.`, "Listen again. Say the whole sentence.", spell.split("").join(" · ")][step];
  const task = [["Which word do you hear?","听一听，选出听到的词"],["Read and fill the gap.","读句子，填空"],["Reply to your customer.","回答顾客"],["Listen and spell the word.","听音并拼写单词"]][step];
  const prompt = [["Tap Listen to hear the customer.","点击 Listen 听顾客说话"],[note,"读懂句子，再选择合适的词"],[reply,"听一遍，再跟着说完整句子"],["Write the word in your shop diary.","把单词写进店铺记录"]][step];
  return `<section class="c5-practice" lang="en"><small>${[["Listen","听"],["Read","读"],["Speak","说"],["Write","写"]][step].join(" · ")} · ${step + 1} / 4</small>
    <h2>${task[0]} <small>${task[1]}</small></h2>
    <p class="c5-prompt"><span lang="en">${prompt[0]}</span><br>${prompt[1]}</p>
    ${button("audio", "▶ Listen · 听一听", phrase)}
    ${assisted ? `<p class="c5-note">${hint}</p>` : button("hint", "Hint · 提示")}
    <div class="c5-line c5-options">${step < 2 ?
      choices.map(word => button("answer", word, word, !step && !heard && !assisted)).join("") :
      step === 2 ? primary("answer", "I said it · 我说好了", "said") :
      `<input id="c5-input" lang="en" aria-label="Write the word · 写单词" placeholder="Write here · 写在这里" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false">${primary("answer", "Check · 检查")}`}</div>
    ${button("answer", assisted && step !== 2 ? "Use " + answer + " · 跟着做" : "Help me · 需要帮助", "guide")}
    ${button("cancel", "Back · 返回")}</section>`;
}

const listen = phrase => `<button type="button" class="c5-listen" data-action="story-audio" data-phrase="${phrase}" lang="en">▶ ${phrase}</button>`;

export function showExchange(game, commit) {
  const offers = exchangeOffers(game);
  if (!offers.length) return;
  const dialog = document.createElement("dialog");
  dialog.className = "c5-exchange";
  dialog.setAttribute("aria-labelledby", "trade-title");
  dialog.innerHTML = `<h2 id="trade-title">Trade · 瑄宝的兑换铺</h2>
    <p>How much? · 选好数量，确认后才成交。Coins × ${game.chapter5.coins}</p>
    <label>Give<select name="give">${ships.map((s,i) => `<option value="${s.resource}">${shipPictures[i]} ${s.word} × ${game.resources[s.resource]}</option>`).join("")}</select></label>
    <label>Get<select name="get"></select></label>
    <div class="c5-amount"><button type="button" aria-label="Less">−</button><output></output><button type="button" aria-label="More">＋</button></div>
    <div class="c5-quote" aria-live="polite"></div>
    <p>Choose a shop first. · 用魔力换货品或装饰，先在南郡选好已开张的店铺。</p>
    <div class="c5-actions"><button type="button">Cancel</button><button type="button" class="primary-command">Trade · 确认兑换</button></div>`;
  const [give, get] = dialog.querySelectorAll("select");
  const [minus, plus, cancel, confirm] = dialog.querySelectorAll("button");
  const current = () => offers.find(o => o.id === get.value);
  let amount = 1;
  function preview() {
    const o = current();
    amount = Math.min(o.max, Math.max(1, amount));
    minus.disabled = amount <= 1;
    plus.disabled = amount >= o.max;
    confirm.disabled = !amount;
    dialog.querySelector("output").textContent = o.source.word + " × " + amount;
    const phrase = o.from === "magic" ? "I can use magic." : `I can sell ${o.source.word}.`;
    const target = o.to === "stock" || o.to.startsWith("decor") ? shops[game.chapter5.selected][0] + " · " : "";
    dialog.querySelector(".c5-quote").innerHTML = `${listen(phrase)}
      <strong>${amount ? `${o.source.word} −${amount} → ${target}${o.english} +${amount * o.rate}` : "Go home first. · 库存不足，请回主城派居民采集。"}</strong>
      ${amount ? `<span>After the trade · 成交后剩 ${o.available - amount} 份${o.source.label}，共有 ${game.chapter5.coins + (o.to === "coins" ? amount * o.rate : 0)} 枚铜钱。</span>` : ""}`;
  }
  function chooseSource() {
    get.innerHTML = offers.filter(o => o.from === give.value).map(o =>
      `<option value="${o.id}">${o.english} × ${o.rate} · 每份换 ${o.rate} ${o.label}</option>`).join("");
    amount = 1;
    preview();
  }
  give.value = (offers.find(o => o.max) || offers[0]).from;
  give.onchange = chooseSource;
  get.onchange = () => { amount = 1; preview(); };
  minus.onclick = () => { amount--; preview(); };
  plus.onclick = () => { amount++; preview(); };
  cancel.onclick = () => dialog.close();
  confirm.onclick = () => {
    const id = get.value;
    dialog.close();
    commit(id, amount);
  };
  dialog.onclose = () => dialog.remove();
  chooseSource();
  document.getElementById("app").append(dialog);
  dialog.showModal();
}

function caravanPanel(c) {
  const cost = caravanCost(c.pact);
  if (!teamReady(c)) return `<section class="c5-choice"><h3>Meet the team · 商队的来历</h3>
    <p>你的城池和店铺已经保留。回到开市那一天，看看谁愿意帮你一起进货。筹备完就能选航线。</p>
    ${primary("council","Back to the market · 补玩组队故事")}</section>`;
  if (c.trip) {
    const route = routes.find(r => r.id === c.trip.id);
    const arrived = Date.now() >= c.trip.start + tripTime;
    return `<section class="c5-choice"><h3>${route.place} · ${route.goods}</h3>
      <p id="c5-sailing" role="status">${arrived ? "Welcome back! · 商船已到岸" : "Let's go! · 离开江陵码头"}</p>
      <progress id="c5-distance" max="100" value="${arrived ? 100 : 0}"></progress>
      ${primary("unload", route.id === "home" ? "Collect · 收下 9 钱" : "Collect · 收下 3 件" + route.goods, "", !arrived)}</section>`;
  }
  if (voyageUsed(c)) return `<p class="c5-note">See you tomorrow! · 商队今天已跑过一趟，北京时间零点后可再出发。</p>`;
  return `<section class="c5-choice"><h3>Snowflake Traders · 雪花商队</h3>
    <p>每天一趟，运费每次 ${cost} 钱。点码头的雪花旗船或下方按钮选目的地。</p>
    ${primary("routes", c.showRoutes ? "Back · 收起航线" : "Choose a route · 选择航线")}
    ${c.showRoutes ? routes.map(route => {
      const problem = routeProblem(c, route);
      const offer = route.id === "home" ? `从${shops[c.selected][0]}拿 2 件普通货送到主城。收回 9 钱，扣除运费净得 ${9 - cost} 钱。` :
        `带回 3 件${route.goods}给${shops[route.shop][0]}。接单时优先卖，每件多赚 2 钱。`;
      return `<div class="c5-route"><b>${route.word} · ${route.place}</b><p>${offer}</p>
        ${problem ? `<small>${problem}</small>` : button("sail",`Sail · 去${route.place} −${cost} 钱`, route.id)}</div>`;
    }).join("") : ""}</section>`;
}

function packing(c) {
  const step = c.prep;
  const word = ["boat","boat","food","wood"][step];
  const prompt = ["Listen. What do we need?", "Listen and say it.", "Write the word.", "Write the word."][step];
  const phrase = ["We need a boat.", "We need a boat.", "We need food.", "We need wood."][step];
  const hint = [phrase, "Say it with me!", "f · o · o · d", "w · o · o · d"][step];
  return `<section class="c5-practice" lang="en"><small>Packing list · ${step + 1} / 4</small>
    <h2>${prompt}</h2><div class="c5-picture">${["👂","⛵","🌾","🌲"][step]}</div>
    ${button("hearPack", step === 1 ? "▶ We need a boat." : "▶ Listen",phrase)}
    ${c.clue ? `<p class="c5-note">${hint}</p>` : button("clue","Hint")}
    <div class="c5-line">${step === 0 ? ["boat","box","flower","wood"].map((id,i) => button("pack",["⛵ Boat","📦 Box","🌷 Flower","🌲 Wood"][i],id)).join("") :
      step === 1 ? primary("pack","I said it!","said") :
      `<input id="c5-input" aria-label="Write the word" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Write here">${primary("pack","Check")}`}</div>
    ${button("pack", c.clue ? "Use " + (step === 1 ? phrase : word) : "Help me", "guide")}</section>`;
}

function marketPanel(c, escape) {
  const s = c.stores[c.selected], item = shops[c.selected], done = c.stage === "done";
  if (c.order) return orderPanel(c);
  if (c.trip) return caravanPanel(c);
  const request = requestedShip(c);
  const shortfall = upgradeCost(s) - c.coins;
  const stores = fairStores(c);
  const held = fairUsed(c);
  const stock = "Restock · 补货 +" + Math.min(4, 6 - s.stock);
  return `${done ? `<h2>${escape(c.name)} · 南郡江陵</h2>
    ${caravanPanel(c)}
    <details ${c.note?.startsWith("雪花商队成立") ? "open" : ""}><summary>My city · 接管南郡后</summary>
      <p>你可以继续接单、开店、升级和装饰水街。想回家就点「我的城池」，再点「南郡」就能回来。</p>
      <p>${c.pact === "trade" ? "你修好了码头。以后每卖一件货多赚 1 钱，已经算进订单价格。" : "你和江东共用码头，民心已增加 2 点。以后每趟商队只要 4 钱。"}</p>
      <p>${c.settle === "food" ? "新来的百姓已经吃上热饭。" : "新来的百姓在店里有了工作。"} 主城负责采集，南郡经营商铺。商队可以带回特产，也能把店里的货卖到主城。</p>
    </details>
    <details ${c.note?.startsWith("雪花商队成立") ? "open" : ""}><summary>A letter · 灯会来信</summary>关羽来信：长沙有位守将黄忠，百姓都很敬重他。瑄宝，你可愿来见见他？<br>Next · 长沙雪影</details>` :
    `<p><b>Open 3 shops. Fill 4 orders.</b><br>开 3 家铺，亲自接 4 单，赢得 4 点民心。</p>
    ${ready(c) ? primary("council", teamReady(c) ? "Go back · 继续商议" : "New orders · 店家来找你了") : ""}`}
    <div class="c5-grid">${shops.map((_, i) => button("select", pictures[i] + " " + shopNames[i][0] + " · " + shopNames[i][1] + "<small>" + (c.stores[i].level ? "Lv. " + c.stores[i].level : "Closed · 未开张") + "</small>", i, false, c.selected === i ? "chosen" : "")).join("")}</div>
    <h2>${shopNames[c.selected][0]} · ${shopNames[c.selected][1]}</h2>
    ${s.special ? `<p class="c5-note">Special · ${routes.find(r=>r.shop===c.selected).goods} × ${s.special}，接单优先卖，每件多赚 2 钱。</p>` : ""}
    ${s.level ? `<p>Stock · 店铺备货 × ${s.stock}　招牌商品 · ${item[s.level + 1]}</p>` + primary("order", `Take an order · ${units(c)} 份共 ${value(c)*units(c)+premium(c)} 钱`, "", s.stock + (s.special || 0) < units(c)) : ""}
    ${s.level && s.stock < 6 ? button("stock", stock + " · 2 coins", "", c.coins < 2) : ""}
    ${s.level < 3 ? `<div class="c5-project">
      ${primary("build", (s.level ? "Upgrade · 升级 " + item[s.level + 2] : "Open shop · 开店") + " · " + upgradeCost(s) + " coins · 铜钱", "", shortfall > 0)}
      ${listen(s.level ? "I need more space." : "Let's open a shop!")}
      ${shortfall > 0 ? `<strong>You need ${shortfall} more. · 还差 ${shortfall} 枚铜钱，可以兑换物资。</strong>` : ""}
    </div>` : ""}
    ${primary("exchange", "Trade · 兑换物资与铜钱")}
    <section class="c5-decor"><h3>Decorate · 装饰门店</h3>
      <small>${s.level ? "点一种装饰摆在门前，每次 3 钱。新装饰会替换原来的。" : "先点一家已经开张的店，或开好这家店再装饰。"}</small>
      <div class="c5-grid">${decorations.map((name, i) => button("decor",
        `<span aria-hidden="true">${["🌸","🏮","❄️"][i]}</span><small>${["Flowers · 花架","Lanterns · 红灯","Ice lotus · 冰莲"][i]}</small>${name}${s.decor === i + 1 ? " ✓" : ""}`,
        i + 1, !s.level || c.coins < 3 || s.decor === i + 1, s.decor === i + 1 ? "chosen" : "")).join("")}</div>
    </section>
    <h2>At the dock · 调度商船</h2>
    ${canDock(c) ? `<p lang="en">Listen. Choose a boat.</p>
    ${button("request", `▶ We need ${request.word}.`)}
    ${c.dockHint ? `<span>Find the ${request.word} boat · 找到 ${request.label} 船。${shipPictures[ships.indexOf(request)]}</span>` : button("dockHint", "Hint · 提示")}
    <div class="c5-grid">${ships.map(({ resource, word, label }, i) => button("dock", shipPictures[i] + " <small>" + word + " · " + label + "</small>", resource)).join("")}</div>
    <p>1 coin per boat · 靠岸收 1 钱，选对再赚 1 钱。</p>` :
      "<p>Fill an order first. · 亲自完成一单，再安排下一艘船。</p>"}
    ${button("fair", held ? "See you tomorrow! · 明天再来" : stores.length < 2 ? "Market day · 办集市需两家有货" : `Market day · 集市：${stores.length} 铺各出 1 件，赚 ${fairIncome(stores)} 钱`, "", held || stores.length < 2)}
    <small class="c5-daily">Once a day · 每天一次，北京时间零点恢复</small>
    `;
}

export function renderFive(game, { portrait, escapeHtml: escape, practice = false }) {
  const c = game.chapter5;
  const say = (who, text, phrase) => `<div class="c5-talk">${portrait("ruler", who)}<p><b>${who}</b><br>${phrase ? listen(phrase) + "<br>" : ""}${text}</p></div>`;
  let panel = "";
  if (c.stage === "arrival") panel = `<h2>Two letters · 江陵城外的两封信</h2>
    <p>赤壁之战刚结束，曹操北撤，曹仁仍守着江陵。江面上挤满了运货的小船。</p>
    ${say("周瑜", "江东要守住长江，我得拿下南郡。请你帮我稳住商路。")}
    ${say("刘备", "跟着我的百姓还没有家。江陵若开门，他们能在这里安身吗？")}
    ${say("瑄宝", "先把城外的船家和商户请来！等城门一开，我就带大家重开市集。", "Let's open the market!")}
    ${primary("plan", "Open the market · 召集商户筹备开市")}`;
  if (c.stage === "scout") panel = `<h2>Explore · 走访水街 ${c.visits.length}/3</h2>${listen("Look, listen and say the words.")}
    <div class="c5-grid">${stops.map(([, word], i) => button("visit", `${["⛵","🌉","🌾"][i]}<small>${word} ${c.visits.includes(i) ? "✓" : ""}</small>`, i, c.visits.includes(i))).join("")}</div>`;
  if (c.stage === "bridge") panel = `<h2>On the bridge · 第一批货到了</h2><p>桥面结霜，搬运车打滑了。瑄宝翻开旧账册，决定把第一批货送到对岸。</p>
    ${primary("fix", "Work together · 请街坊接力，民心 +1", "work")}
    ${button("fix", "Use magic · 花 1 魔力托箱，省 3 钱", "ice", !game.resources.magic)}`;
  if (trading(c)) panel = marketPanel(c, escape);
  if (c.stage === "shortage") panel = `<h2>More orders · 货快跟不上了</h2>
    <p>水街接连收到了新订单。粮栈的面粉快用完了，木匠也缺做货架的木料。每家店单独租船，都要付一趟运费。</p>
    ${listen("We need more food!")} ${listen("We need more wood!")}
    ${say("瑄宝", "商人伯伯说过，单跑一趟太贵。我去看看船长送完货要去哪儿。")}
    ${primary("inspect","Go to the dock · 去码头看看")}`;
  if (c.stage === "idea") panel = `<h2>Empty boats · 空船回程</h2>
    <p>老船长说，今天他只是来送货的。没人告诉他回程要捎什么，明天各家还得再雇一条船。</p>
    ${say("瑄宝","那就把各家缺的东西写在一张单子上！送完这趟货，再照单买回来。几家店一起付船钱，大家都能省钱。","Let's work together!")}
    <section class="c5-choice"><h3>Trading team · 商队</h3><p>一群人分工合作，把本地的货带出去卖，再把家里需要的东西买回来。我们要找会开船、买货和记账的人。</p></section>
    ${primary("propose","Start a team · 邀请伙伴一起做生意")}`;
  if (c.stage === "invite") {
    const person = partners[c.meeting];
    panel = `<h2>Join us · 邀请伙伴 ${c.crew.length}/3</h2>
      <p>点一个地方去拜访。听听他们想做什么，再邀请他们。</p>
      ${partners.map(([place, name],i)=>button("meet",["Dock · 码头 · Captain · 老船长","Shop · 商铺 · Merchant · 商人伯伯","Grain office · 粮栈账房 · Bookkeeper · 账房姐姐"][i]+(c.crew.includes(i)?" ✓":""),i,c.crew.includes(i))).join("")}
      ${person ? `<section class="c5-choice"><h3>${person[1]}</h3><p>${person[3]}</p>
        ${listen("Will you join us?")}${primary("invite","Invite · 邀请"+person[1],c.meeting)}</section>` : ""}`;
  }
  if (c.stage === "prepare") panel = packing(c);
  if (c.stage === "prepared") panel = `<h2>Ready · 人和船都齐了</h2>
    <p>几家店凑好了采购面粉和木料的钱。商人伯伯已经订好货，只等码头定下来，就能安排送货。</p>
    <p>老船长指着雪花旗说：“这是我们的船了。可眼下周瑜只许大家临时停船。等集市散了，我们下次在哪儿装货呢？”</p>
    ${say("瑄宝","我得和周瑜谈谈，让大家有一个能一直用的码头。")}
    ${primary("report",c.resumeAfterTeam && c.resumeAfterTeam !== "residents" ? "Continue · 回到原来的进度" : "Meet Liu Bei · 刘备来访")}`;
  if (c.stage === "residents") panel = `<h2>How can we help? · 怎样帮新来的百姓？</h2>
    ${say("刘备","我要带队南下。有几户人家想留在江陵。他们会做点心、织布，可今天还没吃上饭。")}
    ${say("瑄宝","让他们自己决定去留。愿意留下的人，我可以给他们找工作，也可以先请他们吃饭！","We can help them.")}
    <section class="c5-choice"><h3>Offer jobs · 给大家工作</h3>
    <p>花 4 钱添桌椅和工具，请大家到店里做伙计、到码头搬货。民心 +2，刘备看到你能让百姓靠手艺安家。</p>
    ${primary("settle","Offer jobs · 花 4 钱", "jobs", c.coins < 4)}</section>
    <section class="c5-choice"><h3>Give food · 先让大家吃饱</h3>
    <p>现在就从主城拿 2 份粮食煮热粥。民心 +2，刘备看到你愿意分享自己的粮食。</p>
    ${primary("settle","Give food · 拿出 2 份粮食", "food", game.resources.food < 2)}</section>
    <p>Coins × ${c.coins} · Food × ${game.resources.food}。两种办法都只付这一次，选好后去和周瑜商量码头的事。</p>
    ${game.resources.food < 2 ? '<button type="button" data-action="view" data-view="city">My city · 回主城采集</button>' : ""}
    ${button("fund","Market · 回水街赚钱或兑换")}`;
  if (c.stage === "treaty") panel = `<h2>Who will lead? · 谁来治理南郡？</h2>
    ${say("刘备",c.settle === "jobs" ? "那位面点师有了柜台，码头也有人帮忙。能让人靠手艺安家，我支持你来管南郡。" : "孩子们捧着热粥，不再挨饿了。你肯把自己城里的粮食分给大家，我信得过你。")}
    ${say("周瑜","我们和曹仁打了这么久才守住江陵。若把南郡交给你，江东的船以后到哪里停？")}
    ${say("瑄宝","请看水街的账册和街坊的联名信。让我来管南郡，保证江东的船有地方停，商队也能固定来往！","We can trade together.")}
    <section class="c5-choice"><h3>Build a dock · 给江东修新码头</h3>
      <p>现在花 5 钱。新码头带来更多客人，接管后订单每件多赚 1 钱。自己的商队每趟付 6 钱。</p>
      ${primary("pact","Build · 花 5 钱", "trade",c.coins<5)}</section>
    <section class="c5-choice"><h3>Share the dock · 共用现有码头</h3>
      <p>现在不花钱，给街坊留出早市，民心 +2。两家分担费用，以后每趟只付 4 钱，店里照原价卖。</p>
      ${button("pact","Share · 共用码头","share")}</section>
    ${c.coins<5 ? button("fund","Market · 回水街筹钱") : ""}`;
  if (c.stage === "name") panel = `<h2>Name your city · 南郡交印</h2>
    ${say("孙权", "周瑜的信和你的账册我都看了。只要商路畅通，江东愿守约。南郡就交给你！")}
    ${say("诸葛亮", "主公，你看，街坊把自家的灯全挂出来了。他们愿意跟着瑄宝。")}
    <section class="c5-choice"><h3>Next · 接管南郡后</h3>
      <p>你可以继续在水街开店、升级、装饰和接单。${c.pact === "trade" ? "每件订单商品多赚 1 钱。" : "你和江东共用码头，每趟商队省 2 钱。"}</p>
      <p>挂上牌匾，雪花商队就正式成立。商户合订的面粉和木料由他们自己付钱，直接送到店里，不动你的仓库。</p>
      <p>此外，商队每天为你跑一趟。花 ${caravanCost(c.pact)} 钱派船去江东、荆南或邻村采购特产，也可以送货回主城赚铜钱。</p>
      ${practice ? "<p><b>练习重玩</b>　取名后会回到原主线。这里只保存英语进步，这次选的城名和约定不会带回主线。</p>" : ""}
    </section>
    ${listen("What is the name of your city?")}<p>江陵是南郡的治所。给你的第二座城取个专属名字吧！</p>
    <input id="c5-input" maxlength="16" placeholder="City name · 中英文城名" aria-label="City name · 新城名字">
    ${primary("name", "Save · 挂上牌匾，领取南郡印")}`;
  return `<section class="c5"><div class="c5-world"><div class="c5-stage"></div>
    <div class="c5-heading"><small>CHAPTER 05　·　江陵水街</small><h1>荆州风云：三家争南郡</h1></div>
    <div class="c5-nav">${["All","West","East","Bridge","Day / Night"].map((v,i)=>button("view",v,i)).join("")}</div></div>
    <aside class="c5-panel"><div class="c5-stats"><span>Coins ${c.coins}</span><span>Trust · 民心 ${c.trust}</span><span>Shops ${opened(c)}</span><span>Orders ${c.sales}</span></div>
    ${c.order ? (c.note ? `<p class="c5-note" role="status">${c.order.assisted ? "Try again. You can do it!" : "A new order!"}</p>` : "") : c.note ? `<p class="c5-note" role="status">${escape(c.note)}</p>` : ""}${panel}
    <details><summary>Help · 玩法与故事出处</summary>单指旋转，双指缩放。每天可办一次集市。亲自做完一单可再调一艘船。若没钱开第一家店，或所有店都缺货又没钱补货，可以继续调船应急。离线不扣钱。${sourceFive}</details></aside></section>`;
}
