import {
  CHAPTER_THREE_NEW_WORDS, CHAPTER_THREE_PATHS, CHAPTER_THREE_PEOPLE,
  CHAPTER_THREE_PLEDGES, CHAPTER_THREE_STAGE_TITLES, CHAPTER_THREE_STATIONS,
  CHAPTER_THREE_TRIALS,
} from "./chapter-three-content.mjs";
import {
  chapterThreePledge, chapterThreePledgeCosts, chapterThreeSealReadiness,
  chapterThreeState, nextChapterThreeWriting,
} from "./chapter-three-core.mjs?v=40";
import { wordProgress } from "./learning-core.mjs";

const peopleOrder = ["sunquan", "zhouyu", "liu"];
const stationOrder = ["flags", "market", "lookout", "tent"];
const slotNames = { river: ["River", "江面职责"], people: ["People", "居民照料"], city: ["City", "小城自主"] };
const concernNames = { river: "江面秩序", plan: "计划可执行", people: "居民得到照料" };

function listen(phrase, escapeHtml) {
  return `<button type="button" class="sound-command" data-action="story-audio" data-phrase="${escapeHtml(phrase)}">▶ Listen · 听一听</button>`;
}

function progress(chapter) {
  const order = ["explore", "interview", "draft", "trial", "persuade", "write", "seal", "outcome", "done"];
  const index = Math.max(0, order.indexOf(chapter.stage));
  return `<div class="c3-progress"><span>Chapter Three · 第三章</span><div role="progressbar" aria-valuemin="0" aria-valuemax="8" aria-valuenow="${index}" aria-label="第三章进度"><i style="width:${index / 8 * 100}%"></i></div><strong>${chapter.stage === "done" ? "完成" : `第 ${Math.min(index + 1, 8)} / 8 步`}</strong></div>`;
}

function stationButtons(chapter, focus) {
  return `<div class="c3-site-list">${stationOrder.map(id => {
    const station = CHAPTER_THREE_STATIONS[id];
    return `<button type="button" class="c3-site ${chapter.stations[id] ? "is-complete" : ""} ${focus === id ? "is-selected" : ""}" data-action="c3-site" data-id="${id}" aria-label="${station.english} · ${station.name}"><span aria-hidden="true">${station.icon}</span><strong lang="en">${station.english}</strong><small>${station.name} · ${chapter.stations[id] ? "✓ 已取证" : "待调查"}</small></button>`;
  }).join("")}</div>`;
}

function stationTask(station, ui, escapeHtml) {
  const listening = station.mode === "listen";
  return `<div class="c3-task"><span class="eyebrow">Evidence · 证据 ${station.icon} ${station.english}</span><h3>${station.name}</h3><p class="c3-task-intro">${station.intro}</p>
    ${listening ? `<button type="button" class="sound-command" data-action="c3-listen" data-phrase="${escapeHtml(station.phrase)}">▶ Listen · 听消息</button><button type="button" class="text-clue" data-action="c3-read-clue">Read clue · 看文字</button>${ui.c3ClueShown ? `<p class="review-clue" lang="en">${escapeHtml(station.phrase)}</p>` : ""}` : `<div class="letter"><span>${station.person}的记录</span><p lang="en">${escapeHtml(station.phrase)}</p></div>${listen(station.phrase, escapeHtml)}`}
    <p class="task-question" lang="en">${escapeHtml(station.question)}</p>${ui.c3Translation ? `<p class="prompt-translation">${escapeHtml(station.translation)}</p>` : ""}
    <div class="answer-list">${station.options.map((answer, index) => `<button type="button" class="answer-button" data-action="c3-station-answer" data-id="${index}" ${listening && !ui.c3Heard ? "disabled" : ""}><strong lang="en">${escapeHtml(answer)}</strong></button>`).join("")}</div>
    ${ui.c3Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c3Feedback)}</p>` : ""}<button type="button" class="text-clue" data-action="c3-translation">Chinese help · 中文提示</button>
    ${ui.c3Attempts >= 2 ? `<button type="button" class="hint-command" data-action="c3-station-guided">Follow the clue · 跟着线索继续</button>` : ""}</div>`;
}

function evidenceBoard(chapter) {
  return `<section class="c3-evidence-board" aria-label="盟约调查证据"><div class="c3-evidence-heading"><strong>Evidence for the pact</strong><span>带去议事帐的证据</span></div><div class="c3-evidence-list">${stationOrder.map((id, index) => {
    const station = CHAPTER_THREE_STATIONS[id];
    return `<div class="c3-evidence-card ${chapter.stations[id] ? "is-found" : ""}"><b>${index + 1}</b><span><strong>${station.marker}</strong><small>${chapter.stations[id] ? station.fact : "到对应地点听读消息后揭开"}</small></span></div>`;
  }).join("")}</div></section>`;
}

function personButtons(chapter, focus, portrait) {
  return `<div class="c3-person-grid">${peopleOrder.map(id => {
    const person = CHAPTER_THREE_PEOPLE[id];
    return `<button type="button" class="c3-person-card ${focus === id ? "is-selected" : ""} ${chapter.concerns[id] || chapter.persuasive[id] ? "is-complete" : ""}" data-action="c3-person" data-id="${id}">${portrait(id === "zhouyu" ? "general" : "ruler", person.name)}<span><strong>${person.name}</strong><small>${person.side}</small></span></button>`;
  }).join("")}</div>`;
}

function pledgeBoard(game, chapter, escapeHtml, compact = false) {
  return `<div class="c3-board ${compact ? "is-compact" : ""}"><div class="c3-board-title"><span>Three promises · 三方约定</span><small>点卡片调整，签约前可以更换</small></div>${Object.entries(slotNames).map(([slot, [english, chinese]]) => {
    const chosen = chapterThreePledge(game, slot);
    return `<section class="c3-slot" data-drop-slot="${slot}"><h3><span lang="en">${english}</span><small>${chinese}</small></h3><div class="c3-slot-current">${chosen ? `<strong>${chosen.chinese}</strong><small lang="en">${escapeHtml(chosen.english)}</small>` : `<span>Drop a promise here · 拖一张承诺卡到这里</span>`}</div><div class="c3-pledges">${CHAPTER_THREE_PLEDGES[slot].map(item => `<button type="button" draggable="true" class="c3-pledge ${chosen?.id === item.id ? "is-selected" : ""}" data-action="c3-pledge" data-slot="${slot}" data-id="${item.id}" aria-pressed="${chosen?.id === item.id}"><span class="c3-drag-handle" aria-hidden="true">↥</span><strong lang="en">${escapeHtml(item.english)}</strong><span>${item.chinese}</span><small>${item.detail}</small></button>`).join("")}</div></section>`;
  }).join("")}</div>`;
}

function readiness(game) {
  const ready = chapterThreeSealReadiness(game);
  const chapter = game.chapter3;
  const trialDone = chapter?.trialIndex >= CHAPTER_THREE_TRIALS.length;
  const planned = {
    sunquan: ["wu_patrol", "shared_map"].includes(chapter?.pledges?.river),
    zhouyu: Object.values(chapter?.pledges || {}).every(Boolean),
    liu: ["liu_care", "city_food"].includes(chapter?.pledges?.people),
    xuanbao: ["city_voice", "city_repair"].includes(chapter?.pledges?.city),
  };
  const items = [["sunquan", ready.wu, "江面职责与消息通知"], ["zhouyu", ready.zhouyu, "条款与推演都可执行"],
    ["liu", ready.liu, "居民有人照料"], ["xuanbao", ready.city, "小城保留自主"]];
  return `<div class="c3-seals">${items.map(([id, okay, reason]) => {
    const pending = !trialDone && planned[id] && id !== "xuanbao";
    return `<div class="${okay ? "is-ready" : pending ? "is-pending" : ""}"><span class="c3-seal-mark">${okay ? "✓" : pending ? "…" : "?"}</span><strong>${id === "xuanbao" ? "瑄宝" : CHAPTER_THREE_PEOPLE[id].name}</strong><small>${okay ? "愿意盖印" : pending ? "条款已回应，待推演" : "仍有顾虑"} · ${reason}</small></div>`;
  }).join("")}</div>`;
}

function panel(game, ui, helpers) {
  const { escapeHtml, portrait, speechBrowserNote } = helpers;
  const chapter = chapterThreeState(game);
  const path = CHAPTER_THREE_PATHS[game.historyPath] || CHAPTER_THREE_PATHS.independent;
  const stage = chapter.stage;
  if (stage === "legacy") return `<div class="quest-content"><p>这台设备保存着旧版第三章记录。新版水寨与盟约桌已准备好；可在“天下纪事”选择第三章练习重玩或改写主线。原记录仍保留。</p><button type="button" class="primary-command" data-action="view" data-view="chronicle">Open Story · 查看天下纪事</button></div>`;
  if (stage === "explore") {
    const focus = ui.c3Focus && CHAPTER_THREE_STATIONS[ui.c3Focus] ? ui.c3Focus : null;
    const found = Object.keys(chapter.stations).length;
    return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part One · 第一段</span><h2>Find the missing promise <small>找出盟约缺的是什么</small></h2><div class="story-dialogue"><p lang="en">${escapeHtml(path.opening)}</p>${listen(path.opening, escapeHtml)}<button type="button" class="text-clue" data-action="c3-translation">Chinese help · 中文提示</button>${ui.c3Translation ? `<p class="story-translation">${escapeHtml(path.translation)}</p>` : ""}</div><p class="c3-instruction">孙权、刘备阵营和瑄宝都想守护居民，却还没有共同条款。去四处找证据，弄清江面、居民、传讯和责任各缺了什么。</p>${stationButtons(chapter, focus)}<p class="c3-count">Evidence found · 已找到 ${found} / 4</p>${focus && !chapter.stations[focus] ? stationTask(CHAPTER_THREE_STATIONS[focus], ui, escapeHtml) : `<p class="task-success">${found === 4 ? "四条证据已齐，带去议事帐问清三方诉求。" : "选一处地点，读或听与盟约有关的线索。"}</p>`}${evidenceBoard(chapter)}</div>`;
  }
  if (stage === "interview") {
    const focus = ui.c3Focus && CHAPTER_THREE_PEOPLE[ui.c3Focus] ? ui.c3Focus : null;
    const person = CHAPTER_THREE_PEOPLE[focus];
    const asked = chapter.questions[focus] || {};
    const latest = ui.c3LastQuestion?.person === focus ? ui.c3LastQuestion.topic : null;
    const linked = focus === "sunquan" ? ["flags"] : focus === "zhouyu" ? ["lookout", "tent"] : ["market"];
    return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part One · 第一段</span><h2>Ask and listen <small>带着证据问三方</small></h2><p class="c3-instruction">四处调查得到的事实会帮助瑄宝提问。每人问两个与自己职责相关的问题，再确认他最关心的盟约条件。</p>${personButtons(chapter, focus, portrait)}${focus ? `<div class="c3-task"><h3>${person.name} · ${person.side}</h3><div class="c3-linked-facts">${linked.map(id => `<p><span>${CHAPTER_THREE_STATIONS[id].marker}</span>${CHAPTER_THREE_STATIONS[id].fact}</p>`).join("")}</div>${Object.entries(person.ask).map(([topic, [en, zh]]) => `<button type="button" class="c3-question ${asked[topic] ? "is-complete" : ""}" data-action="c3-ask" data-id="${topic}" ${asked[topic] ? "disabled" : ""}><strong lang="en">${en}</strong><small>${zh}</small></button>`).join("")}${latest ? `<div class="story-dialogue"><p lang="en">${escapeHtml(person.ask[latest][2])}</p>${listen(person.ask[latest][2], escapeHtml)}${ui.c3Translation ? `<p class="story-translation">${person.ask[latest][3]}</p>` : ""}</div>` : ""}${asked.river && asked.people && !chapter.concerns[focus] ? `<p>Now choose the main concern · 现在选他最关心的事</p><div class="c3-concerns">${Object.entries(concernNames).map(([id, name]) => `<button type="button" data-action="c3-concern" data-id="${id}">${name}</button>`).join("")}</div>` : ""}${chapter.concerns[focus] ? `<p class="task-success">已听清：${person.concernName}。可以继续问下一位。</p>` : ""}${ui.c3Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c3Feedback)}</p>` : ""}<button type="button" class="text-clue" data-action="c3-translation">Chinese help · 中文提示</button></div>` : evidenceBoard(chapter)}</div>`;
  }
  if (stage === "draft") {
    const complete = Object.values(chapter.pledges).every(Boolean);
    return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Two · 第二段</span><h2>Build the promise <small>亲手摆好盟约</small></h2><p class="c3-instruction">江面、居民、小城各选一张承诺卡。点卡片直接放入；也可拖卡片右上角的箭头到对应盟约格。签约前不扣物资。</p>${pledgeBoard(game, chapter, escapeHtml)}${readiness(game)}${complete && !chapter.draftClue ? `<div class="c3-task"><p lang="en">Choose a plan for every team.</p>${listen("Choose a plan for every team.", escapeHtml)}<p class="task-question" lang="en">What do we choose?</p><div class="answer-list"><button type="button" class="answer-button" data-action="c3-draft-answer" data-id="0">A plan</button><button type="button" class="answer-button" data-action="c3-draft-answer" data-id="1">A flag</button></div>${ui.c3Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c3Feedback)}</p>` : ""}${ui.c3Attempts >= 2 ? `<button type="button" class="hint-command" data-action="c3-draft-guided">Follow the clue · 跟着线索继续</button>` : ""}</div>` : ""}<button type="button" class="primary-command full-command" data-action="c3-advance-draft" ${!chapter.draftClue ? "disabled" : ""}>Try the plan · 开始沙盘推演</button></div>`;
  }
  if (stage === "trial") {
    const trial = CHAPTER_THREE_TRIALS[chapter.trialIndex];
    const clueDone = chapter.trialClues[chapter.trialIndex];
    const actions = chapter.trialIndex === 0 ? [["share_all", "Tell every team", "通知三方"], ["tell_wu", "Tell Wu only", "只通知江东"], ["wait", "Wait for the fog", "先不报信"]] :
      [["west_notify", "Use west; tell the teams", "改用西侧并通知各方"], ["west_only", "Use west only", "只改西侧路线"], ["east", "Keep the east road", "仍走东侧"]];
    return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Two · 第二段 · ${chapter.trialIndex + 1} / 2</span><h2>${trial.name} <small>用沙盘试一试</small></h2><div class="c3-mini-map"><span>WEST · 西</span><span>RIVER · 江</span><span>EAST · 东</span></div><div class="story-dialogue"><p lang="en">${escapeHtml(trial.english)}</p><button type="button" class="sound-command" data-action="c3-listen" data-phrase="${escapeHtml(trial.english)}">▶ Listen · 听信使</button><button type="button" class="text-clue" data-action="c3-read-clue">Read clue · 看文字</button>${ui.c3ClueShown ? `<p class="review-clue" lang="en">${escapeHtml(trial.english)}</p>` : ""}${ui.c3Translation ? `<p class="story-translation">${trial.translation}</p>` : ""}</div>${!clueDone ? `<p class="task-question" lang="en">${trial.question}</p><div class="answer-list">${trial.options.map((answer, index) => `<button type="button" class="answer-button" data-action="c3-trial-answer" data-id="${index}" ${!ui.c3Heard ? "disabled" : ""}><strong lang="en">${answer}</strong></button>`).join("")}</div>${ui.c3Attempts >= 2 ? `<button type="button" class="hint-command" data-action="c3-trial-guided">Follow the clue · 跟着线索继续</button>` : ""}` : `<p class="task-success">消息听明白了。现在修改沙盘安排。</p><div class="decision-list">${actions.map(([id, en, zh]) => `<button type="button" class="decision-button" data-action="c3-trial-action" data-id="${id}"><strong lang="en">${en}</strong><span>${zh}</span></button>`).join("")}</div>`}${chapter.trialFeedback || ui.c3Feedback ? `<p class="task-feedback" role="status">${escapeHtml(chapter.trialFeedback || ui.c3Feedback)}</p>` : ""}<button type="button" class="text-clue" data-action="c3-translation">Chinese help · 中文提示</button><details class="c3-edit-pact"><summary>Edit promises · 修改承诺卡</summary>${pledgeBoard(game, chapter, escapeHtml, true)}</details></div>`;
  }
  if (stage === "persuade") {
    const focus = ui.c3Focus && CHAPTER_THREE_PEOPLE[ui.c3Focus] ? ui.c3Focus : null;
    const person = CHAPTER_THREE_PEOPLE[focus];
    return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Three · 第三段</span><h2>Talk to each team <small>逐一说服</small></h2><p class="c3-instruction">请选择人物，听他的回应，再向他说明一项具体承诺。三方分别保留自己的立场。</p>${personButtons(chapter, focus, portrait)}${readiness(game)}${focus && !chapter.persuasive[focus] ? `<div class="c3-task"><h3>${person.name}在听瑄宝说话</h3><div class="phrase-card"><span lang="en">${escapeHtml(person.speech)}</span><button type="button" class="sound-command" data-action="c3-speech-audio">▶ Listen</button></div>${speechBrowserNote(person.speech)}<button type="button" class="mic-command ${ui.listening ? "is-listening" : ""}" data-action="start-speaking">${ui.listening ? "Listening… 点击停止" : "Say it · 试着说"}</button><button type="button" class="hint-command" data-action="c3-speech-guided" ${!ui.c3Heard && ui.c3Attempts < 1 ? "disabled" : ""}>Repeat and continue · 跟读后继续</button>${ui.c3Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c3Feedback)}</p>` : ""}</div>` : `<p class="task-success">${focus ? "这位人物已听到瑄宝的提议。继续找其他人。" : "请选择一位人物，逐一商议。"}</p>`}<details class="c3-edit-pact"><summary>Edit promises · 根据回应修改盟约</summary>${pledgeBoard(game, chapter, escapeHtml, true)}</details></div>`;
  }
  if (stage === "write") {
    const task = nextChapterThreeWriting(game);
    const written = Object.keys(chapter.writing).length;
    return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Three · 第三段</span><h2>Write the pact <small>写下三条短约定</small></h2><p>Written · 已写 ${written} / 3</p><div class="letter"><span>Pact note · 盟约草稿</span><p lang="en">${task.phrase}</p></div>${listen(task.phrase.replace("____", task.word), escapeHtml)}<form id="chapterThreeWordForm" class="word-form"><label for="chapterThreeWordInput">Write the missing word · 写出空缺的英文词</label><div class="word-row"><input id="chapterThreeWordInput" name="word" type="text" maxlength="16" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="English word"><button type="submit" class="primary-command">Write · 写入</button></div></form><button type="button" class="text-clue" data-action="c3-translation">Chinese help · 中文提示</button>${ui.c3Translation ? `<p class="prompt-translation">${task.chinese}</p>` : ""}${ui.c3Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c3Feedback)}</p>` : ""}${ui.c3Attempts >= 2 ? `<button type="button" class="hint-command" data-action="c3-write-guided">Follow the clue · 跟着线索填写</button>` : ""}<div class="c3-written">${["share", "guard", "promise"].map(word => `<span>${chapter.writing[word] ? "✓" : "○"} ${word}</span>`).join("")}</div></div>`;
  }
  if (stage === "seal") {
    const costs = chapterThreePledgeCosts(game);
    const affordable = Object.entries(costs).every(([resource, amount]) => game.resources[resource] >= amount);
    const cityReady = chapterThreeSealReadiness(game).city;
    return `<div class="quest-content">${progress(chapter)}<h2>Check every promise <small>看清条款再盖印</small></h2>${readiness(game)}<div class="c3-costs">签约才扣：粮食 ${costs.food} · 建材 ${costs.material} · 魔力 ${costs.magic}</div>${!affordable || !cityReady ? `<p class="task-feedback">${!affordable ? "物资不足，可以调整承诺卡。" : "小城自主仍需写进条款。"}也可以发表独立守护声明。</p>` : ""}<details class="c3-edit-pact"><summary>Edit promises · 修改承诺卡</summary>${pledgeBoard(game, chapter, escapeHtml, true)}</details><div class="c3-guest"><p lang="en">Can Zhao Yun join us for one day?</p>${listen("Can Zhao Yun join us for one day?", escapeHtml)}<small>只邀请自愿临时同行；江东和刘备阵营仍独立。</small><div class="answer-list"><button type="button" class="answer-button ${chapter.guestInvited ? "is-selected" : ""}" data-action="c3-guest-choice" data-id="zhaoyun">Invite Zhao Yun · 邀请赵云</button><button type="button" class="answer-button" data-action="c3-guest-choice" data-id="sunquan">Invite Sun Quan · 邀请孙权</button><button type="button" class="answer-button ${!chapter.guestInvited ? "is-selected" : ""}" data-action="c3-guest-choice" data-id="none">Not now · 暂不邀请</button></div>${ui.c3Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c3Feedback)}</p>` : ""}</div><div class="decision-list"><button type="button" class="decision-button" data-action="c3-seal" data-id="sign" ${!affordable || !cityReady ? "disabled" : ""}><strong lang="en">Ask for the seals</strong><span>请各方按当前条款盖印</span><small>根据三方顾虑，形成完整或暂行约定</small></button><button type="button" class="decision-button" data-action="c3-seal" data-id="independent"><strong lang="en">Keep our own promise</strong><span>发表独立守护声明</span><small>不花物资 · 小城城防 +1，后续仍可谈判</small></button></div></div>`;
  }
  const result = chapter.result || {};
  const kindText = { full: "三方民生盟约", provisional: "暂行约定", independent: "独立守护声明" }[result.kind] || "江东盟约";
  const english = { full: "We can work together.", provisional: "We can talk again.", independent: "Our city keeps its promise." }[result.kind] || "Our promise is ready.";
  const summary = result.kind === "full" ? "江东和刘备阵营都接受了民生条款，瑄宝的小城保留自主。" :
    result.kind === "provisional" ? "一方同意先试行，另一方仍有顾虑；瑄宝还可以继续商议。" :
      "瑄宝先以自己的小城守护居民，保留之后再谈的机会。";
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">${stage === "done" ? "Chapter Three Complete · 第三章完成" : "The pact is ready · 盟约结果"}</span><h2>${kindText}</h2>${helpers.careNotice || ""}<div class="outcome-english"><p lang="en">${english}</p>${listen(english, escapeHtml)}</div><p class="outcome-text">${summary}${result.guest ? "赵云自愿临时同行，仍属于刘备阵营。" : ""}</p><div class="c3-result-grid"><span>${result.signedWu ? "✓" : "○"} 江东</span><span>${result.signedLiu ? "✓" : "○"} 刘备阵营</span><span>✓ 瑄宝独立小城</span></div>${stage === "outcome" ? `<h3>What comes first? · 回城先做什么？</h3><div class="decision-list">${[["news", "Share the news", "共享消息"], ["people", "Care for the people", "照顾居民"], ["city", "Guard our city", "守护小城"]].map(([id, en, zh]) => `<button type="button" class="decision-button" data-action="c3-finish" data-id="${id}"><strong lang="en">${en}</strong><span>${zh}</span><small>${id !== "people" ? "记录下一章优先方向" : helpers.isPractice ? "练习重玩，主线户数不变" : "主城居民 +1 户"}</small></button>`).join("")}</div>` : `<p class="task-success">主城有足够多的居民，才能帮助瑄宝统一天下。</p><button type="button" class="primary-command full-command" data-action="view" data-view="city">Back to My City · 回到城池</button><h3>Word visit · 换个场景再听</h3><div class="c3-review">${CHAPTER_THREE_NEW_WORDS.map(word => { const progress = wordProgress(game, word); return `<button type="button" data-action="c3-review" data-id="${word}" ${chapter.reviewed[word] ? "disabled" : ""}><strong lang="en">${word}</strong><small>${chapter.reviewed[word] ? "本章已回访" : `独立 ${progress.independent} · 提示 ${progress.assisted}`}</small></button>`; }).join("")}</div>`}</div>`;
}

export function renderChapterThree(game, ui, helpers) {
  const { escapeHtml, bilingualTitle, portrait } = helpers;
  const chapter = chapterThreeState(game);
  const [english, chinese] = CHAPTER_THREE_STAGE_TITLES[chapter.stage];
  const mission = {
    explore: ["The pact has a missing piece", "找出三方尚未说清的责任"],
    interview: ["Three voices, three concerns", "带着证据听清每个人的想法"],
    draft: ["Place the promises", "把江面、居民和小城写进盟约"],
    trial: ["Try before you sign", "让盟约经得起江路变化"],
    persuade: ["Talk to each leader", "用具体承诺争取信任"],
    write: ["Words become a promise", "把商量好的事写下来"],
    seal: ["Every seal has a reason", "看清立场，再决定是否签约"],
    outcome: ["A new page for Liana", "把三方选择记进天下纪事"],
    done: ["Our story continues", "下一章仍由瑄宝决定"],
    legacy: ["The story continues", "旧版记录已保留"],
  }[chapter.stage];
  return `<section class="chapter-three-scene" aria-labelledby="chapterThreeTitle"><div class="c3-world is-${chapter.stage}" role="group" aria-label="江东水寨与盟约桌"><div class="c3-scene-heading"><span class="eyebrow">Chapter Three · 瑄宝原创改写</span><h1 id="chapterThreeTitle" class="dual-title">${bilingualTitle(english, chinese)}</h1></div><div class="c3-world-label"><span aria-hidden="true">盟</span><strong>江东水寨</strong><small>JIANGDONG RIVER CAMP</small></div><div class="c3-mission-card"><small lang="en">${mission[0]}</small><strong>${mission[1]}</strong></div><div class="c3-faction-rail" aria-label="在场的三方"><div>${portrait("ruler", "孙权")}<span><strong>孙权</strong><small>江东</small></span></div><div>${portrait("ruler", "刘备")}<span><strong>刘备</strong><small>刘备阵营</small></span></div><div>${portrait("villager", "瑄宝")}<span><strong>瑄宝</strong><small>独立小城</small></span></div></div>${chapter.stage === "explore" ? `<div class="c3-map-sites">${stationButtons(chapter, ui.c3Focus)}</div>` : ""}<div class="c3-scene-footer"><span>史实背景：孙权江东势力与刘备阵营各有立场；盟约由瑄宝改写。</span><button type="button" data-action="view" data-view="city">Back to City · 返回城池</button></div></div><aside class="c3-panel" aria-label="第三章任务">${panel(game, ui, helpers)}</aside></section>`;
}
