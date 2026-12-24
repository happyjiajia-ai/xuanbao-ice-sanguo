// Customer request, shopkeeper's note and reply. The first option in each
// authoring list is the answer. Display order is mixed when an order opens.
function card(request, listen, note, read, reply) {
  return { request, listen: listen.split(" "), note, read: read.split(" "), reply };
}

export const orderCards = {
  bun: [
    card("I'd like something for breakfast, please.", "breakfast lunch dinner",
      "The food just came out of the steamer. It is still ___.", "warm cold wet", "Your breakfast is still warm."),
    card("My sister would like chicken for lunch, please.", "chicken fish mushrooms",
      "We're walking home. Please pack our hot food in paper ___.", "bags cups spoons", "I'll pack the chicken in paper bags."),
    card("Please save my lunch until noon.", "lunch dinner breakfast",
      "The customer will be here at twelve. Keep the food on the ___ until then.", "shelf river floor", "I'll keep your lunch on the shelf."),
    card("I'm hungry after my long walk.", "hungry sleepy thirsty",
      "The traveller wants to sit down and eat. Take the food to her ___.", "table window basket", "You look hungry. I'll bring it to your table."),
    card("Can you bring our food to the garden?", "garden kitchen station",
      "We eat outside under the trees. We are having a ___.", "picnic lesson race", "I'll bring the food to your picnic in the garden."),
    card("My brother loves meat, but I'd like vegetables.", "vegetables mushrooms fruit",
      "The cook needs an orange vegetable that grows under the ground. Get a ___.", "carrot lemon peach", "We have fresh vegetables, including carrots."),
    card("The road is busy. Please deliver my order before lunch.", "deliver collect cancel",
      "The customer will leave at noon. Take the food there in the ___.", "morning afternoon evening", "I'll deliver your order in the morning."),
    card("I need enough food for my family.", "family class team",
      "Everyone will eat together. Put the food on a big plate so they can ___ it.", "share hide wash", "Your family can share this food."),
  ],
  tea: [
    card("I'm thirsty after the boat trip. May I have a drink?", "thirsty hungry sleepy",
      "The traveller feels hot. Put some ice in the tea to keep it ___.", "cool warm dry", "Are you thirsty? Try this cool drink."),
    card("Please add a little honey to my tea.", "honey milk salt",
      "The customer likes tea that tastes like sugar. Make it ___.", "sweet salty sour", "The honey makes your tea sweet."),
    card("Please add a slice of lemon to my tea.", "lemon milk honey",
      "Cut the yellow fruit in half. Squeeze the ___ into the tea.", "juice leaves sugar", "I'll add some lemon juice to your tea."),
    card("It's cold outside. May I have a hot drink?", "hot warm sweet",
      "Look at the steam! The cup is too hot to hold. Be ___.", "careful noisy quick", "Be careful. Your drink is hot."),
    card("Please fill my bottle before I go.", "bottle cup bowl",
      "There is nothing in the bottle yet. It is ___.", "empty full heavy", "I'll fill your empty bottle."),
    card("I'd like a spoon to mix my tea.", "spoon plate bowl",
      "The sugar is at the bottom. Use the spoon to ___ the tea.", "stir cut peel", "You can stir your tea with this spoon."),
    card("Can we sit by the window and watch the boats?", "window door stairs",
      "The seats by the window are free. Bring another ___ for the little girl.", "chair basket scarf", "I'll put a chair by the window."),
    card("I need some tea for my guests this evening.", "guests teachers neighbours",
      "The guests will arrive after sunset. Have the tea ready in the ___.", "evening morning afternoon", "Your guests can enjoy tea this evening."),
  ],
  apple: [
    card("I'd like some grapes for our picnic.", "grapes peaches pears",
      "We picked the fruit this morning. It is ___.", "fresh old dry", "These grapes are fresh. Enjoy your picnic!"),
    card("Please put the fruit in a basket.", "basket bottle pocket",
      "The basket is full. It is hard to lift because it is ___.", "heavy empty light", "This basket is heavy. Let me help you."),
    card("My friend would like some sour fruit.", "sour sweet salty",
      "Choose a yellow fruit that tastes sour. Pick a ___.", "lemon banana peach", "Try this lemon. It's sour."),
    card("I'd like a peach that I can eat today.", "peach pear plum",
      "The fruit smells sweet and feels a little soft. It is ___ and ready to eat.", "ripe frozen green", "This peach is ripe. You can eat it today."),
    card("Could you wash the fruit before you pack it?", "wash peel cut",
      "There is dust on the fruit. Rinse it with clean ___.", "water sugar juice", "I'll wash the fruit in clean water."),
    card("We need a watermelon for the children.", "watermelon pineapple pumpkin",
      "The fruit is too big to eat whole. Please cut it into ___.", "slices leaves seeds", "I'll cut the watermelon into slices."),
    card("Please bring the fruit to the market before noon.", "market school garden",
      "Our stall has a shop on each side. It is ___ the tea shop and the flower shop.", "between under inside", "At the market, we're between the tea shop and the flower shop."),
    card("I'm buying oranges for my grandmother.", "grandmother grandfather brother",
      "She finds it hard to take the skin off. Please ___ the oranges for her.", "peel plant grow", "I'll peel the oranges for your grandmother."),
  ],
  silk: [
    card("I'm looking for a scarf for my mother.", "scarf skirt shirt",
      "The wind is cold. Wrap the scarf around your ___.", "neck knee foot", "This scarf will keep your neck warm."),
    card("My sister wants a purple dress.", "purple yellow orange",
      "Mix red and blue to make the right ___.", "colour size shape", "Purple is a lovely colour for a dress."),
    card("Can I try on that jacket, please?", "jacket dress skirt",
      "The customer wants to carry a key. Sew a ___ on the jacket.", "pocket button ribbon", "This jacket has a pocket for your key."),
    card("I'd like some soft cloth for my baby.", "soft thick rough",
      "Feel the cloth. It is smooth like a feather. It isn't ___.", "rough light thin", "This cloth feels soft, not rough."),
    card("My coat is too short. Can you make it longer?", "longer shorter smaller",
      "Check the length before you cut. Use a ruler to ___ the cloth.", "measure fold wash", "I'll measure your coat and make it longer."),
    card("I want a pair of gloves for the snow.", "gloves shoes socks",
      "It's cold outside. These gloves will keep your ___ warm.", "hands feet ears", "These gloves will keep your hands warm."),
    card("I need a button for my blue shirt.", "button pocket collar",
      "The tailor has a needle. She also needs some ___ to sew with.", "thread paper water", "I'll sew the button on with blue thread."),
    card("Could you make a flag for our boat?", "flag coat blanket",
      "The captain wants everyone to see the flag in the fog. Choose a ___ colour.", "bright dark pale", "A bright flag will help us see your boat."),
  ],
  candy: [
    card("I'd like some chocolate for my friend.", "chocolate biscuits fruit",
      "It's her birthday. Please wrap the gift in pretty ___.", "paper water sugar", "I'll wrap the chocolate in gold paper."),
    card("My favourite flavour is strawberry.", "strawberry orange lemon",
      "The juice is red. Mix it with white sugar to make a light ___ colour.", "pink green brown", "These pink sweets taste like strawberry."),
    card("Please put the sweets in a jar.", "jar cup basket",
      "Close the jar so nothing falls out. Put on the ___.", "lid spoon handle", "I'll put the lid on the jar."),
    card("I need a present for my teacher.", "present snack drink",
      "The gift is ready. Tie a bow around it with a ___.", "ribbon pencil brush", "I'll tie a ribbon around your present."),
    card("Do you have any sweets without sugar?", "sugar milk fruit",
      "Check the list on the packet. Read the ___ before you buy.", "label letter story", "Let's check the label for sugar."),
    card("My cousin wants something crunchy.", "crunchy soft smooth",
      "The snack makes a loud sound when you bite it. Can you ___ the crunch?", "hear smell see", "Can you hear that? It's crunchy!"),
    card("Please keep the chocolate out of the sunshine.", "sunshine kitchen basket",
      "It's hot by the window. Move the chocolate into the ___ under the tree.", "shade sun rain", "I'll keep it in the shade, away from the sunshine."),
    card("Can I have a small packet for the journey?", "packet plate bowl",
      "Our boat will take all day to reach the city. Pack a snack for the long ___.", "journey lesson game", "This packet will fit in your bag for the journey."),
  ],
  flower: [
    card("I'd like some flowers for my birthday.", "birthday picnic lesson",
      "My friends are coming to sing and eat cake. The ___ starts at six.", "party race class", "Happy birthday! Enjoy your party."),
    card("I'd like a rose for my mother.", "rose lily tulip",
      "The flower has a lovely smell. Use your ___ to smell it.", "nose mouth hand", "Hold the rose near your nose."),
    card("We need flowers for the spring festival.", "spring summer winter",
      "The snow is gone. New green ___ are growing on the trees.", "leaves stones ribbons", "Look at the new leaves! Spring is here."),
    card("Could you bring the flowers to the bridge?", "bridge market garden",
      "The boat is below the bridge. Stand on the bridge and look ___ to see it.", "down up inside", "Look down from the bridge. There's your boat!"),
    card("My neighbour wants to grow flowers at home.", "neighbour cousin teacher",
      "She has a pot of soil. Give her some ___ to plant.", "seeds stones shells", "Your neighbour can plant these seeds."),
    card("I need flowers for our dinner table.", "dinner breakfast lunch",
      "Fill it with water and put the flowers in it. Choose a tall ___.", "vase shelf chair", "This vase will look nice on your dinner table."),
    card("I'd like flowers that smell like oranges.", "oranges lemons peaches",
      "The flowers smell lovely. A small yellow ___ with black stripes comes to visit.", "bee duck fish", "These flowers smell like oranges. Look at the bee!"),
    card("Can you take these flowers to the doctor?", "doctor captain teacher",
      "She takes care of sick people. Take the flowers to the ___.", "hospital market station", "I'll take the flowers to the doctor at the hospital."),
  ],
};

const meanings = {
  breakfast:"早餐", warm:"暖和的", chicken:"鸡肉", bags:"袋子", lunch:"午餐", shelf:"架子",
  hungry:"饿的", table:"桌子", garden:"花园", picnic:"野餐", vegetables:"蔬菜", carrot:"胡萝卜",
  deliver:"送货", morning:"早晨", family:"家人", share:"分享",
  thirsty:"口渴的", cool:"凉爽的", honey:"蜂蜜", sweet:"甜的", lemon:"柠檬", juice:"果汁",
  hot:"热的", careful:"小心的", bottle:"瓶子", empty:"空的", spoon:"勺子", stir:"搅拌",
  window:"窗户", chair:"椅子", guests:"客人们", evening:"傍晚",
  grapes:"葡萄", fresh:"新鲜的", basket:"篮子", heavy:"重的", sour:"酸的", peach:"桃子", ripe:"成熟的",
  wash:"清洗", water:"水", watermelon:"西瓜", slices:"薄片", market:"集市", between:"在……之间",
  grandmother:"祖母或外祖母", peel:"剥皮",
  scarf:"围巾", neck:"脖子", purple:"紫色的", colour:"颜色", jacket:"夹克", pocket:"口袋",
  soft:"柔软的", rough:"粗糙的", longer:"更长的", measure:"测量", gloves:"手套", hands:"双手",
  button:"纽扣", thread:"线", flag:"旗帜", bright:"鲜艳的",
  chocolate:"巧克力", paper:"纸", strawberry:"草莓", pink:"粉色的", jar:"罐子", lid:"盖子",
  present:"礼物", ribbon:"丝带", sugar:"糖", label:"标签", crunchy:"松脆的", hear:"听见",
  sunshine:"阳光", shade:"阴凉处", packet:"小包", journey:"旅程",
  birthday:"生日", party:"聚会", rose:"玫瑰", nose:"鼻子", spring:"春天", leaves:"树叶",
  bridge:"桥", down:"向下", neighbour:"邻居", seeds:"种子", dinner:"晚餐", vase:"花瓶",
  oranges:"橙子", bee:"蜜蜂", doctor:"医生", hospital:"医院",
};

export const marketWords = Object.entries(meanings).map(([id, meaning]) =>
  ({ id, meaning, location: "chapter5", chapter: 5 }));

// One complete round per shop before any scenario repeats. In later rounds
// bring back less familiar words first and change which word needs spelling.
export function nextLesson(shop, key, words = {}) {
  const deck = orderCards[key];
  const used = shop.lessons || [];
  const round = shop.lessonRound || 0;
  const candidates = deck.filter(q => !used.includes(q.listen[0]) && (used.length >= 2 || !shop.lastTopics?.includes(q.listen[0])));
  const score = word => {
    const p = words[word];
    return (p?.independent || 0) + (p?.independentModes?.write || 0);
  };
  const rank = q => score(q.listen[0]) + score(q.read[0]);
  const lesson = round ? candidates.sort((a,b) => rank(a) - rank(b))[0] : candidates[0];
  const [a,b] = [lesson.listen[0], lesson.read[0]];
  const spell = score(a) === score(b) ? ((round + used.length) % 2 ? a : b) : score(a) < score(b) ? a : b;
  return { topic: a, spell, shuffle: Math.floor(Math.random() * 36) };
}

export function lessonFor(order, key) {
  const deck = orderCards[key];
  const lesson = deck.find(q => q.listen[0] === order.topic) || deck[0];
  const a = lesson.listen[0], b = lesson.read[0];
  const spell = order.spell === a ? a : b;
  const answer = [a, b, "said", spell][order.step];
  const focus = [a, b, b, spell][order.step];
  const choices = [...(order.step === 0 ? lesson.listen : lesson.read)];
  const seed = Math.floor((order.shuffle || 0) / (order.step === 0 ? 1 : 6));
  const position = seed % 3;
  if (seed % 6 >= 3) choices.reverse();
  choices.push(...choices.splice(0, position));
  return { ...lesson, answer, focus, choices, spell };
}
