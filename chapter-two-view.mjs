import { CHAPTER_TWO_CARDS, CHAPTER_TWO_NEW_WORDS, CHAPTER_TWO_PATHS, CHAPTER_TWO_STAGE_TITLES } from "./chapter-two-content.mjs?v=24";
import { chapterTwoState, nextChapterTwoCard } from "./chapter-two-core.mjs?v=36";
import { wordProgress } from "./learning-core.mjs";

const plans = {
  care: ["Help the people", "先安置居民", "粮食 1 · 居民得到照料"],
  road: ["Fix the road", "先修通路", "建材 1 · 城中通路更稳"],
  scout: ["Look first", "先派人探查", "不耗物资 · 得到更多消息"],
};
const methods = {
  shield: ["Use an ice shield", "冰幕护送", "魔力 1 · 争取安全时间"],
  road: ["Fix the river road", "修护岸路", "建材 1 · 打通江边通路"],
  guide: ["Guide the two teams", "分队引导", "不耗物资 · 依靠已知路线"],
};
const aftercare = {
  care: ["Care for the people", "回城照料居民", "粮食 1"],
  repair: ["Fix the river road", "修好江边通路", "建材 1"],
  scout: ["Look at the river", "继续探查江路", "不耗物资"],
};

function dialogue(english, chinese, ui, escapeHtml) {
  return `<div class="story-dialogue"><p lang="en">${escapeHtml(english)}</p><div class="story-actions"><button type="button" class="sound-command" data-action="story-audio" data-phrase="${escapeHtml(english)}">▶ Listen</button><button type="button" class="text-clue" data-action="c2-translation">Chinese help · 中文提示</button></div>${ui.c2Translation ? `<p class="story-translation">${escapeHtml(chinese)}</p>` : ""}</div>`;
}

function options(items, action, disabled = () => false) {
  return `<div class="decision-list">${Object.entries(items).map(([id, [english, chinese, detail]]) =>
    `<button type="button" class="decision-button" data-action="${action}" data-id="${id}" ${disabled(id) ? "disabled" : ""}><strong lang="en">${english}</strong><span>${chinese}</span><small>${detail}</small></button>`).join("")}</div>`;
}

function cardView(card, ui, escapeHtml, review = false) {
  const task = review ? card.review : card;
  const phrase = escapeHtml(task.phrase);
  const listening = task.mode === "listen";
  const question = escapeHtml(task.question);
  const answers = task.options.map((answer, index) => ({ answer, index }));
  if (CHAPTER_TWO_CARDS.indexOf(card) % 2) answers.reverse();
  return `<div class="c2-card"><span class="eyebrow">${review ? "Review · 换个场景再用" : "Find a clue · 找线索"} · ${escapeHtml(card.word)}</span>
    ${listening ? `<button type="button" class="sound-command" data-action="c2-listen" data-phrase="${phrase}">▶ Listen</button><button type="button" class="text-clue" data-action="c2-read-clue">Read clue · 看文字线索</button>${ui.c2ClueShown ? `<p class="review-clue" lang="en">${phrase}</p>` : ""}`
      : `<div class="letter"><span>Message · 消息</span><p lang="en">${phrase}</p></div><button type="button" class="sound-command" data-action="story-audio" data-phrase="${phrase}">▶ Listen</button>`}
    <p class="task-question" lang="en">${question}</p>${ui.c2Translation ? `<p class="prompt-translation">${escapeHtml(card.translation || "看看线索，再试一次。")}</p>` : ""}
    <div class="answer-list">${answers.map(({ answer, index }) => `<button type="button" class="answer-button" data-action="${review ? "c2-review-answer" : "c2-answer"}" data-id="${index}" ${listening && !ui.c2Heard ? "disabled" : ""}><strong lang="en">${escapeHtml(answer)}</strong></button>`).join("")}</div>
    ${ui.c2Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c2Feedback)}</p>` : ""}
    ${ui.c2Attempts >= 2 ? `<button type="button" class="hint-command" data-action="${review ? "c2-review-guided" : "c2-guided"}">Follow the clue · 跟着线索继续</button>` : ""}
  </div>`;
}

function stagePanel(game, ui, helpers) {
  const { escapeHtml, portrait, speechBrowserNote } = helpers;
  const chapter = chapterTwoState(game);
  const path = CHAPTER_TWO_PATHS[game.historyPath] || CHAPTER_TWO_PATHS.independent;
  const card = nextChapterTwoCard(game);
  const stage = chapter.stage;
  const stageCards = CHAPTER_TWO_CARDS.filter(item => item.stage === stage);
  const done = stageCards.filter(item => chapter.clues[item.word]).length;
  const progress = stageCards.length ? `<p class="c2-progress">English clues · 英语线索 ${done} / ${stageCards.length}</p>` : "";
  const has = type => game.buildings.some(item => item.type === type);
  const cityHelp = [["granary", "粮仓", "开场安置居民不花粮食"], ["clinic", "医馆", "回城照料居民不花粮食"],
    ["tower", "哨塔", "先探查并让居民等待时，帮助他们平安归城"],
    ["dock", "渡口", "分队引导时也能运到粮食、打通江路"]];
  const readyNames = cityHelp.filter(([type]) => has(type)).map(([, name]) => name);
  const cityHelpDetails = `<div class="c2-city-help"><span>做决定前，看看建筑怎样帮忙</span><p>✓ 已建好，○ 还没建。没建齐也能继续；回城可用建材补建。第一章定好渡口预案，不等于建好城里的渡口。</p>${cityHelp.map(([type, name, effect]) => `<small class="${has(type) ? "is-ready" : ""}"><strong>${has(type) ? "✓ 已建" : "○ 未建"} · ${name}</strong><em>${effect}</em></small>`).join("")}<button type="button" class="quiet-command" data-action="view" data-view="city">Back to City · 回城补建</button></div>`;
  const chapterLead = game.battle.planVersion === 2 ? `第一章已定下预案，江边居民仍在等待；本章才安排大船载人、小船运粮，实际执行江路救援。${game.battle.plan?.escortReady ? "护送路线准备充分：让居民在安全处等待，也能增加归城保障。" : "护送路线还需在本章补足。"}` : "旧版第一章进行过一次邻村护送；江边仍有居民和物资等待，本章继续安排船桥救援。";
  if (stage === "briefing") return `<div class="quest-content"><p class="c2-help-summary">${chapterLead}</p><div class="quest-person">${portrait(path.portrait, path.person)}<span><strong>${path.person}</strong><small>${path.side}</small></span></div>${dialogue(path.opening, path.translation, ui, escapeHtml)}
    <p class="c2-help-summary">城中已建：${readyNames.join("、") || "暂无"}。其他建筑可回城补建；没建齐也能继续。</p>${progress}
    ${card ? cardView(card, ui, escapeHtml) : `${cityHelpDetails}<p class="task-success">瑄宝已读懂来信。现在决定先为江路做哪一种准备。</p>${options({ ...plans,
      care: [plans.care[0], plans.care[1], has("granary") ? "已建粮仓：不花粮食，居民得到照料" : "未建粮仓：花 1 粮食，居民得到照料"],
      scout: [plans.scout[0], plans.scout[1], has("tower") ? "不耗物资；已有哨塔，之后让居民等待可增加安全保障" : "不耗物资；之后仍需安排安全的护送办法"] },
      "c2-prepare", id => id === "care" && !has("granary") && game.resources.food < 1 || id === "road" && game.resources.material < 1)}`}</div>`;
  if (stage === "village") return `<div class="quest-content">${dialogue("The people are waiting by the river. Can you help us get home?", "村民正在江边等待。瑄宝要先找到安全的通路。", ui, escapeHtml)}${progress}
    ${card ? cardView(card, ui, escapeHtml) : `<p class="task-success">村民说清了情况。瑄宝决定先请他们等待，还是带他们去桥边。</p>${options({ wait: ["Wait in a safe place", "在安全处等待", "先核对船队"], bridge: ["Go to the bridge", "前往桥边", "先查看江路"] }, "c2-village")}`}</div>`;
  if (stage === "ferry") return `<div class="quest-content">${dialogue("The big boat can carry people. The small boat can carry food.", "大船载人，小船载粮。先核对两艘船，再安排顺序。", ui, escapeHtml)}
    <div class="c2-boat-list"><button type="button" data-action="c2-boat" data-id="big">${chapter.boatsSeen.includes("big") ? "✓" : "○"} Big boat · 大船 · People</button><button type="button" data-action="c2-boat" data-id="small">${chapter.boatsSeen.includes("small") ? "✓" : "○"} Small boat · 小船 · Food</button></div>
    ${chapter.boatsSeen.length < 2 ? `<p class="voice-note">点地图或上面的两艘船，确认它们分别运送什么。</p>` : `${progress}${card ? cardView(card, ui, escapeHtml) : `<p class="task-success">船队信息核对好了。瑄宝决定先派哪一艘船。</p>${options({ people: ["Send people first", "先护送居民", "居民可平安归城；粮食可能晚到"], food: ["Send food first", "先送出粮食", "粮食及时抵达；居民还需要安全护送"] }, "c2-priority")}`}`}</div>`;
  if (stage === "command") return `<div class="quest-content">${dialogue(path.response, path.translation, ui, escapeHtml)}${progress}
    ${card ? cardView(card, ui, escapeHtml) : `<p class="task-success">瑄宝掌握了消息。选择一种护送办法，再亲口传达指令。没有哨塔或渡口也可以完成。</p>${options({ ...methods,
      shield: [methods.shield[0], methods.shield[1], "魔力 1 · 保护居民；先让居民等待时还可打通江路"],
      road: [methods.road[0], methods.road[1], "建材 1 · 打通江路；若开场也先修路，粮食能及时抵达"],
      guide: [methods.guide[0], methods.guide[1], has("dock") ? "不耗物资 · 已建渡口：分队也能运粮、打通江路" : "不耗物资 · 未建渡口：不会自动运粮或打通江路"] },
      "c2-method", id => id === "shield" && game.resources.magic < 1 || id === "road" && game.resources.material < 1)}`}</div>`;
  if (stage === "speak") return `<div class="quest-content"><p class="quest-opening">瑄宝已选好办法。请告诉同行的人先派哪艘船。</p><div class="phrase-card"><span lang="en">Send the big boat first.</span><button type="button" class="sound-command" data-action="c2-order-audio">▶ Listen</button></div>
    <p class="voice-note">也可以说 “Send the boat.”。语音识别失败不会阻断故事。</p>${speechBrowserNote("Send the big boat first.")}
    <button type="button" class="mic-command ${ui.listening ? "is-listening" : ""}" data-action="start-speaking">${ui.listening ? "Listening… 点击停止" : "Say your plan · 说出指令"}</button>
    ${ui.c2Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c2Feedback)}</p>` : ""}
    <button type="button" class="hint-command" data-action="c2-order-guided" ${!ui.c2Heard && ui.c2Attempts < 1 ? "disabled" : ""}>Repeat and continue · 跟读后继续</button></div>`;
  if (stage === "record") return `<div class="quest-content">${dialogue(chapter.result.peopleSafe ? "The people are home. We found a safe way." : "The people will wait. We will help them again.", "江路行动结束。瑄宝先记录安全路线，再决定回城后做什么。", ui, escapeHtml)}
    <div class="letter"><span>Route sign · 通路牌</span><p lang="en">A ____ way home.</p></div><form id="chapterTwoWordForm" class="word-form"><label for="chapterTwoWordInput">Write safe · 写下“安全”</label><div class="word-row"><input id="chapterTwoWordInput" name="word" type="text" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="English word"><button type="submit" class="primary-command">Write · 记录</button></div></form>
    <div class="handwriting"><div class="handwriting-head"><span>也可以用手指或笔练写</span><button type="button" class="quiet-command" data-action="clear-pad">Clear · 擦掉</button></div><canvas id="writingPad" width="600" height="180" aria-label="手写练习区"></canvas></div>
    ${ui.c2Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c2Feedback)}</p>` : ""}${ui.c2Attempts >= 2 ? `<button type="button" class="hint-command" data-action="c2-record-guided">Follow the clue · 跟着线索填写</button>` : ""}</div>`;
  const result = chapter.result;
  const summary = result.peopleSafe ? "The people are home." : "Some people still need help.";
  const supplies = result.foodDelivered ? "The food is here." : "The food will come later.";
  const route = result.routeOpen ? "The river road is open." : "The river road still needs work.";
  const chinese = `${result.peopleSafe ? "居民大多平安归城。" : "还有居民需要下一次护送与照料。"}${result.foodDelivered ? "粮食及时抵达。" : "粮食将在下一次行动中运到。"}${result.routeOpen ? "江路已经打通。" : "江路还需要修整。"}`;
  if (stage === "outcome") return `<div class="quest-content"><div class="outcome-english"><p lang="en">${summary} ${supplies} ${route}</p><button type="button" class="sound-command" data-action="story-audio" data-phrase="${summary} ${supplies} ${route}">▶ Listen</button></div><p class="outcome-text">${chinese} ${path.ending}</p><h3>Back in the City · 回城后先做什么？</h3>${options({ ...aftercare, care: [aftercare.care[0], aftercare.care[1], has("clinic") ? "已建医馆：不花粮食，一户居民得到照料或回城" : "未建医馆：花 1 粮食，一户居民得到照料或回城"] }, "c2-aftercare", id => id === "care" && !has("clinic") && game.resources.food < 1 || id === "repair" && game.resources.material < 1)}</div>`;
  const reviewWords = CHAPTER_TWO_NEW_WORDS.map(word => {
    const progress = wordProgress(game, word);
    return `<button type="button" data-action="c2-review" data-word="${word}" ${chapter.reviewed[word] ? "disabled" : ""}><strong lang="en">${word}</strong><small>${chapter.reviewed[word] ? "本章已回访" : `独立 ${progress.independent} · 提示 ${progress.assisted}`}</small></button>`;
  }).join("");
  return `<div class="quest-content">${ui.c2ReviewWord ? `<button type="button" class="back-command" data-action="c2-review-close">← Back to words · 返回词语</button>${cardView(CHAPTER_TWO_CARDS.find(item => item.word === ui.c2ReviewWord), ui, escapeHtml, true)}` :
    `<span class="eyebrow">Chapter Two Complete · 第二章完成</span><h2>A Safe Way Home <small>江上的归路</small></h2><div class="outcome-english"><p lang="en">${summary} ${supplies} ${route}</p></div><p>${chinese} ${path.ending}</p><p class="task-success">同一个词可以换一种方式再练。借提示完成不会算作独立掌握。</p><div class="c2-review-list">${reviewWords}</div><button type="button" class="primary-command full-command" data-action="view" data-view="city">Back to My City · 回到城池</button>`}</div>`;
}

export function renderChapterTwo(game, ui, helpers) {
  const { escapeHtml, bilingualTitle } = helpers;
  const chapter = chapterTwoState(game);
  const [english, chinese] = CHAPTER_TWO_STAGE_TITLES[chapter.stage];
  const showBoats = ["ferry", "command", "speak", "record", "outcome", "done"].includes(chapter.stage);
  return `<section class="scene explore-scene chapter-two-scene" aria-labelledby="chapterTwoTitle"><div class="scene-main"><div class="scene-heading"><div><span class="eyebrow">Chapter Two · 瑄宝改写</span><h1 id="chapterTwoTitle" class="dual-title">${bilingualTitle(english, chinese)}</h1></div><span class="progress-note">${chapter.stage === "done" ? "已完成" : "江上的归路"}</span></div>
    <div class="realm-canvas" role="group" aria-label="江路与小城地图"><div class="realm-home"><strong>${escapeHtml(game.cityName)}</strong></div><span class="c2-map-label c2-village-label">Village · 河岸村落</span><span class="c2-map-label c2-bridge-label">Bridge · 桥</span>
      ${showBoats ? `<button type="button" class="c2-map-boat c2-big-boat" data-action="c2-boat" data-id="big" ${chapter.stage !== "ferry" ? "disabled" : ""}><span>Big boat · 大船 <small>People</small></span></button><button type="button" class="c2-map-boat c2-small-boat" data-action="c2-boat" data-id="small" ${chapter.stage !== "ferry" ? "disabled" : ""}><span>Small boat · 小船 <small>Food</small></span></button>` : ""}
    </div><div class="scene-footer"><p>${chapter.stage === "done" ? "瑄宝的决定已经写入天下纪事。" : "听消息、读线索，再由瑄宝决定大家怎样归城。"}</p><button type="button" class="secondary-command" data-action="view" data-view="city">Back to City · 返回城池</button></div></div>
    <aside class="side-panel quest-panel" aria-label="第二章任务">${stagePanel(game, ui, helpers)}</aside></section>`;
}
