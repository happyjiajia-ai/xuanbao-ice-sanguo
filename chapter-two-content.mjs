export const CHAPTER_TWO_PATHS = {
  coalition: {
    person: "诸葛亮", portrait: "sage", side: "刘备阵营",
    opening: "The river is busy. Can you help the people? We need a safe road.",
    translation: "诸葛亮带来江路消息。刘备阵营愿意共享情报，但仍有自己的安排。",
    response: "Zhuge Liang can share the river news. Liana will choose the plan.",
    ending: "诸葛亮感谢瑄宝守护通路，也继续为刘备谋划。双方愿意再谈下一步。",
  },
  parley: {
    person: "曹操", portrait: "rival", side: "曹操一方",
    opening: "We can talk. Is the river safe? Look at the bridge first.",
    translation: "曹操一方回应了安全通路提议，但希望先核实船队与桥。合作并不意味着瑄宝归附。",
    response: "Cao Cao's team will watch the bridge. Liana keeps her own plan.",
    ending: "曹操一方看到了瑄宝的安排。谈判仍有可能，双方也仍有不同目标。",
  },
  independent: {
    person: "村民阿禾", portrait: "villager", side: "邻村",
    opening: "We need a safe way home. The people are waiting.",
    translation: "阿禾带来江边居民仍在等待的消息。瑄宝仍是独立城主，可以自己决定是否向别的势力求助。",
    response: "The village is waiting. Liana can ask for help or lead the way.",
    ending: "居民记得瑄宝亲自安排归路。小城仍保持独立，也认识了更多邻近的人。",
  },
};

const review = (mode, phrase, question, options, correct) => ({ mode, phrase, question, options, correct });

export const CHAPTER_TWO_CARDS = [
  { stage: "briefing", word: "people", mode: "read", phrase: "The people need a safe road home.", translation: "居民需要一条安全的回家路。", question: "Who needs a road?", options: ["The people", "The boats"], correct: 0, hint: "看看句子开头。", review: review("listen", "The people are home.", "Who is home?", ["The people", "The boats"], 0) },
  { stage: "briefing", word: "home", mode: "listen", phrase: "The children want to go home.", translation: "孩子们想回家。", question: "Where do the children want to go?", options: ["Home", "The camp"], correct: 0, hint: "听最后一个词。", review: review("read", "The big boat takes people home.", "Where does the boat take people?", ["Home", "The forest"], 0) },
  { stage: "briefing", word: "road", mode: "read", phrase: "The road goes from our city to the bridge.", translation: "这条路从小城通向桥。", question: "What goes to the bridge?", options: ["The road", "The food"], correct: 0, hint: "找到 goes 前面的词。", review: review("listen", "Keep the road safe for the people.", "What should be safe?", ["The road", "The lamp"], 0) },
  { stage: "briefing", word: "bridge", mode: "listen", phrase: "The bridge is near the city.", translation: "桥在小城附近。", question: "What is near the city?", options: ["The bridge", "The forest"], correct: 0, hint: "听句子的第一个事物。", review: review("read", "The small boat is near the bridge.", "Where is the boat?", ["Near the bridge", "Near the farm"], 0) },
  { stage: "briefing", word: "help", mode: "read", phrase: "We can help the people by the river.", translation: "我们可以帮助江边的居民。", question: "What can we do?", options: ["Help the people", "Close the city"], correct: 0, hint: "看看 can 后面的词。" },

  { stage: "village", word: "river", mode: "read", phrase: "The people are waiting by the river.", translation: "居民正在江边等待。", question: "Where are the people?", options: ["By the river", "In the forest"], correct: 0, hint: "看看 by 后面的地方。", review: review("listen", "The boat is on the river.", "Where is the boat?", ["On the river", "On the road"], 0) },
  { stage: "village", word: "wait", mode: "listen", phrase: "Wait here. We will find a safe way.", translation: "请在这里等。我们会找到安全通路。", question: "What should the people do now?", options: ["Wait here", "Go into the river"], correct: 0, hint: "听第一句。", review: review("read", "The small boat will wait by the bridge.", "What will the small boat do?", ["Wait", "Go first"], 0) },
  { stage: "village", word: "food", mode: "read", phrase: "The small boat has food for the village.", translation: "小船载着给村庄的粮食。", question: "What does the small boat have?", options: ["Food", "Wood"], correct: 0, hint: "看看 has 后面的词。" },

  { stage: "ferry", word: "big", mode: "read", phrase: "The big boat can carry people.", translation: "大船可以载人。", question: "Which boat can carry people?", options: ["The big boat", "The small boat"], correct: 0, hint: "看看 boat 前面的词。", review: review("listen", "Send the big boat first.", "Which boat goes first?", ["The big boat", "The small boat"], 0) },
  { stage: "ferry", word: "small", mode: "listen", phrase: "The small boat can carry food.", translation: "小船可以运粮食。", question: "Which boat has food?", options: ["The small boat", "The big boat"], correct: 0, hint: "听 boat 前面的词。", review: review("read", "The small boat is near the bridge.", "Which boat is near the bridge?", ["The small boat", "The big boat"], 0) },
  { stage: "ferry", word: "carry", mode: "listen", phrase: "The boats can carry people and food.", translation: "船可以运送居民和粮食。", question: "What can the boats do?", options: ["Carry people and food", "Build a road"], correct: 0, hint: "听 can 后面的动作。", review: review("read", "This boat can carry the children home.", "What can this boat do?", ["Carry the children", "Fix the gate"], 0) },
  { stage: "ferry", word: "boat", mode: "listen", phrase: "The boat is near the bridge.", translation: "船在桥附近。", question: "What is near the bridge?", options: ["The boat", "The farm"], correct: 0, hint: "听句子开头。" },
  { stage: "ferry", word: "wood", mode: "read", phrase: "We can use wood to fix the road.", translation: "我们可以用木材修路。", question: "What can fix the road?", options: ["Wood", "A flag"], correct: 0, hint: "看看 use 后面的词。" },

  { stage: "command", word: "send", mode: "read", phrase: "Send the boat to the village.", translation: "派船去村庄。", question: "What should we send?", options: ["The boat", "The gate"], correct: 0, hint: "看看 Send 后面的词。", review: review("listen", "Send food to the people.", "What should we do with food?", ["Send it", "Hide it"], 0) },
  { stage: "command", word: "first", mode: "listen", phrase: "Send the big boat first.", translation: "先派大船。", question: "Which boat goes first?", options: ["The big boat", "The small boat"], correct: 0, hint: "听 first 前面的船。", review: review("read", "Help the people first. Send food next.", "What do we do first?", ["Help the people", "Send food"], 0) },
  { stage: "command", word: "safe", mode: "read", phrase: "The road is safe for the people.", translation: "这条路对居民是安全的。", question: "How is the road?", options: ["Safe", "Closed"], correct: 0, hint: "看看 is 后面的词。", review: review("listen", "We found a safe way home.", "How is the way home?", ["Safe", "Busy"], 0) },
];

export const CHAPTER_TWO_NEW_WORDS = ["people", "home", "road", "bridge", "river", "big", "small", "carry", "send", "first", "wait", "safe"];
export const CHAPTER_TWO_STAGE_TITLES = {
  briefing: ["City Plans", "回城议事"], village: ["Riverside Village", "河岸村落"],
  ferry: ["The Boat Team", "船队渡口"], command: ["The River Plan", "江边指挥"],
  speak: ["Give the Order", "说出指令"], record: ["The Safe Way", "留下记录"],
  outcome: ["The Way Home", "归城结果"], done: ["Our Next Chapter", "第二章完成"],
};
