import { CHAPTER_FOUR_NEW_WORDS, CHAPTER_FOUR_REPORTS, CHAPTER_FOUR_REVIEW_PHRASES, CHAPTER_FOUR_STAGE_TITLES } from "./chapter-four-content.mjs";
import { chapterFourState } from "./chapter-four-core.mjs?v=40";
import { wordProgress } from "./learning-core.mjs?v=42";

const stages = ["council", "prepare", "borrow", "fire", "speak", "write", "outcome", "done"];

function audio(phrase, escapeHtml, action = "story-audio") {
  return `<button type="button" class="sound-command" data-action="${action}" data-phrase="${escapeHtml(phrase)}">▶ Listen · 听一听</button>`;
}

function progress(chapter) {
  const index = Math.max(0, stages.indexOf(chapter.stage));
  return `<div class="c4-progress"><span>Chapter Four · 第四章</span><div role="progressbar" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${index}" aria-label="第四章进度"><i style="width:${index / 7 * 100}%"></i></div><strong>${chapter.stage === "done" ? "完成" : `${index + 1} / 7`}</strong></div>`;
}

function choice(action, id, english, chinese, detail = "", disabled = false) {
  return `<button type="button" class="c4-choice" data-action="${action}" data-id="${id}" ${disabled ? "disabled" : ""}><strong lang="en">${english}</strong><span>${chinese}</span>${detail ? `<small>${detail}</small>` : ""}</button>`;
}

function help(ui, escapeHtml) {
  return `${ui.c4Translation ? `<p class="c4-help">${escapeHtml(ui.c4Translation)}</p>` : ""}${ui.c4Feedback ? `<p class="task-feedback" role="status">${escapeHtml(ui.c4Feedback)}</p>` : ""}`;
}

function council(game, ui, helpers) {
  const { escapeHtml, portrait } = helpers;
  const chapter = chapterFourState(game);
  const focus = CHAPTER_FOUR_REPORTS[ui.c4Focus] ? ui.c4Focus : null;
  const report = CHAPTER_FOUR_REPORTS[focus];
  const found = Object.keys(chapter.reports).length;
  const path = game.historyPath === "parley" ? "瑄宝曾与曹操一方谈过百姓通路；今天她决定率自己的队伍与孙刘联盟并肩迎战。" :
    game.chapter3?.result?.kind === "independent" ? "瑄宝保留小城自主，亲自决定怎样与孙刘两方协同。" :
      "江东与刘备阵营已有合作基础，瑄宝带着自己的船队来参加议事。";
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part One · 战前议事</span><h2>瑄宝献计 <small>Liana's Arrow Plan</small></h2>
    <div class="c4-dialogue">${portrait("general", "周瑜")}<p><strong>周瑜：</strong>联军箭矢不足。江边有普通船只，雾也渐渐起来了。瑄宝，你有什么办法？</p></div>
    <p class="c4-story">${path}</p><p class="c4-instruction">查看风、雾、现有船只和军需，再由瑄宝提出草船借箭。点报告可读、可听；中文帮助随时可看。</p>
    <div class="c4-report-grid">${Object.entries(CHAPTER_FOUR_REPORTS).map(([id, item]) => choice("c4-report", id, item.phrase.split(" ").slice(0, 3).join(" "), `${item.icon} ${item.name}`, chapter.reports[id] ? "✓ 已记入计划" : item.mode === "listen" ? "先听报告" : "读现场记录")).join("")}</div>
    ${report ? `<div class="c4-task"><h3>${report.icon} ${report.name}</h3>${report.mode === "listen" ? `${audio(report.phrase, escapeHtml, "c4-audio")}${ui.c4Heard ? `<p lang="en">${escapeHtml(report.phrase)}</p>` : `<p>先听，再把消息记入计划。</p>`}` : `<p lang="en">${escapeHtml(report.phrase)}</p>${audio(report.phrase, escapeHtml)}`}
      <button type="button" class="text-clue" data-action="c4-translation" data-text="${escapeHtml(report.translation)}">Chinese help · 中文提示</button>${help(ui, escapeHtml)}
      <button type="button" class="primary-command" data-action="c4-confirm-report" ${chapter.reports[focus] || report.mode === "listen" && !ui.c4Heard ? "disabled" : ""}>Use this clue · 记入计划</button></div>` : ""}
    <p class="c4-count">已看现场消息 ${found} / 4</p>
    <button type="button" class="primary-command c4-full" data-action="c4-propose" ${found < 4 ? "disabled" : ""}>Propose the grass ships · 瑄宝提出草船借箭</button></div>`;
}

function prepare(game, ui, helpers) {
  const { escapeHtml, portrait } = helpers;
  const chapter = chapterFourState(game);
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Two · 献计之后</span><h2>把普通船备成草船 <small>Prepare the Grass Ships</small></h2>
    <div class="c4-dialogue">${portrait("ruler", "瑄宝")}<p><strong>瑄宝：</strong>我有办法！把草束绑在船两侧，借江雾靠近曹军，接到箭后由我带队返航。</p></div>
    <div class="c4-dialogue">${portrait("general", "周瑜")}<p><strong>周瑜：</strong>计策由你提出，江东调两艘船和草束给你。船队由你指挥。</p></div>
    <div class="c4-dialogue">${portrait("sage", "诸葛亮")}<p><strong>诸葛亮：</strong>请先约好返航信号，雾中每艘船都要听得见。</p></div>
    <div class="c4-task"><p lang="en">Make the grass ships ready.</p>${audio("Make the grass ships ready.", escapeHtml)}
      <p>画面上现在还是普通船。点下方按钮后，瑄宝亲手选船、绑草束，江面才会出现草船。准备不耗城池物资。</p>
      <button type="button" class="primary-command c4-full" data-action="c4-prepare">Prepare the grass ships · 准备草船</button>${help(ui, escapeHtml)}</div>
    <p class="c4-story">《三国演义》的草船借箭计策归于诸葛亮；本章由瑄宝提出并执行，是游戏的原创改写。</p></div>`;
}

function borrow(game, ui, helpers) {
  const { escapeHtml } = helpers;
  const chapter = chapterFourState(game);
  const step = chapter.borrowStep;
  const phrase = ["Move the grass boats.", "Turn the ships.", "The ships carry arrows.", "Send the ships back on the west road."][step];
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Two · 雾中借箭</span><h2>瑄宝率草船出发 <small>Grass Ships in Fog</small></h2>
    <p class="c4-instruction">亲自安排草船航线、转向、承箭和返航。每走一步，3D 江面上的船位和箭束都会改变。</p>
    <div class="c4-status"><span>草船位置：${chapter.route === "left" ? "近岸左路" : chapter.route === "right" ? "江心右路" : "待选航道"}</span><span>箭束：${chapter.arrows}</span><span>船队需修整：${chapter.wear}</span><span>魔力：${game.resources.magic}</span></div>
    <div class="c4-task"><p lang="en">${phrase}</p>${audio(phrase, escapeHtml, "c4-audio")}
    ${step === 0 ? `<p>左路较稳，预计得到 2 束箭；右路更靠近曹军，预计得到 3 束箭，可能让船队需要修整。</p><div class="c4-choices">${choice("c4-route", "left", "Move left", "走近岸左路", "稳妥 · 预计 2 束箭")}${choice("c4-route", "right", "Move right", "走江心右路", "箭较多 · 可能需修整")}</div>` : ""}
    ${step === 1 ? `<p>观察${chapter.route === "left" ? "右" : "左"}侧返航路。转向可多承一束箭，但船队多一项修整；保持原向则更稳。</p><div class="c4-choices">${choice("c4-turn", "turn", "Turn the ships", "转向草船", "+1 箭束 · 修整 +1")}${choice("c4-hold", "hold", "Hold the line", "保持原向", "当前箭束 · 不增加修整")}</div>` : ""}
    ${step === 2 ? `<p>船队已经排好。向前一步进入承箭位置，再观察所得箭束。</p>${choice("c4-advance", "move", "Move the ships", "带草船向前", "曹军会作出反应")}` : ""}
    ${step === 3 ? `<p>已带回的箭足够继续作战。现在可稳妥返航，也可多留一步再取得 1 束箭；后者会让船队多一项修整任务。</p><div class="c4-choices">${choice("c4-return", "safe", "Go back now", "现在返航", "保住船队 · 当前箭束")}${choice("c4-return", "extra", "One more arrow", "再取一束箭", "+1 箭束 · 修整 +1")}</div>` : ""}
    ${[1, 2].includes(step) && !chapter.iceUsed ? `<button type="button" class="secondary-command" data-action="c4-ice" ${game.resources.magic < 1 ? "disabled" : ""}>Ice trail · 留冰晶航迹（魔力 1，可减少航行损耗）</button>` : ""}
    <button type="button" class="text-clue" data-action="c4-translation" data-text="先看船位与箭束，再选择行动；英语句子可以反复听。">Chinese help · 中文提示</button>${help(ui, escapeHtml)}</div>
    <p class="c4-story">瑄宝提出并执行借箭；诸葛亮协助推敲返航办法，周瑜调配船只。草船借箭在《三国演义》中由诸葛亮提出，这里是瑄宝原创改写。</p></div>`;
}

function fire(game, ui, helpers) {
  const { escapeHtml, portrait } = helpers;
  const chapter = chapterFourState(game);
  const step = chapter.fireStep;
  const phrase = step === 0 ? "The fire ships are ready. Guard our team." : step === 1 ? "Send the signal. We work together." : "Move back through the smoke.";
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Three · 赤壁江火</span><h2>与孙刘联盟并肩获胜 <small>Fire on the River</small></h2>
    <div class="c4-dialogue">${portrait("general", "周瑜")}<p><strong>周瑜：</strong>黄盖的火船已经就位。瑄宝，江上的缺口和侧翼联络交给你。</p></div>
    <p class="c4-instruction">黄盖执行火攻。瑄宝决定自己船队的行动顺序、怎样利用借来的箭，并亲手安排撤离。</p>
    <div class="c4-status"><span>借回箭束：${chapter.arrows}</span><span>优先行动：${chapter.fireOrder === "open" ? "打开航道" : chapter.fireOrder === "flank" ? "稳住侧翼" : "待决定"}</span><span>魔力：${game.resources.magic}</span></div>
    <div class="c4-task"><p lang="en">${phrase}</p>${audio(phrase, escapeHtml, "c4-audio")}
    ${step === 0 ? `<p>两项任务都要完成，但先后顺序会影响哪一方得到更及时的帮助。</p><div class="c4-choices">${choice("c4-fire-order", "open", "Open the way", "先打开黄盖火船航道", "江东配合更快")}${choice("c4-fire-order", "flank", "Guard our team", "先稳住刘备阵营侧翼", "刘备队伍更快就位")}</div>` : ""}
    ${step === 1 ? `<p>剩下的方向需要瑄宝补上。可用 1 束借来的箭掩护队伍，或发送信号让两方同时调整。</p><div class="c4-choices">${choice("c4-fire-support", "arrows", "Use the arrows", "用 1 束箭掩护", "第四章箭束 -1")}${choice("c4-fire-support", "signal", "Send the signal", "传讯给两方", "不耗物资")}</div>` : ""}
    ${step === 2 ? `<p>黄盖火攻奏效。烟雾改变了返航视线，瑄宝必须带自己的队伍离开。</p><div class="c4-choices">${choice("c4-fire-finish", "guide", "Guide the ships back", "凭船位和信号引导撤离", "不耗物资")}${choice("c4-fire-finish", "shield", "Make an ice shield", "用冰幕掩护撤离", "魔力 -1 · 减少修整", game.resources.magic < 1)}</div>` : ""}
    <button type="button" class="text-clue" data-action="c4-translation" data-text="先看江面火船、烟雾与己方船位。所有路线都能与联盟获胜，但付出的代价不同。">Chinese help · 中文提示</button>${help(ui, escapeHtml)}</div></div>`;
}

function speak(game, ui, helpers) {
  const { escapeHtml, speechBrowserNote } = helpers;
  return `<div class="quest-content">${progress(chapterFourState(game))}<span class="eyebrow">Part Four · 战后传讯</span><h2>把胜利消息传出去 <small>Send the Signal</small></h2>
    <p>瑄宝亲自向两方报告：“信号已送达，我们一起获胜。”说一句短指令，随后写航行记录。</p>
    <div class="c4-task"><p class="speech-target" lang="en">Send the signal.</p>${audio("Send the signal.", escapeHtml)}
      <button type="button" class="mic-command" data-action="start-speaking">Speak · 说出指令</button>
      <button type="button" class="hint-command" data-action="c4-speech-guided">Follow the clue · 跟读继续</button>
      ${speechBrowserNote("Send the signal.")}</div></div>`;
}

function write(game, ui, helpers) {
  const { escapeHtml } = helpers;
  const chapter = chapterFourState(game);
  const word = chapter.writing.arrow ? "fire" : "arrow";
  const phrase = word === "arrow" ? "We brought back the arrows." : "The fire ships moved together.";
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Part Four · 航行记录</span><h2>写下这次行动 <small>The Captain's Log</small></h2>
    <p>瑄宝先记录借箭，再记录火攻。每次只写一个词；这份记录会进入她的英语学习进度。</p>
    <div class="c4-task"><p lang="en">${phrase}</p>${audio(phrase, escapeHtml)}
      <form id="chapterFourWordForm"><label for="chapterFourWordInput">${word === "arrow" ? "写下“箭”的英文" : "写下“火”的英文"}</label><input id="chapterFourWordInput" name="word" type="text" lang="en-US" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" required><button type="submit" class="primary-command">Write · 写入记录</button></form>
      <button type="button" class="text-clue" data-action="c4-translation" data-text="${word === "arrow" ? "箭的英文是 arrow。" : "火的英文是 fire。"}">Chinese help · 中文提示</button>${help(ui, escapeHtml)}
      ${ui.c4Attempts >= 2 ? `<button type="button" class="hint-command" data-action="c4-write-guided">Follow the clue · 跟着线索写</button>` : ""}</div></div>`;
}

function outcome(game, helpers) {
  const { portrait } = helpers;
  const chapter = chapterFourState(game);
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Victory · 赤壁同胜</span><h2>瑄宝与孙刘联盟共同获胜 <small>Victory at Red Cliffs</small></h2>
    <div class="c4-dialogue">${portrait("ruler", "瑄宝")}<p>瑄宝提出草船借箭，亲自率队带回箭束；火攻时打开航道、协调侧翼。周瑜统筹江东，黄盖执行火攻，刘备阵营并肩作战。</p></div>
    <div class="c4-status"><span>借回箭束：${chapter.arrows + (chapter.fireSupport === "arrows" ? 1 : 0)}</span><span>余下箭束：${chapter.arrows}</span><span>船队修整事项：${chapter.result.repair}</span><span>先帮：${chapter.fireOrder === "open" ? "黄盖火船" : "刘备阵营"}</span></div>
    <p>曹操一方退兵。瑄宝的小城仍然独立；各方会记得她的贡献。先选一件战后事务，之后可回城经营。</p>
    <div class="c4-choices">${choice("c4-aftercare", "repair", "Repair the ships", "修整船队", chapter.result.cityDamage ? "修复本章造成的城池损伤" : "预先加固城池通路 +1")}${choice("c4-aftercare", "people", "Help the people", "照顾居民", helpers.isPractice ? "练习重玩，主线户数和信任不变" : "主城居民 +1 户 · 城池信任 +1")}${choice("c4-aftercare", "supply", "Get supplies", "补充物资", "建材 +1")}</div></div>`;
}

function done(game, helpers) {
  const { escapeHtml } = helpers;
  const chapter = chapterFourState(game);
  return `<div class="quest-content">${progress(chapter)}<span class="eyebrow">Chapter Four Complete · 第四章完成</span><h2>赤壁之后，故事继续 <small>Our Story Goes On</small></h2><button class="primary-command" data-action="start-chapter5">Chapter Five · 前往南郡</button>
    ${helpers.careNotice || ""}
    <p>瑄宝与孙刘联盟共同获胜。可以回城经营、在天下纪事查看来源与决定，或换一个情境听读本章英语词。</p>
    <div class="c4-review">${CHAPTER_FOUR_NEW_WORDS.map(word => { const count = wordProgress(game, word).independent || 0; return `<button type="button" data-action="c4-review" data-id="${word}" ${chapter.reviewed[word] ? "disabled" : ""}><strong lang="en">${word}</strong><small lang="en">${CHAPTER_FOUR_REVIEW_PHRASES[word]}</small><small>${chapter.reviewed[word] ? "✓ 已回访" : `独立 ${count} 次 · 听新句`}</small></button>`; }).join("")}</div>
    <button type="button" class="primary-command" data-action="view" data-view="city">Back to My City · 回到城池</button><button type="button" class="secondary-command" data-action="view" data-view="chronicle">Our Story · 看天下纪事</button>
    <p class="c4-source">《三国演义》中诸葛亮提出草船借箭；本游戏由瑄宝提出并执行，属于原创改写。孙刘联合抗曹与黄盖火攻属于史实背景。</p></div>`;
}

export function renderChapterFour(game, ui, helpers) {
  const chapter = chapterFourState(game);
  const [english, chinese] = CHAPTER_FOUR_STAGE_TITLES[chapter.stage] || CHAPTER_FOUR_STAGE_TITLES.council;
  const content = chapter.stage === "council" ? council(game, ui, helpers) : chapter.stage === "prepare" ? prepare(game, ui, helpers) : chapter.stage === "borrow" ? borrow(game, ui, helpers) :
    chapter.stage === "fire" ? fire(game, ui, helpers) : chapter.stage === "speak" ? speak(game, ui, helpers) :
      chapter.stage === "write" ? write(game, ui, helpers) : chapter.stage === "outcome" ? outcome(game, helpers) : done(game, helpers);
  return `<section class="chapter-four-scene" aria-label="第四章 赤壁借箭与江火"><div class="c4-world" aria-label="赤壁江面三维场景"><div class="c4-world-fallback"></div><div class="c4-scene-heading"><span class="eyebrow">Chapter Four · 第四章</span><h1>${chinese}</h1><small lang="en">${english}</small></div><div class="c4-scene-footer"><span>瑄宝是独立城主，亲自率队参与赤壁之战。</span><button type="button" data-action="view" data-view="journey">Journey · 章节旅程</button></div></div><aside class="c4-panel">${content}</aside></section>`;
}
