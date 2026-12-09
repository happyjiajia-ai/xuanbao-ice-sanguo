export const CHAPTER_THREE_PATHS = {
  coalition: { opening: "Zhuge Liang sent news of your help. Sun Quan invites Liana to the river camp.", translation: "诸葛亮告诉江东瑄宝曾帮助居民。孙权邀请她到江东水寨商议，刘备阵营仍有自己的计划。" },
  parley: { opening: "Sun Quan knows you spoke with Cao Cao's team. He wants to hear your plan.", translation: "江东知道瑄宝曾与曹操一方谈判。孙权愿意听她的计划，但各方目标仍不同。" },
  independent: { opening: "Your city kept its own road safe. Sun Quan invites you to the river camp.", translation: "瑄宝守住了独立小城。孙权邀请她来江东水寨，合作范围仍由瑄宝决定。" },
};

export const CHAPTER_THREE_STAGE_TITLES = {
  explore: ["Explore the River Camp", "走访江东水寨"], interview: ["Hear Their Plans", "问清三方诉求"],
  draft: ["Build the Promise", "摆好盟约桌"], trial: ["Try the Plan", "沙盘推演"],
  persuade: ["Talk to the Leaders", "逐一商议"], write: ["Write the Pact", "写下三条约定"],
  seal: ["Ask for Their Seals", "邀请各方盖印"], outcome: ["The Pact Takes Shape", "盟约结果"],
  done: ["The River Promise", "江东盟约"],
  legacy: ["Earlier Chapter Three", "旧版第三章记录"],
};

export const CHAPTER_THREE_NEW_WORDS = ["map", "share", "east", "west", "guard", "promise",
  "team", "together", "choose", "ready", "friend", "join"];

export const CHAPTER_THREE_STATIONS = {
  flags: { name: "江东军令台", english: "Wu Watch", word: "map", mode: "read", intro: "读孙权的巡江记录，找出江东需要什么才能与别人协调。", phrase: "Sun Quan's team guards the east river. It needs a map from each team.", translation: "孙权的队伍守护东侧江面，需要各方共享地图。", question: "What does Sun Quan's team need?", options: ["More food", "A map from each team"], correct: 1, marker: "江东巡江记录", fact: "江东愿意巡江，却缺少各方共用的地图。", icon: "⚑", person: "孙权" },
  market: { name: "安民告示栏", english: "People's Notes", word: "people", mode: "read", intro: "居民贴出求助短笺。读完才能知道盟约里谁需要负责照料。", phrase: "The people need food and a safe home. Who will help them?", translation: "居民需要粮食和安全的住处，但还没人说清谁来照料。", question: "What do the people need?", options: ["A new flag", "Food and a safe home"], correct: 1, marker: "居民求助短笺", fact: "居民需要粮食和住处，照料责任仍未说清。", icon: "▤", person: "刘备" },
  lookout: { name: "江边瞭望台", english: "River Lookout", word: "west", mode: "listen", intro: "听瞭望台的两岸消息，确认路线变化时该怎样传讯。", phrase: "The east road may close in fog. The west road stays open.", translation: "起雾时东侧路可能暂闭，西侧路仍能通行。", question: "Which road stays open?", options: ["The west road", "The east road"], correct: 0, marker: "东、西通路情报", fact: "江路会变化，改路时必须把消息传给各方。", icon: "✦", person: "周瑜" },
  tent: { name: "未签约议事帐", english: "Council Tent", word: "promise", mode: "listen", intro: "听周瑜读桌上的空白盟约，找出三方还缺少什么。", phrase: "Three teams have plans. No team has made one promise for all.", translation: "三方各有计划，还没有共同认可的约定。", question: "What is missing?", options: ["A new boat", "One promise for all"], correct: 1, marker: "未签盟约草稿", fact: "三方都在场，但江面、居民和小城的责任还没写入盟约。", icon: "◇", person: "瑄宝" },
};

export const CHAPTER_THREE_PEOPLE = {
  sunquan: { name: "孙权", side: "江东之主", concern: "river", concernName: "江面秩序", word: "share", speech: "We can share the map.", ask: {
    river: ["What does Wu need on the river?", "江东巡江需要什么？", "I need a map from each team.", "我需要各方的地图。"],
    people: ["Who tells Wu when the road changes?", "道路变化时谁通知江东？", "Tell Wu when the road changes. We can share the map.", "道路变化时请通知江东，这样大家才能共享地图。"],
  } },
  zhouyu: { name: "周瑜", side: "江东将领", concern: "plan", concernName: "计划可执行", word: "guard", speech: "We can guard the road.", ask: {
    river: ["What can change on the river road?", "江路会有什么变化？", "The east road may close in fog. Tell every team.", "东侧路起雾时可能关闭，要通知每支队伍。"],
    people: ["Who sends news to every team?", "哪支队伍负责向各方传讯？", "Our promise must say which team sends the news.", "盟约要写清哪支队伍负责传讯。"],
  } },
  liu: { name: "刘备", side: "刘备阵营", concern: "people", concernName: "居民得到照料", word: "together", speech: "We can help the people together.", ask: {
    river: ["Where is the safe road?", "哪条路安全？", "Please tell my team when the road changes.", "道路变化时请告诉我的队伍。"],
    people: ["Who helps the people?", "谁来照顾居民？", "A friend can help today. Our promise must name a team to care for the people.", "朋友今天可以帮忙，但盟约要写清哪支队伍负责照料居民。"],
  } },
};

export const CHAPTER_THREE_PLEDGES = {
  river: [
    { id: "wu_patrol", english: "Wu guards the river", chinese: "江东巡江", detail: "江东负责江面 · 不耗物资", cost: null },
    { id: "shared_map", english: "Share the river map", chinese: "共用江图", detail: "三方共享地图 · 不耗物资", cost: null },
    { id: "ice_beacon", english: "Make an ice beacon", chinese: "立冰晶路标", detail: "瑄宝照亮江面 · 魔力 1", cost: ["magic", 1] },
  ],
  people: [
    { id: "liu_care", english: "Liu Bei's team helps people", chinese: "刘备阵营照料居民", detail: "居民有人照顾 · 不耗物资", cost: null },
    { id: "city_food", english: "Give food to the people", chinese: "小城提供粮食", detail: "居民得到粮食 · 粮食 1", cost: ["food", 1] },
    { id: "shared_watch", english: "Watch and help together", chinese: "三方轮流照料", detail: "共同看顾居民 · 不耗物资", cost: null },
  ],
  city: [
    { id: "city_voice", english: "Our city chooses its plan", chinese: "小城保留自主", detail: "瑄宝保留决定权 · 不耗物资", cost: null },
    { id: "joint_orders", english: "One team gives orders", chinese: "交由联队统一下令", detail: "办事更快，但小城自主受限 · 不耗物资", cost: null },
    { id: "city_repair", english: "Fix our city road", chinese: "小城修整通路", detail: "小城江路 +1 · 建材 1", cost: ["material", 1] },
  ],
};

export const CHAPTER_THREE_TRIALS = [
  { name: "浓雾消息", english: "The boat is in the fog. Send the news to every team.", translation: "船遇到浓雾。要把消息送到每支队伍。", question: "How can every team know?", options: ["Send the news", "Keep it secret"], correct: 0, word: "share", mode: "listen" },
  { name: "东侧暂闭", english: "The east road is closed. The west road is open. Our team is ready.", translation: "东侧路暂时关闭，西侧路仍可通行。队伍已经准备好。", question: "Is our team ready to change the plan?", options: ["Yes, it is ready", "No, it is not ready"], correct: 0, word: "ready", mode: "listen" },
];

export const CHAPTER_THREE_WRITING = [
  { word: "share", phrase: "We ____ the map.", chinese: "我们共享地图。" },
  { word: "guard", phrase: "We ____ the people.", chinese: "我们守护居民。" },
  { word: "promise", phrase: "This is our ____.", chinese: "这是我们的约定。" },
];
