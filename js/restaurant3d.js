/* Wonderfield restaurants: the pizza parlour plus Lotus Noodle Bar, Star Diner and Island Spice Kitchen.
   Every job is simulated in the 3D kitchen and dining room: walk to the fridge, sink, prep bench, oven/wok/grill and pass,
   or greet, seat, take orders, carry food and bring the bill, with live wait times over every table. */
window.RESTO = (function () {
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const band = () => (window.SIM && SIM._ ? SIM._.band() : 'middle');
  const IDS = ['pizza', 'noodle', 'burger', 'caribbean'];

  /* ---------- ingredients: label, emoji, colour, flags ---------- */
  const ING = {
    // pizza
    dough: ['Pizza dough ball', '⚪', '#f2e2c0', { gluten: 1 }], gfbase: ['Gluten-free base', '🟡', '#e8d18a'], sauce: ['Tomato sauce', '🍅', '#d9533c'], mozz: ['Mozzarella', '🧀', '#f7f0d0', { milk: 1 }], vcheese: ['Dairy-free cheese', '🧀', '#f2e6b0'],
    parm: ['Parmesan', '🧀', '#f2e2a0', { milk: 1 }], gorg: ['Gorgonzola', '🧀', '#e8ecd8', { milk: 1 }], basil: ['Basil', '🌿', '#4f9a4a'], oregano: ['Oregano', '🌿', '#6a8a4a'], oil: ['Olive oil', '🫒', '#c9b84a'],
    pepperoni: ['Pepperoni', '🔴', '#b5332a'], mush: ['Mushrooms', '🍄', '#c9b08a'], pepper: ['Sweet peppers', '🫑', '#5aa34a'], olive: ['Olives', '🫒', '#3a3a2a'], corn: ['Sweetcorn', '🌽', '#f2d14b'], ham: ['Ham', '🥓', '#e49a9a'], pine: ['Pineapple', '🍍', '#f2d14b'],
    cchicken: ['Cooked chicken strips', '🍗', '#e8c08a'], bbq: ['BBQ sauce', '🥫', '#6a2a1a'], rocket: ['Rocket', '🥬', '#4f8a3a'],
    garlic: ['Garlic butter', '🧈', '#f2e2a0', { milk: 1 }], lettuce: ['Lettuce', '🥬', '#7ac06a'], tomato: ['Tomatoes', '🍅', '#d9433b'], cucumber: ['Cucumber', '🥒', '#6aa36f'], dressing: ['Dressing', '🫙', '#e8d18a'],
    icecream: ['Vanilla ice cream', '🍨', '#fbf3d8', { milk: 1 }], choc: ['Chocolate sauce', '🍫', '#5a3a2a'], straw: ['Strawberries', '🍓', '#d9433b'],
    // noodle bar
    noodles: ['Egg noodles', '🍜', '#f2d98a', { gluten: 1 }], ricen: ['Rice noodles', '🍚', '#f4f0e6'], broth: ['Chicken stock', '🥣', '#c98a4b'], egg: ['Eggs', '🥚', '#fff3c4'], spring: ['Spring onions', '🌱', '#6aa36f'],
    chicken: ['Raw chicken', '🍗', '#f2c6a6', { raw: 1 }], tofu: ['Tofu', '⬜', '#f4efe2'], pakchoi: ['Pak choi', '🥬', '#5aa34a'], soy: ['Soy sauce', '🫗', '#3a2a1a', { gluten: 1 }], tamari: ['Gluten-free tamari', '🫗', '#3a2a1a'], peanut: ['Peanut satay sauce', '🥜', '#c98a4b', { nut: 1 }],
    rice: ['Cooked rice', '🍚', '#f4f0e6'], dumpw: ['Dumpling wrappers', '🥟', '#f4ecd8', { gluten: 1 }], carrot: ['Carrots', '🥕', '#ef8a2c'], cabbage: ['Cabbage', '🥬', '#9ad07a'], ginger: ['Fresh ginger', '🫚', '#d9b46a'],
    sprouts: ['Beansprouts', '🌱', '#f4f0d0'], crushedpn: ['Crushed peanuts', '🥜', '#c98a4b', { nut: 1 }], lime: ['Limes', '🍋', '#8ac04a'], tamarind: ['Tamarind paste', '🟤', '#6a3a1a'], fishsauce: ['Fish sauce', '🫗', '#a8742a'],
    miso: ['Miso paste', '🟫', '#b5793b'], seaweed: ['Seaweed', '🟩', '#1f3a2a'], panko: ['Panko breadcrumbs', '🍞', '#e8c27a', { gluten: 1 }], flour: ['Plain flour', '🌾', '#f4efe2', { gluten: 1 }], katsu: ['Katsu curry sauce', '🍛', '#c98a2a'],
    srwrap: ['Spring roll wrappers', '📜', '#f4ecd8', { gluten: 1 }], garlicc: ['Garlic', '🧄', '#f4efe2'],
    // diner
    bun: ['Burger buns', '🍔', '#d9a35b', { gluten: 1 }], gfbun: ['Gluten-free bun', '🟤', '#c98a4b'], beef: ['Raw beef patty', '🥩', '#b5523b', { raw: 1 }], vpatty: ['Bean patty', '🟫', '#8a5a3a'], cheddar: ['Cheddar', '🧀', '#f2b84b', { milk: 1 }],
    potato: ['Potatoes', '🥔', '#c9a56a'], milk: ['Milk', '🥛', '#ffffff', { milk: 1 }], oatmilk: ['Oat milk', '🥛', '#efe6d0'], banana: ['Bananas', '🍌', '#f2d14b'], wrap: ['Tortilla wraps', '🫓', '#e8d6a8', { gluten: 1 }],
    onion: ['Onions', '🧅', '#e8d0e0'], pickle: ['Pickles', '🥒', '#7aa34a'], ketchup: ['Ketchup', '🥫', '#c0392b'], mustard: ['Mustard', '🟡', '#e3b23c'], sausage: ['Hot dog sausages', '🌭', '#b5623b'], hdbun: ['Hot dog rolls', '🥖', '#d9a35b', { gluten: 1 }],
    macaroni: ['Macaroni', '🍝', '#f2d98a', { gluten: 1 }], butter: ['Butter', '🧈', '#f7e08a', { milk: 1 }], maple: ['Maple syrup', '🍯', '#b5793b'], cocoa: ['Chocolate syrup', '🍫', '#5a3a2a'], salt: ['Salt', '🧂', '#ffffff'],
    // Caribbean
    kidney: ['Kidney beans', '🫘', '#7a2a2a'], coconut: ['Coconut milk', '🥥', '#f4f0e6'], rawrice: ['Rice', '🍚', '#f4f0e6'], thyme: ['Fresh thyme', '🌿', '#5a8a4a'], pimento: ['Pimento (allspice)', '🟤', '#6a3a2a'],
    scotch: ['Scotch bonnet pepper', '🌶', '#e85a2a'], plantain: ['Ripe plantain', '🍌', '#e8c24a'], pastry: ['Patty pastry', '🥮', '#e8b84a', { gluten: 1 }], mince: ['Raw beef mince', '🥩', '#8a4a3a', { raw: 1 }], crumbs: ['Breadcrumbs', '🍞', '#e8c27a', { gluten: 1 }],
    curry: ['Curry powder', '🟡', '#e3b23c'], chickpea: ['Chickpeas', '🫘', '#d9b46a'], roti: ['Roti dough', '🫓', '#efe0c0', { gluten: 1 }], callaloo: ['Callaloo leaves', '🥬', '#3f7a3a'],
    goat: ['Raw goat meat', '🥩', '#9a4a3a', { raw: 1 }], ackee: ['Ackee', '🟡', '#f2d14b'], saltfish: ['Salt fish', '🐟', '#e8e0d0'], browning: ['Browning sauce', '🫗', '#3a1a0a'], snapper: ['Whole red snapper', '🐟', '#d9644a', { raw: 1 }],
    vinegar: ['Vinegar', '🫙', '#f4f0d0'], cornmeal: ['Cornmeal', '🌽', '#f2c84b'], sugar: ['Sugar', '🍬', '#ffffff'], bakingp: ['Baking powder', '🧂', '#ffffff']
  };
  const SWAP = { milk: { mozz: 'vcheese', garlic: null, cheddar: null, parm: null, milk: 'oatmilk', icecream: null, butter: null }, gluten: { dough: 'gfbase', bun: 'gfbun', noodles: 'ricen', soy: 'tamari', hdbun: 'gfbun' } };
  /* a dish: name, emoji, food colour, ingredients, prep steps in order, cooking {secs, window, verb, temp}, finishing steps.
     o.opt = what a customer may ask to leave out; o.noMilk / o.noGluten = no safe swap, so no allergy version is offered */
  /* by hand it takes longer to probe and lift food off the heat, so the 'ready' window is wide */
  const D = (name, emoji, col, need, prep, cook, finish, o = {}) => ({ name, emoji, col, need, prep, cook: cook ? Object.assign({}, cook, { win: Math.max(12, cook.win * 2) + (cook.temp ? 6 : 0) }) : cook, finish, opt: [], ...o });
  const PZ = ['Stretch the dough into a circle, from the middle out', 'Spread tomato sauce, leaving a crust'];
  const CUISINE = {
    pizza: { name: 'Pizza parlour', chef: 'luca', cook: ['🔥', 'Pizza oven'], dishes: [
      D('Margherita pizza', '🍕', '#e6b26a', ['dough', 'sauce', 'mozz', 'basil', 'oil'], [...PZ, 'Tear the mozzarella over it', 'Add basil leaves and a drizzle of olive oil'], { secs: 12, win: 7, verb: 'bake' }, ['Slide it out with the peel', 'Cut it into 8 equal slices'], { opt: ['basil'] }),
      D('Pepperoni pizza', '🍕', '#d98a5a', ['dough', 'sauce', 'mozz', 'pepperoni', 'oregano'], [...PZ, 'Sprinkle on the mozzarella', 'Lay the pepperoni evenly', 'Dust with oregano'], { secs: 12, win: 7, verb: 'bake' }, ['Slide it out with the peel', 'Cut it into 8 equal slices'], { count: ['pepperoni', 'slices of pepperoni'], opt: ['oregano'] }),
      D('Veggie supreme pizza', '🍕', '#c9a45a', ['dough', 'sauce', 'mozz', 'pepper', 'mush', 'olive', 'corn', 'onion'], [...PZ, 'Sprinkle on the mozzarella', 'Slice the peppers, mushrooms and onions on the green board', 'Scatter the vegetables evenly'], { secs: 13, win: 7, verb: 'bake' }, ['Slide it out with the peel', 'Cut it into 8 equal slices'], { opt: ['mush', 'olive', 'corn', 'onion', 'pepper'] }),
      D('Hawaiian pizza', '🍕', '#e0b26a', ['dough', 'sauce', 'mozz', 'ham', 'pine'], [...PZ, 'Sprinkle on the mozzarella', 'Add ham and pineapple'], { secs: 12, win: 7, verb: 'bake' }, ['Slide it out with the peel', 'Cut it into 8 equal slices'], { half: true }),
      D('BBQ chicken pizza', '🍕', '#a8622a', ['dough', 'bbq', 'mozz', 'cchicken', 'onion', 'pepper'], ['Stretch the dough into a circle, from the middle out', 'Spread BBQ sauce instead of tomato', 'Sprinkle on the mozzarella', 'Add the cooked chicken, red onion and peppers'], { secs: 12, win: 7, verb: 'bake' }, ['Slide it out with the peel', 'Cut it into 8 equal slices'], { opt: ['onion', 'pepper'] }),
      D('Four cheese pizza', '🍕', '#f2d98a', ['dough', 'sauce', 'mozz', 'cheddar', 'parm', 'gorg'], [...PZ, 'Add mozzarella and cheddar', 'Dot on the gorgonzola', 'Finish with grated parmesan'], { secs: 12, win: 7, verb: 'bake' }, ['Slide it out with the peel', 'Cut it into 8 equal slices'], { noMilk: 1 }),
      D('Calzone', '🥟', '#e6b26a', ['dough', 'sauce', 'mozz', 'ham', 'mush'], ['Stretch the dough into a circle', 'Spread sauce on one half only', 'Add mozzarella, ham and mushrooms on that half', 'Fold it over and crimp the edge shut', 'Cut a small hole on top to let steam out'], { secs: 14, win: 7, verb: 'bake' }, ['Slide it out with the peel', 'Brush the top with olive oil'], { opt: ['mush'] }),
      D('Dough balls', '🧆', '#f2e2c0', ['dough', 'garlic'], ['Cut the dough into 8 equal pieces', 'Roll each piece into a ball'], { secs: 8, win: 6, verb: 'bake' }, ['Tip them into a bowl', 'Add garlic butter for dipping'], { count: ['dough', 'dough balls'] }),
      D('Garlic bread', '🥖', '#e8c27a', ['dough', 'garlic', 'oregano'], ['Press the dough flat', 'Spread the garlic butter', 'Sprinkle oregano'], { secs: 8, win: 6, verb: 'bake' }, ['Cut it into strips', 'Put it in a basket'], { opt: ['oregano'] }),
      D('Rocket and tomato salad', '🥗', '#7ac06a', ['rocket', 'tomato', 'cucumber', 'parm', 'dressing'], ['Wash the leaves and vegetables in cold water', 'Chop the tomatoes and cucumber on the green board', 'Toss them in a bowl'], null, ['Shave parmesan on top', 'Put the dressing on the side'], { opt: ['cucumber', 'parm'] }),
      D('Ice cream sundae', '🍨', '#fbf3d8', ['icecream', 'choc', 'straw'], ['Scoop the ice cream into a glass', 'Drizzle chocolate sauce', 'Top with strawberries'], null, ['Add a long spoon'], { count: ['icecream', 'scoops'], opt: ['straw', 'choc'], noMilk: 1 })] },
    noodle: { name: 'Lotus Noodle Bar', chef: 'hui', cook: ['🥘', 'Wok burner'], dishes: [
      D('Chicken ramen', '🍜', '#c98a4b', ['noodles', 'broth', 'chicken', 'egg', 'spring', 'soy', 'garlicc', 'ginger'], ['Slice the chicken on the red board', 'Soft-boil the egg for 6½ minutes, then cool it in iced water', 'Simmer the stock with soy, garlic and ginger'], { secs: 11, win: 6, verb: 'cook', temp: 1 }, ['Cook the noodles and put them in the bowl', 'Pour the hot broth over', 'Add chicken, half an egg and spring onions'], { opt: ['egg', 'spring'] }),
      D('Veg stir-fry noodles', '🥡', '#d9b46a', ['ricen', 'pakchoi', 'carrot', 'sprouts', 'soy', 'garlicc', 'ginger'], ['Soak the rice noodles in hot water', 'Slice the carrots and pak choi on the green board', 'Chop the garlic and grate the ginger'], { secs: 8, win: 5, verb: 'stir-fry' }, ['Toss in soy sauce', 'Pile it into a box'], { opt: ['sprouts', 'ginger'] }),
      D('Pad Thai', '🍤', '#e0a050', ['ricen', 'egg', 'tofu', 'sprouts', 'tamarind', 'fishsauce', 'crushedpn', 'lime', 'spring'], ['Soak the rice noodles', 'Mix tamarind, fish sauce and a little sugar for the sauce', 'Cube the tofu and beat the egg'], { secs: 9, win: 5, verb: 'stir-fry' }, ['Toss through the beansprouts and spring onions', 'Top with crushed peanuts and a wedge of lime'], { opt: ['sprouts', 'spring'] }),
      D('Satay tofu with rice', '🍛', '#c98a4b', ['tofu', 'peanut', 'rice', 'cucumber'], ['Press and cube the tofu', 'Thread it onto skewers'], { secs: 9, win: 6, verb: 'grill' }, ['Brush on the satay sauce', 'Serve on rice with cucumber'], { opt: ['cucumber'] }),
      D('Chicken katsu curry', '🍛', '#d99a3a', ['chicken', 'flour', 'egg', 'panko', 'rice', 'katsu'], ['Flatten the chicken on the red board', 'Coat it: flour, then egg, then panko', 'Warm the katsu curry sauce'], { secs: 11, win: 5, verb: 'fry', temp: 1 }, ['Slice the chicken', 'Serve on rice with the sauce poured beside it'], { noGluten: 1 }),
      D('Vegetable gyoza', '🥟', '#f4ecd8', ['dumpw', 'cabbage', 'carrot', 'ginger', 'garlicc', 'soy'], ['Chop the filling very small', 'Put a spoonful in each wrapper', 'Fold and pleat the edges shut'], { secs: 10, win: 6, verb: 'pan-fry then steam' }, ['Arrange them crispy side up', 'Add a soy dipping sauce'], { count: ['dumpw', 'gyoza'], noGluten: 1 }),
      D('Vegetable spring rolls', '🌯', '#e8c27a', ['srwrap', 'cabbage', 'carrot', 'sprouts'], ['Shred the cabbage and carrot', 'Roll the filling tightly in each wrapper', 'Seal the end with a dab of water'], { secs: 8, win: 5, verb: 'fry' }, ['Drain them on paper', 'Add sweet chilli sauce'], { count: ['srwrap', 'spring rolls'], noGluten: 1 }),
      D('Miso soup', '🥣', '#c9a06a', ['miso', 'tofu', 'seaweed', 'spring'], ['Cube the tofu', 'Soak the seaweed'], { secs: 6, win: 6, verb: 'heat (never boil)' }, ['Stir the miso in off the heat', 'Add spring onions on top'], { opt: ['spring'] }),
      D('Egg fried rice', '🍚', '#f2d98a', ['rice', 'egg', 'spring', 'soy'], ['Use rice cooked yesterday and kept cold', 'Beat the eggs', 'Chop the spring onions'], { secs: 7, win: 5, verb: 'stir-fry' }, ['Season with soy sauce', 'Spoon it into a bowl'], { opt: ['spring'] })] },
    burger: { name: 'Star Diner', chef: 'dee', cook: ['♨️', 'Grill and fryer'], dishes: [
      D('Cheeseburger', '🍔', '#b5793b', ['bun', 'beef', 'cheddar', 'lettuce', 'tomato', 'pickle', 'ketchup'], ['Season the patty on the red board', 'Slice tomato on the green board', 'Toast the bun'], { secs: 12, win: 6, verb: 'grill', temp: 1 }, ['Melt the cheese on the patty', 'Build it: bun, lettuce, tomato, patty, pickles, ketchup, bun'], { opt: ['pickle', 'tomato', 'lettuce', 'ketchup'] }),
      D('Bean burger', '🍔', '#8a5a3a', ['bun', 'vpatty', 'lettuce', 'tomato', 'onion'], ['Slice tomato and onion on the green board', 'Toast the bun'], { secs: 9, win: 6, verb: 'grill' }, ['Build it: bun, lettuce, patty, tomato, onion, bun'], { opt: ['onion', 'tomato'] }),
      D('Hot dog', '🌭', '#c9733b', ['sausage', 'hdbun', 'onion', 'ketchup', 'mustard'], ['Slice the onions thinly', 'Fry the onions slowly until soft and golden'], { secs: 9, win: 6, verb: 'grill', temp: 1 }, ['Put the sausage in a warm roll', 'Top with onions, ketchup and mustard'], { opt: ['onion', 'mustard', 'ketchup'] }),
      D('Chicken wrap', '🌯', '#e8d6a8', ['wrap', 'chicken', 'lettuce', 'tomato'], ['Slice the chicken on the red board', 'Chop the salad on the green board'], { secs: 10, win: 6, verb: 'grill', temp: 1 }, ['Warm the wrap', 'Fill it, fold in the ends and roll it up'], { opt: ['tomato'], noGluten: 1 }),
      D('Mac and cheese', '🧀', '#f2c84b', ['macaroni', 'butter', 'flour', 'milk', 'cheddar'], ['Boil the macaroni until just soft', 'Melt butter, stir in flour, then whisk in milk', 'Stir in the cheddar until smooth'], { secs: 10, win: 6, verb: 'bake' }, ['Let it bubble and brown on top', 'Spoon it into a dish'], { noMilk: 1, noGluten: 1 }),
      D('Pancake stack', '🥞', '#e8b86a', ['flour', 'egg', 'milk', 'bakingp', 'maple', 'straw'], ['Whisk flour, baking powder, egg and milk into a batter', 'Rest the batter for a minute'], { secs: 7, win: 5, verb: 'griddle' }, ['Stack three pancakes', 'Add strawberries and maple syrup'], { opt: ['straw'], noGluten: 1 }),
      D('Chips', '🍟', '#f2c84b', ['potato', 'salt'], ['Wash and peel the potatoes', 'Cut them into chips', 'Dry them on a towel'], { secs: 9, win: 5, verb: 'fry' }, ['Shake off the oil', 'Add a pinch of salt'], { opt: ['salt'] }),
      D('Onion rings', '🧅', '#e8b84a', ['onion', 'flour', 'salt'], ['Slice the onions into thick rings', 'Dip them in batter'], { secs: 7, win: 5, verb: 'fry' }, ['Drain them on paper', 'Add a pinch of salt'], { noGluten: 1 }),
      D('Banana milkshake', '🥤', '#f6e7b0', ['milk', 'banana', 'icecream'], ['Peel and chop the banana', 'Pour the milk into the blender', 'Add a scoop of ice cream'], { secs: 5, win: 6, verb: 'blend' }, ['Pour it into a tall glass', 'Add a straw']),
      D('Chocolate milkshake', '🥤', '#7a4a2a', ['milk', 'cocoa', 'icecream'], ['Pour the milk into the blender', 'Add the chocolate syrup', 'Add two scoops of ice cream'], { secs: 5, win: 6, verb: 'blend' }, ['Pour it into a tall glass', 'Add a straw'], { count: ['icecream', 'scoops of ice cream'] })] },
    caribbean: { name: 'Island Spice Kitchen', chef: 'marcia', cook: ['🍲', 'Stove and jerk grill'], dishes: [
      D('Jerk chicken', '🍗', '#8a3a1a', ['chicken', 'spring', 'scotch', 'thyme', 'pimento', 'garlicc', 'ginger', 'lime', 'sugar'], ['Blend spring onion, scotch bonnet, thyme, pimento, garlic, ginger, lime and a little brown sugar into jerk marinade', 'Score the chicken with a knife on the red board', 'Rub the marinade deep into the chicken (this morning’s batch has marinated for hours)'], { secs: 14, win: 6, verb: 'jerk over the hot grill', temp: 1 }, ['Chop the jerk chicken into pieces', 'Serve it with festival or hard-dough bread']),
      D('Rice and peas', '🍚', '#c9a88a', ['kidney', 'coconut', 'rawrice', 'thyme', 'spring', 'scotch', 'pimento', 'garlicc'], ['Simmer the kidney beans with garlic, spring onion and pimento', 'Pour in the coconut milk, add thyme and a whole scotch bonnet', 'Rinse the rice and stir it into the pot'], { secs: 12, win: 6, verb: 'simmer with the lid on' }, ['Take out the whole scotch bonnet and thyme stalks', 'Fluff it with a fork and spoon it onto the plate']),
      D('Curry goat with rice', '🍛', '#a8622a', ['goat', 'curry', 'garlicc', 'thyme', 'pimento', 'onion', 'scotch', 'potato', 'rawrice'], ['Season the goat with curry powder, garlic, thyme and pimento on the red board', 'Burn the curry: fry the curry powder in hot oil for a moment', 'Brown the goat in the pot', 'Add water, onion, potato and a whole scotch bonnet'], { secs: 16, win: 6, verb: 'stew', temp: 1 }, ['Take out the scotch bonnet and thyme stalks', 'Serve with white rice'], { opt: ['potato'] }),
      D('Ackee and saltfish', '🐟', '#f2d14b', ['ackee', 'saltfish', 'onion', 'pepper', 'tomato', 'thyme', 'scotch', 'garlicc'], ['Soak and boil the salt fish to take out the extra salt', 'Flake the fish and pick out the bones', 'Soften onion, garlic, peppers, tomato, thyme and scotch bonnet in oil'], { secs: 8, win: 5, verb: 'simmer' }, ['Fold in the ackee gently so it stays whole', 'Serve with fried dumplings or plantain'], { opt: ['scotch'] }),
      D('Brown stew chicken', '🍗', '#6a3a1a', ['chicken', 'browning', 'onion', 'pepper', 'carrot', 'thyme', 'garlicc', 'pimento', 'tomato'], ['Season the chicken with browning, garlic, thyme and pimento on the red board', 'Brown the chicken in the hot pot', 'Add onion, peppers, carrot, tomato and a little water'], { secs: 14, win: 6, verb: 'stew', temp: 1 }, ['Spoon the gravy over the chicken', 'Serve it with white rice'], { opt: ['carrot'] }),
      D('Escovitch fish', '🐟', '#d9644a', ['snapper', 'lime', 'flour', 'onion', 'carrot', 'pepper', 'scotch', 'vinegar', 'pimento'], ['Clean the fish with lime and water', 'Season it and dust it with flour', 'Slice onion, carrot, peppers and scotch bonnet into thin strips'], { secs: 10, win: 5, verb: 'fry' }, ['Heat vinegar with pimento and pour it over the sliced veg', 'Pile the pickle on top of the fish'], { noGluten: 1 }),
      D('Curry channa and aloo with roti', '🫓', '#e3b23c', ['chickpea', 'potato', 'onion', 'garlicc', 'curry', 'thyme', 'roti'], ['Chop the onion, garlic and potato on the green board', 'Fry the curry powder for a moment', 'Add potato, chickpeas, thyme and water'], { secs: 12, win: 6, verb: 'simmer' }, ['Cook the roti on the hot tawa', 'Serve the curry with the roti'], { noGluten: 1 }),
      D('Beef patty', '🥟', '#e8b84a', ['pastry', 'mince', 'onion', 'scotch', 'thyme', 'curry', 'crumbs'], ['Cook the mince with onion, thyme, curry powder and a little scotch bonnet', 'Stir in breadcrumbs to thicken it', 'Spoon filling onto the pastry, fold it and crimp the edge with a fork'], { secs: 12, win: 6, verb: 'bake', temp: 1 }, ['Let it cool a little', 'Wrap it in paper'], { count: ['pastry', 'patties'], noGluten: 1 }),
      D('Callaloo', '🥬', '#3f7a3a', ['callaloo', 'onion', 'garlicc', 'thyme', 'tomato', 'scotch', 'salt'], ['Wash the callaloo, strip the tough stems and chop the leaves', 'Chop the onion, garlic and tomato on the green board', 'Soften onion, garlic and thyme in a little oil', 'Add the callaloo, tomato and a whole scotch bonnet'], { secs: 8, win: 5, verb: 'steam with the lid on' }, ['Take out the scotch bonnet and thyme stalks', 'Season with salt and spoon it into a bowl'], { opt: ['scotch'] }),
      D('Fried dumplings', '🍞', '#e8b86a', ['flour', 'bakingp', 'salt'], ['Mix flour, baking powder and salt', 'Add water a little at a time and knead to a soft dough', 'Shape it into round dumplings'], { secs: 8, win: 5, verb: 'fry' }, ['Drain them on paper', 'Serve them hot'], { count: ['flour', 'dumplings'], noGluten: 1 }),
      D('Festival', '🌭', '#e8b84a', ['flour', 'cornmeal', 'sugar', 'bakingp', 'salt'], ['Mix flour, cornmeal, sugar, baking powder and salt', 'Add water and knead to a soft dough', 'Roll it into long fingers'], { secs: 8, win: 5, verb: 'fry' }, ['Drain them on paper', 'Serve warm with the fish'], { noGluten: 1 }),
      D('Fried plantain', '🍌', '#e8a83a', ['plantain'], ['Choose plantain with black skins: they are ripe and sweet', 'Peel it and slice it on a slant'], { secs: 7, win: 5, verb: 'fry' }, ['Drain on paper', 'Serve warm'])] }
  };
  const DRINKS_BY = { pizza: [['Tap water', '💧'], ['Apple juice', '🧃'], ['Lemonade', '🍋'], ['Orange juice', '🍊'], ['Milk', '🥛']], noodle: [['Tap water', '💧'], ['Green tea', '🍵'], ['Mango lassi', '🥭'], ['Apple juice', '🧃'], ['Lychee soda', '🫧']],
    burger: [['Tap water', '💧'], ['Lemonade', '🍋'], ['Orange juice', '🍊'], ['Milk', '🥛'], ['Root beer float', '🥤']], caribbean: [['Tap water', '💧'], ['Sorrel', '🍹'], ['Carrot juice', '🥕'], ['Fruit punch', '🧃'], ['Coconut water', '🥥'], ['Ginger beer', '🫚']] };
  const drinksFor = id => DRINKS_BY[id] || DRINKS_BY.pizza;
  /* how each place looks */
  const THEME = {
    pizza: { sign: 'PIZZA', wall: ['#c9714f', 'brick'], floor: ['#c98a5e', 'tiles'], accent: '#b5523b', chair: '#b5523b', cloth: '#f2efe6', menu: 'Margherita · Pepperoni · Veggie · Hawaiian · BBQ chicken · Four cheese · Calzone · Dough balls · Garlic bread · Salad · Sundae' },
    noodle: { sign: 'LOTUS NOODLE BAR', wall: ['#f1e6e6', 'plaster'], floor: ['#c9a27a', 'planks'], accent: '#c0392b', chair: '#2b2b2b', cloth: '#f7efe2', menu: 'Ramen · Stir-fry · Pad Thai · Katsu curry · Satay tofu · Gyoza · Spring rolls · Miso soup · Egg fried rice' },
    burger: { sign: 'STAR DINER', wall: ['#e6eef6', 'tiles'], floor: ['#20313a', 'tiles'], accent: '#d9433b', chair: '#d9433b', cloth: '#ffffff', menu: 'Cheeseburger · Bean burger · Hot dog · Chicken wrap · Mac and cheese · Pancakes · Chips · Onion rings · Milkshakes' },
    caribbean: { sign: 'ISLAND SPICE KITCHEN', wall: ['#f4d97a', 'plaster'], floor: ['#a8794f', 'planks'], accent: '#2f8a4a', chair: '#2f8a4a', cloth: '#fff7e0', menu: 'Jerk chicken · Rice and peas · Curry goat · Ackee and saltfish · Brown stew chicken · Escovitch fish · Curry channa and roti · Beef patties · Callaloo · Dumplings · Festival · Plantain' }
  };
  /* real UK high-street prices in pence (2026); SIM rounds them to whole pounds for the youngest players */
  const PRICES = { 'Margherita pizza': 1050, 'Pepperoni pizza': 1250, 'Veggie supreme pizza': 1295, 'Hawaiian pizza': 1250, 'BBQ chicken pizza': 1350, 'Four cheese pizza': 1295, 'Calzone': 1350, 'Dough balls': 595, 'Garlic bread': 550, 'Rocket and tomato salad': 595, 'Ice cream sundae': 650,
    'Chicken ramen': 1350, 'Veg stir-fry noodles': 1150, 'Pad Thai': 1295, 'Satay tofu with rice': 1195, 'Chicken katsu curry': 1395, 'Vegetable gyoza': 650, 'Vegetable spring rolls': 550, 'Miso soup': 395, 'Egg fried rice': 450,
    'Cheeseburger': 1195, 'Bean burger': 1095, 'Hot dog': 895, 'Chicken wrap': 950, 'Mac and cheese': 850, 'Pancake stack': 895, 'Chips': 395, 'Onion rings': 450, 'Banana milkshake': 550, 'Chocolate milkshake': 550,
    'Jerk chicken': 1150, 'Rice and peas': 400, 'Curry goat with rice': 1495, 'Ackee and saltfish': 1395, 'Brown stew chicken': 1250, 'Escovitch fish': 1595, 'Curry channa and aloo with roti': 1095, 'Beef patty': 350, 'Callaloo': 450, 'Fried dumplings': 300, 'Festival': 350, 'Fried plantain': 400,
    'Water': 0, 'Tap water': 0, 'Apple juice': 295, 'Lemonade': 325, 'Orange juice': 295, 'Milk': 150, 'Green tea': 250, 'Mango lassi': 395, 'Lychee soda': 325, 'Root beer float': 450, 'Sorrel': 350, 'Carrot juice': 350, 'Fruit punch': 325, 'Coconut water': 300, 'Ginger beer': 295 };
  const PRICE = name => { const t = PRICES[name] != null ? PRICES[name] : 500; return window.SIM && SIM._ && SIM._.P ? SIM._.P(t, t, t) : t; };
  const MENU = id => CUISINE[id].dishes.map(d => [d.name, d.emoji, PRICE(d.name)]);

  /* ---------- shared kitchen and dining positions (every restaurant has the same plan) ---------- */
  const TABLES = [[-6.8, 2.0], [-3.5, 2.0], [3.5, 2.0], [6.8, 2.0], [-5.15, 5.6], [5.15, 5.6]];
  const K = { rail: [2.6, -2.75], sink: [2.0, -5.6], fridge: [-7.9, -4.3], bench: [-1.5, -4.1], cook: [-5.6, -4.05], pass: [0.4, -2.75], passFront: [0.4, -0.35], till: [2.4, -0.35], door: [0, 4.9] };
  const tableStand = i => [TABLES[i][0], TABLES[i][1] - 1.65];

  /* a floating label that can change its text */
  function label(ctx, x, y, z, w = 1.9) { const Tt = ctx.T, k = ctx.k; let cur = null, sp = null;
    return { set(text, bg = '#ffffff', fg = '#20313a') { const key = text + bg; if (key === cur) return; cur = key; if (sp) { ctx.scene.remove(sp); sp.material.map && sp.material.map.dispose(); sp.material.dispose(); sp = null; } if (!text) return; const tex = k.textTex(text, { bg, fg, w: 1024, h: 150, size: 66 }); sp = new Tt.Sprite(new Tt.SpriteMaterial({ map: tex, depthTest: false })); sp.scale.set(w, w * 0.146, 1); sp.position.set(x, y, z); sp.renderOrder = 12; ctx.scene.add(sp); ctx.props.push(sp); },
      remove() { if (sp) ctx.scene.remove(sp); sp = null; cur = null; } }; }
  /* run something every frame while the shift lasts */
  function tick(ctx, fn) { const ud = ctx.scene.userData; const f = (dt, t) => { if (!ctx.live) return; fn(dt, t); }; (ud.always || []).push(f); ctx.ticks = (ctx.ticks || []).concat(f); }
  function untick(ctx) { const a = ctx.scene.userData.always || []; (ctx.ticks || []).forEach(f => { const i = a.indexOf(f); if (i >= 0) a.splice(i, 1); }); ctx.live = false; }
  /* glow the station you need next */
  function glow(ctx, key) { Object.entries(ctx.st || {}).forEach(([k2, st]) => { if (st.ring) { st.ring.material.opacity = k2 === key ? 0.95 : 0.22; st.ring.scale.setScalar(k2 === key ? 1.25 : 1); } }); }

  /* ================= CHEF ================= */
  function chefJob(id) { const C = CUISINE[id];
    return { keeper: id === 'pizza' ? [-3.4, -4.4, 7.4, -3.2] : [-3.4, -4.4, 7.4, -3.2], behind: [K.pass[0] + 1.2, K.pass[1] - 0.3, 0], noun: 'Ticket', rounds: b => ({ early: 2, middle: 3, older: 3 })[b],
      waitText: 'Listen for the next ticket…',
      intro: () => `${C.name} kitchen! You’re the chef. Wash your hands, then take each ticket from the rail. Fridge → prep bench → ${C.cook[1].toLowerCase()} → pass. Follow the glowing circle.`,
      setup(ctx) { ctx.live = true; ctx.washed = false; ctx.st = {};
        const add = (key, icon, lab, at, top, use0) => { const use = c => { if (ctx.acting) return; return use0(c); }; const st = { icon, label: lab, at, top, use }; ctx.station(st); ctx.st[key] = st; };
        add('rail', '🧾', 'Ticket rail', K.rail, [K.rail[0], 1.9, -1.6], c => chefRail(c, id));
        add('sink', '🚰', 'Sink', K.sink, [K.sink[0], 1.8, -6.6], c => chefSink(c));
        add('fridge', '🧊', 'Fridge', K.fridge, [-8.3, 2.4, -5.6], c => chefFridge(c, id));
        add('bench', '🔪', 'Prep bench', K.bench, [-1.5, 1.6, -5.4], c => chefBench(c, id));
        add('cook', C.cook[0], C.cook[1], K.cook, [-5.6, 2.2, -5.7], c => chefCook(c, id));
        add('pass', '🛎', 'The pass', K.pass, [K.pass[0], 1.6, -1.6], c => chefPass(c, id));
        ctx.cookLab = label(ctx, -5.6, 3.0, -5.2, 3.2); ctx.passLab = label(ctx, K.pass[0], 2.5, -1.6, 2.8);
        // a server who takes finished food to the tables
        ctx.server = ctx.wk.add(K.passFront[0] + 1.2, K.passFront[1] + 0.2, true); ctx.server.ghost = true; ctx.server.nav = ctx.nav;
        tick(ctx, () => { const o = ctx.order; if (!o || !o.oven) { ctx.cookLab.set(''); if (ctx.st.cook.node && ctx.scene.userData.setUseText) ctx.scene.userData.setUseText(ctx.st.cook.node, `${C.cook[0]} ${C.cook[1]}`); return; } const el = (performance.now() - o.oven.t0) / 1000 * (window.WF_TIMESCALE || 1), left = o.dish.cook.secs - el;
          o.oven.el = el; if (ctx.ticket) cookTick(ctx, ctx.ticket, el); if (ctx.scene.userData.setUseText && ctx.st.cook.node) ctx.scene.userData.setUseText(ctx.st.cook.node, `${C.cook[0]} ${C.cook[1]} · ${left > 0 ? '⏱ ' + Math.ceil(left) + 's' : left > -o.dish.cook.win ? '✅ Ready!' : '🔥 Burning!'}`); if (left > 0) ctx.cookLab.set(`⏱ ${Math.ceil(left)}s · ${o.dish.name}${o.dish.cook.temp ? ' · 🌡 ' + tempAt({ dish: o.dish }, el) + '°C' : ''}`, '#fff7dc'); else if (left > -o.dish.cook.win) ctx.cookLab.set(`✅ Ready! Take it out`, '#dcefe0', '#1f5a2e'); else ctx.cookLab.set(`🔥 Burning!`, '#fde2d8', '#8a2a1a');
          if (left <= 0 && !o.oven.rang) { o.oven.rang = 1; window.WF_SOUND && WF_SOUND.fx('bell'); ctx.draw(); } if (left < -o.dish.cook.win && !o.oven.smoke) { o.oven.smoke = 1; ctx.draw(); } }); },
      round(ctx) { const b = ctx.band, dishes = C.dishes.filter(d => !(b === 'early' && (d.cook && d.cook.temp))); const dish = nextDish(id, dishes);
        const req = []; const r = Math.random(), flag = (n, f) => ING[n][3] && ING[n][3][f];
        const milkOk = !dish.noMilk && dish.need.some(n => flag(n, 'milk')) && dish.need.filter(n => flag(n, 'milk')).every(n => n in SWAP.milk);
        const glutenOk = !dish.noGluten && dish.need.some(n => flag(n, 'gluten')) && dish.need.filter(n => flag(n, 'gluten')).every(n => SWAP.gluten[n]);
        const kind = pickReq(id, [ctx.round > 1 && milkOk ? 'milk' : null, ctx.round > 1 && glutenOk ? 'gluten' : null, b !== 'early' && dish.need.some(n => flag(n, 'nut')) ? 'nut' : null, dish.opt.length ? 'no' : null, 'none', 'none'].filter(Boolean));
        if (kind === 'no') req.push('no:' + pick(dish.opt)); else if (kind !== 'none') req.push(kind);
        const table = nextTable(id), cnt = dish.count && b !== 'older' ? rint(2, b === 'early' ? 5 : 8) : 0, half = dish.half && b === 'older';
        ctx.ticket = { dish, req, table, cnt, half, stage: 'rail', fetched: [], prepI: 0, finI: 0 };
        ctx.waitText = ''; window.WF_SOUND && WF_SOUND.fx('bell'); glow(ctx, 'rail');
        ctx.setOrder({ who: 'Waiter', say: `Order in! Table ${table}: ${dish.name}${req.length ? ', ' + reqText(req[0]) : ''}.`, lines: chefLines(ctx), keepCust: true, dish }); },
      cleanup(ctx) { if (ctx.actClose) ctx.actClose(); cookVisual(ctx, null, false); untick(ctx); } }; }
  /* variety: each kitchen deals dishes like a shuffled deck, so the same order doesn't keep coming back (remembered between shifts) */
  const DECK = {}, LAST = {};
  function nextDish(id, dishes) { let d = DECK[id] = (DECK[id] || []).filter(n => dishes.some(x => x.name === n)); if (!d.length) { d = DECK[id] = shuffle(dishes.map(x => x.name)); if (LAST[id] && d[0] === LAST[id] && d.length > 1) d.push(d.shift()); } const name = d.shift(); LAST[id] = name; return dishes.find(x => x.name === name); }
  const REQ_LAST = {}; function pickReq(id, kinds) { const k2 = kinds.filter(k => k !== REQ_LAST[id] || k === 'none'); const k = pick(k2.length ? k2 : kinds); REQ_LAST[id] = k; return k; }
  const TBL_LAST = {}; function nextTable(id) { let t; do { t = rint(1, 6); } while (t === TBL_LAST[id]); TBL_LAST[id] = t; return t; }
  const reqText = r => r === 'nutsafe' ? 'PEANUT ALLERGY: keep it peanut-free' : r === 'milk' ? 'MILK ALLERGY: no dairy' : r === 'gluten' ? 'GLUTEN-FREE please' : r === 'nut' ? 'PEANUT ALLERGY' : r.startsWith('no:') ? 'no ' + ING[r.slice(3)][0].toLowerCase() : r;
  /* what the ticket needs once requests are applied */
  function needed(tk) { let need = tk.dish.need.slice(); tk.req.forEach(r => { if (r === 'milk') need = need.map(n => n in SWAP.milk ? SWAP.milk[n] : n).filter(Boolean); if (r === 'gluten') need = need.map(n => SWAP.gluten[n] || n); if (r.startsWith('no:')) need = need.filter(n => n !== r.slice(3)); }); return need; }
  function chefLines(ctx) { const tk = ctx.ticket; if (!tk) return []; const st = ['rail', 'wash', 'fridge', 'prep', 'rawwash', 'cook', 'finish', 'pass'];
    const at = s => s === 'rail' ? !!tk.taken || st.indexOf(tk.stage) > 0 : st.indexOf(tk.stage) >= st.indexOf(s); /* stage = the last step finished */ const raw = needed(tk).some(n => ING[n][3] && ING[n][3].raw);
    const L = [{ text: 'Take the ticket from the rail', done: () => at('rail') }];
    if (!ctx.washed || tk.req.includes('milk') || tk.req.includes('nutsafe')) L.push({ text: tk.req.includes('milk') ? 'Allergy order: wash hands and use clean tools' : 'Wash your hands at the sink', done: () => at('wash') });
    L.push({ text: 'Get the ingredients from the fridge', done: () => at('fridge') }, { text: `Prepare it at the bench (${tk.dish.prep.length} steps)`, done: () => at('prep') });
    if (raw) L.push({ text: 'Wash your hands after touching raw meat', done: () => at('rawwash') });
    if (tk.dish.cook) L.push({ text: `Cook it (${tk.dish.cook.verb}): take it off when it’s ready`, done: () => at('cook') });
    L.push({ text: 'Finish and plate it at the bench', done: () => at('finish') }, { text: 'Ring the bell at the pass', done: () => false }); return L; }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  /* what the chef carries: a pot for stews and soups, a bowl for noodles, otherwise a plate, showing the real ingredients */
  const POTS = /stew|simmer|steam|heat|boil/; const BOWLS = /ramen|soup|curry|noodle|rice|callaloo|mac and/i;
  function carry(tk, cooked) { const d = tk.dish, cols = needed(tk).map(n => ING[n][2]); const vb = d.cook ? d.cook.verb : '';
    if (!cooked) return POTS.test(vb) ? { kind: 'pot', name: d.name + ' (in the pot)', a: { foods: [cols[cols.length - 1], ...cols.slice(0, 4)] } } : { kind: 'plate', name: d.name + (d.cook ? ' (raw)' : ''), a: { foods: cols.slice(0, 5) } };
    return BOWLS.test(d.name) ? { kind: 'bowl', name: d.name, a: { foods: [d.col, ...cols.slice(1, 4)] } } : { kind: 'plate', name: d.name, a: { foods: [d.col].concat(cols.length > 2 ? [cols[1]] : []) } }; }
  function next(ctx, stage, key) { const tk = ctx.ticket; tk.stage = stage; ctx.order.lines = chefLines(ctx); glow(ctx, key); ctx.draw(); }
  function nextAfterPrep(ctx) { const tk = ctx.ticket, raw = needed(tk).some(n => ING[n][3] && ING[n][3].raw); if (raw) { ctx.say('You touched raw meat. Wash your hands before you touch anything else.', null, true); return next(ctx, 'prep', 'sink'); } return afterRaw(ctx); }
  function afterRaw(ctx) { const tk = ctx.ticket; if (tk.dish.cook) { ctx.say(`Now cook it (${tk.dish.cook.verb}). Watch the timer above the ${CUISINE[ctx.est].cook[1].toLowerCase()}.`, null, true); return next(ctx, 'rawwash', 'cook'); } ctx.say('No cooking needed. Finish it at the bench.', null, true); tk.stage = 'cook'; return next(ctx, 'cook', 'bench'); }
  function chefRail(ctx, id) { const tk = ctx.ticket; if (!tk) return ctx.say('No tickets yet. Listen for the bell.', null, true); if (tk.stage !== 'rail') return ctx.say(`Ticket: table ${tk.table}, ${tk.dish.name}${tk.req.length ? ', ' + reqText(tk.req[0]) : ''}${tk.cnt ? `, ${tk.cnt} ${tk.dish.count[1]}` : ''}.`, null, true);
    if (tk.req.includes('nut')) return ctx.choose(`⚠ Peanut allergy. ${tk.dish.name} is made with peanut satay sauce. What do you do?`, [{ emoji: '🗣', label: 'Tell the waiter it has peanuts and offer another dish', value: 'ok' }, { emoji: '🥄', label: 'Just scrape the sauce off', value: 'no' }, { emoji: '🤷', label: 'Make it anyway', value: 'no' }], v => {
      if (v !== 'ok') { ctx.slips++; return ctx.say('No! Even a tiny bit of peanut can make someone with an allergy very ill. We never risk it. Tell the waiter.', null, true); }
      const alt = pick(CUISINE[id].dishes.filter(d => !d.need.some(n => ING[n][3] && ING[n][3].nut))); tk.dish = alt; tk.req = ['nutsafe']; tk.taken = 1; ctx.say(`Good, safe choice. The customer will have ${alt.name} instead. Wash your hands and keep it peanut-free.`, 'Waiter'); ctx.order.say = `Table ${tk.table} changed to ${alt.name}. Peanut allergy: keep it peanut-free.`; next(ctx, 'rail', 'sink'); });
    tk.taken = 1; ctx.say(`Table ${tk.table}: ${tk.dish.name}${tk.req.length ? '. ' + reqText(tk.req[0]) : ''}${tk.cnt ? `. ${tk.cnt} ${tk.dish.count[1]}` : ''}${tk.half ? '. Toppings on half only' : ''}.`, null, true);
    if (!ctx.washed || tk.req.includes('milk')) next(ctx, 'rail', 'sink'); else next(ctx, 'wash', 'fridge'); }
  function chefSink(ctx) { const tk = ctx.ticket; ctx.say('Scrub with soap for 20 seconds: palms, backs, between fingers, thumbs and nails. Rinse and dry.', null, true); window.WF_SOUND && WF_SOUND.fx('pop');
    ctx.washed = true; if (!tk) return; if (tk.stage === 'rail') { if (!tk.taken) { glow(ctx, 'rail'); return ctx.say('Clean hands! Now take the ticket from the rail.', null, true); } return next(ctx, 'wash', 'fridge'); }
    if (tk.stage === 'prep') return afterRaw(ctx); }
  function chefFridge(ctx, id) { const tk = ctx.ticket; if (!tk || tk.stage === 'rail') return ctx.say(tk && tk.taken ? 'Wash your hands first.' : 'Take a ticket first.', null, true); if (tk.stage !== 'wash') return ctx.say('You already have everything for this one.', null, true);
    const need = needed(tk), base = [...new Set(CUISINE[id].dishes.flatMap(d => d.need))]; const swaps = base.map(n => SWAP.milk[n]).concat(base.map(n => SWAP.gluten[n])).filter(Boolean); const all = [...new Set(base.concat(swaps, need))];
    const orig = tk.dish.need.filter(n => !need.includes(n)); /* the unsafe originals stay in as traps */ const opts = shuffle(need.concat(orig, shuffle(all.filter(n => !need.includes(n) && !orig.includes(n))).slice(0, ctx.band === 'early' ? 4 : ctx.band === 'middle' ? 7 : 10))).map(n => ({ emoji: ING[n][1], label: ING[n][0], value: n }));
    ctx.choose(`Fridge: take what ${tk.dish.name} needs${tk.req.length && tk.req[0] !== 'nut-safe' ? ' (' + reqText(tk.req[0]) + ')' : ''}`, opts, picked => { const extra = picked.filter(n => !need.includes(n)), miss = need.filter(n => !picked.includes(n));
      if (extra.length || miss.length) { ctx.slips++; const al = extra.find(n => tk.req.includes('milk') && ING[n][3] && ING[n][3].milk) || extra.find(n => tk.req.includes('gluten') && ING[n][3] && ING[n][3].gluten); return ctx.say(al ? `Stop! ${ING[al][0]} isn’t safe for this customer. Look for the allergy-safe swap.` : miss.length ? `You still need: ${miss.map(n => ING[n][0].toLowerCase()).join(', ')}.` : `${tk.dish.name} doesn’t need ${extra.map(n => ING[n][0].toLowerCase()).join(', ')}. Put ${extra.length > 1 ? 'them' : 'it'} back.`, null, true); }
      need.forEach(n => ctx.give({ kind: 'goods', name: ING[n][0], a: { colour: ING[n][2], shape: 'round' } })); ctx.say('Got everything. Take it to the prep bench.', null, true); next(ctx, 'fridge', 'bench'); }, { multi: true, doneLabel: 'Take these', note: ctx.band === 'early' ? 'Tap each thing you need, then Take these.' : 'Choose exactly what the ticket needs.' }); }
  function chefBench(ctx, id) { const tk = ctx.ticket; if (!tk) return ctx.say('No ticket yet.', null, true);
    if (tk.stage === 'fridge') return prepStep(ctx);
    if (tk.stage === 'cook' && tk.cooked !== false) return finishStep(ctx);
    if (tk.stage === 'wash' || tk.stage === 'rail') return ctx.say('Get the ingredients from the fridge first.', null, true);
    ctx.say(tk.stage === 'prep' ? 'Wash your hands first.' : tk.stage === 'rawwash' ? `It needs cooking first (${tk.dish.cook.verb}).` : 'Next: the pass.', null, true); }
  function stepChoice(ctx, title, steps, i, extra, done) { const right = steps[i]; const wrongs = shuffle(steps.slice(i + 1).concat(extra)).slice(0, ctx.band === 'early' ? 1 : 2);
    ctx.choose(title + ` (step ${i + 1} of ${steps.length})`, shuffle([right, ...wrongs]).map(s => ({ label: s, value: s })), v => { if (v !== right) { ctx.slips++; window.WF_SOUND && WF_SOUND.fx('tap'); ctx.say(steps.includes(v) ? 'Not yet: that comes later. What comes first?' : 'Hmm, a real chef wouldn’t do that. Try again.', null, true); return stepChoice(ctx, title, steps, i, extra, done); } window.WF_SOUND && WF_SOUND.fx('pop'); benchSim(ctx, ctx.ticket, right, () => { if (i + 1 < steps.length) stepChoice(ctx, title, steps, i + 1, extra, done); else done(); }); }); }
  const BAD = ['Use the same board for raw meat and salad', 'Lick the spoon and put it back', 'Skip washing the vegetables', 'Put it straight on the plate raw', 'Turn the heat to the very top and walk away'];
  /* the close-up 3D bench (KITCHEN3D): you handle the food yourself */
  const K3 = () => window.KITCHEN3D && window.WF3D && WF3D.ok;
  function mainOf(tk) { const need = needed(tk), n = tk.dish.name; if (/dumpling|festival/i.test(n) && !need.includes('dumpw')) return 'dough';
    return need.find(k => ING[k][3] && ING[k][3].raw) || need.find(k => /^(dough|gfbase|pastry|roti|wrap|srwrap|dumpw|sausage|vpatty|tofu|plantain|potato|ackee|macaroni|noodles|ricen)$/.test(k)) || need.find(k => !/sauce|oil|salt|sugar|flour|milk|powder/i.test(ING[k][0])) || need[0]; }
  function shapeOf(tk) { const n = tk.dish.name, m = mainOf(tk); return /calzone|beef patty/i.test(n) ? 'half' : /dough balls|dumpling/i.test(n) ? 'balls' : /festival|chips/i.test(n) ? 'sticks' : /^(dough|gfbase|roti)$/.test(m) ? 'disc' : null; }
  function prepLook(tk) { const m = mainOf(tk), d = tk.dish, need = needed(tk); const ments = t => window.KITCHEN3D ? KITCHEN3D.mentions(t, need, ING) : [];
    const cut = d.prep.some(t => KITCHEN3D.kindOf(t) === 'cut' && !/^(score|flatten|cube)/i.test(t) && (ments(t)[0] === m || /^(peel it|cut them)/i.test(t)));
    const rub = d.prep.some(t => /^(rub|season|coat)/i.test(t) && (ments(t).includes(m) || /\bit\b/.test(t)));
    return { prepLook: cut && !shapeOf(tk) ? 'pieces' : null, coatCol: !rub ? null : need.includes('browning') ? '#4a2a14' : need.includes('scotch') && need.includes('pimento') ? '#5a3018' : need.includes('panko') || need.includes('flour') ? '#d9b070' : '#9a6a3a' }; }
  function bench(ctx, o, fallback, after) { if (!K3()) return fallback(); ctx.acting = true; const tk = ctx.ticket; const need = needed(tk);
    KITCHEN3D.open(Object.assign({ ING, band: ctx.band, main: mainOf(tk), mainShape: shapeOf(tk), doneCol: tk.dish.col, dabs: shapeOf(tk) === 'disc' || shapeOf(tk) === 'half' ? need.filter(k => k !== mainOf(tk)).map(k => ING[k][2]) : null }, o), res => { ctx.acting = false; ctx.draw && ctx.draw();
      if (res.skipped) return fallback(); if (res.away) return ctx.say('You stepped away from the bench. Come back to it to carry on.', null, true); ctx.slips += res.slips || 0; after(res); }); }
  function prepStep(ctx) { const tk = ctx.ticket, steps = ctx.band === 'early' ? tk.dish.prep.slice(0, Math.min(3, tk.dish.prep.length)) : tk.dish.prep;
    const then = () => {
      const after = () => { ctx.clearHand(); ctx.give(carry(tk, !tk.dish.cook)); nextAfterPrep(ctx); };
      if (tk.cnt) { const opts = shuffle([tk.cnt, tk.cnt + 1, Math.max(1, tk.cnt - 1)]); return ctx.choose(`The ticket says ${tk.cnt} ${tk.dish.count[1]}. How many do you add?`, opts.map(n => ({ label: String(n), value: n })), v => { if (v !== tk.cnt) { ctx.slips++; ctx.say(`Count again: the ticket says ${tk.cnt}.`, null, true); } after(); }); }
      if (tk.half) return ctx.choose('Ham and pineapple on HALF the pizza. It’s cut into 8 slices. How many slices get toppings?', [4, 2, 6].map(n => ({ label: n + ' slices', value: n })), v => { if (v !== 4) { ctx.slips++; ctx.say('Half of 8 is 4.', null, true); } after(); });
      after(); };
    bench(ctx, { mode: 'prep', title: `Prep: ${tk.dish.name}`, steps: steps.map(t => ({ text: t })), items: needed(tk), mainShape: null, dabs: null }, () => stepChoice(ctx, `Prep: ${tk.dish.name}. What do you do next?`, steps, 0, BAD, then), then); }
  function chefCook(ctx, id) { const tk = ctx.ticket, o = ctx.order; if (!tk || !tk.dish.cook) return ctx.say('Nothing to cook right now.', null, true);
    if (tk.stage === 'prep') return ctx.say('Wash your hands after touching raw meat first.', null, true);
    if (tk.stage !== 'rawwash' && !o.oven) return ctx.say(tk.stage === 'cook' ? 'That’s cooked. Finish it at the bench.' : 'Prepare it at the bench first.', null, true);
    if (K3()) { const c = tk.dish.cook; return bench(ctx, { ...prepLook(tk), mode: 'cook', title: `${c.verb[0].toUpperCase() + c.verb.slice(1)}: ${tk.dish.name}`, cook: c, state: o.oven || {}, onStart: st => { ctx.clearHand(); o.oven = st; cookVisual(ctx, tk, true); glow(ctx, 'cook'); } }, () => {}, res => {
        if (res.burnt) { o.oven = null; cookVisual(ctx, tk, false); tk.stage = 'fridge'; ctx.say('Oh no, it’s burnt! We can’t serve that. Bin it and make it again.', null, true); return prepAgain(ctx); }
        if (res.cooked) { o.oven = null; cookVisual(ctx, tk, false); ctx.give(carry(tk, true)); ctx.say(c.temp ? 'Safe and perfectly cooked! Finish it at the bench.' : 'Perfectly cooked! Finish it at the bench.', null, true); return next(ctx, 'cook', 'bench'); } }); }
    if (!o.oven) { ctx.clearHand(); o.oven = { t0: performance.now() }; cookVisual(ctx, tk, true); window.WF_SOUND && WF_SOUND.fx('portal'); ctx.say(`In it goes! It takes about ${tk.dish.cook.secs} seconds. Come back when it’s ready, not before and not too late.`, null, true); glow(ctx, 'cook'); return ctx.draw(); }
    const el = o.oven.el || 0, c = tk.dish.cook;
    if (el < c.secs) { if (c.temp) { ctx.slips++; return ctx.say(`You check it with the probe: ${tempAt(tk, el)}°C. Meat must reach 75°C in the middle, so it’s not safe yet. Leave it on.`, null, true); } return ctx.say(`Not ready yet: ${Math.ceil(c.secs - el)} more seconds. ${/bake|fry/.test(c.verb) ? 'It’s still pale.' : 'It’s not cooked through.'}`, null, true); }
    if (el > c.secs + c.win) { ctx.slips++; o.oven = null; cookVisual(ctx, tk, false); tk.stage = 'fridge'; ctx.say('Oh no, it’s burnt! We can’t serve that. Bin it and make it again.', null, true); prepAgain(ctx); return; }
    const done = () => { o.oven = null; cookVisual(ctx, tk, false); ctx.give(carry(tk, true)); ctx.say(c.temp ? `The probe reads ${tempAt(tk, el)}°C: safe and perfectly cooked! Finish it at the bench.` : 'Perfectly cooked! Finish it at the bench.', null, true); next(ctx, 'cook', 'bench'); };
    done(); }
  function prepAgain(ctx) { ctx.clearHand(); next(ctx, 'fridge', 'bench'); ctx.say('Start again at the prep bench: you still have the ingredients.', null, true); }
  function finishStep(ctx) { const tk = ctx.ticket; const fin = () => { ctx.clearHand(); ctx.give(carry(tk, true)); ctx.say('Looks great. Take it to the pass and ring the bell!', null, true); next(ctx, 'finish', 'pass'); };
    const need = needed(tk), m = mainOf(tk), items = [m].concat(need.filter(k => k !== m && tk.dish.finish.some(t => KITCHEN3D.mentions(t, [k], ING).length))); const vb = tk.dish.cook ? tk.dish.cook.verb : '';
    bench(ctx, { ...prepLook(tk), mode: 'finish', title: `Finish: ${tk.dish.name}`, steps: tk.dish.finish.map(t => ({ text: t })), items, doneCol: tk.dish.cook ? tk.dish.col : null, potCol: /simmer|stew|boil|curry|pot/.test(vb) ? tk.dish.col : null },
      () => stepChoice(ctx, `Finish: ${tk.dish.name}`, tk.dish.finish, 0, ['Leave it on the side to go cold', 'Wipe the plate with your apron'], fin), fin); }
  function chefPass(ctx, id) { const tk = ctx.ticket; if (!tk || tk.stage !== 'finish') return ctx.say(tk ? 'It isn’t ready for the pass yet.' : 'Nothing to send.', null, true);
    const it = ctx.hand[0]; ctx.clearHand(); window.WF_SOUND && WF_SOUND.fx('bell'); ctx.passLab.set(`🛎 Table ${tk.table}: ${tk.dish.emoji}`, '#fff7dc');
    const sv = ctx.server; const [tx, tz] = TABLES[(tk.table - 1) % TABLES.length]; ctx.wk.go(sv, K.passFront[0], K.passFront[1] + 0.3, () => { ctx.wk.go(sv, tx, tz - 1.5, () => { sv.face = [tx, tz]; sv.wait = 1.4; ctx.wk.go(sv, K.passFront[0] + 1.2, K.passFront[1] + 0.2); }); });
    setTimeout(() => ctx.passLab.set(''), 3500); glow(ctx, 'rail');
    const clean = ctx.slips === (ctx.slipsAt || 0); ctx.slipsAt = ctx.slips; ctx.ticket = null; ctx.serve(true, `Service! Table ${tk.table} gets their ${tk.dish.name}.${clean ? ' Perfect, chef!' : ''}`); }


  /* ================= hands-on actions: you do each step yourself at the bench ================= */
  const ACT = [[/^(wash|rinse|soak|clean)|wash the|in cold water/i, 'wash', '🚰', 'Hold to wash', 0], [/^(chop|slice|cut|grate|shred|score|peel|dice|flake|strip|shave)/i, 'chop', '🔪', 'Tap to chop', 6],
    [/^(stir|mix|whisk|blend|beat|toss|fluff|fold in|melt butter)/i, 'stir', '🥄', 'Tap to stir', 7], [/^(fry|brown|soften|simmer|heat|boil|cook|toast|warm|burn|bake|steam|soft-boil|melt|let it bubble)/i, 'heat', '🔥', 'Hold to cook', 0],
    [/^(spread|rub|brush|coat|season|dust|sprinkle|drizzle|pour|spoon|top|add|scatter|lay|tear|dot|finish|put the dressing|use rice)/i, 'spread', '🫗', 'Hold to add it', 0], [/./, 'shape', '✋', 'Tap to do it', 5]];
  const actOf = text => ACT.find(a => a[0].test(text));
  function colourFor(tk, text) { const t = text.toLowerCase(), need = needed(tk); const hit = need.find(n => t.includes(ING[n][0].toLowerCase().split(' ').pop().replace(/s$/, ''))); return ING[hit || need[0]][2]; }
  function benchSim(ctx, tk, text, done, o = {}) {
    const T3 = ctx.T, k = ctx.k, ud = ctx.scene.userData, A = o.kind ? ACT.find(a => a[1] === o.kind) : actOf(text), [, kind, icon] = A, label = o.label || A[3], taps = A[4]; const col = o.col || colourFor(tk, text);
    const g = new T3.Group(); if (o.at) g.position.set(o.at[0], o.at[1], o.at[2]); else g.position.set(-1.5, 0.99, -D0() + 1.95); ctx.scene.add(g); ctx.actG = g;
    const raw = !!tk && needed(tk).some(n => ING[n][3] && ING[n][3].raw) && /chicken|beef|goat|mince|meat|patty|fish|snapper/i.test(text);
    k.B(0.7, 0.03, 0.42, raw ? '#d9433b' : '#6aa36f', 0, 0, 0, g); // red board for raw meat, green for veg
    const item = k.S(0.12, col, kind === 'stir' || kind === 'heat' ? 0.45 : -0.05, 0.08, 0, g, { s: [1.3, 0.7, 1], seg: 14 }); const pieces = [];
    let tool = null, pot = null, fill = null, coat = null; const drops = [];
    if (kind === 'chop') { tool = k.grp(0.15, 0.25, 0, g); k.B(0.32, 0.02, 0.07, '#c9cfd4', 0, 0, 0, tool); k.B(0.14, 0.04, 0.05, '#3a2a1a', 0.22, 0, 0, tool); }
    if (kind === 'stir' || kind === 'heat') { pot = k.grp(-0.1, 0, 0, g); if (kind === 'heat') { k.C(0.24, 0.2, 0.12, '#3a3a3a', 0, 0, 0, pot, { seg: 18 }); k.B(0.3, 0.025, 0.05, '#20313a', 0.38, 0.09, 0, pot); } else k.C(0.22, 0.14, 0.16, '#f4f0e6', 0, 0, 0, pot, { seg: 18 }); fill = k.C(0.2, 0.2, 0.02, '#d9cdb8', 0, kind === 'heat' ? 0.1 : 0.14, 0, pot, { seg: 18 }); tool = k.grp(-0.1, 0.18, 0, g); k.C(0.012, 0.012, 0.36, '#8a6a4a', 0.1, 0.1, 0, tool, { rz: 0.5, seg: 6 }); }
    if (kind === 'spread') { coat = k.C(0.15, 0.15, 0.03, col, -0.05, 0.16, 0, g, { seg: 16 }); coat.scale.setScalar(0.05); }
    // the action pad
    const hud = ctx.panel.parentNode, pad = document.createElement('div'); pad.className = 'work-act';
    pad.innerHTML = `<div class="wa-step">${text.replace(/[<>&]/g, '')}</div><button class="wa-btn">${icon} ${label}${taps ? ` <span>0/${taps}</span>` : ''}</button><div class="wa-bar"><i></i></div><div class="wa-tip">${taps ? 'Tap the button (or press Space)' : 'Press and hold the button (or hold Space)'}</div>`;
    hud.appendChild(pad); const btn = pad.querySelector('.wa-btn'), bar = pad.querySelector('.wa-bar i');
    const camBefore = ud.camOverride; const pp = ud.player ? ud.player.position : { x: g.position.x, z: g.position.z + 1 }; let cyaw = Math.atan2(-(g.position.x - pp.x), -(g.position.z - pp.z)), cpit = 0.95; const RD = (ctx.R && ctx.R.D) || 6; if (Math.abs(pp.z + Math.cos(cyaw) * 3.4 * Math.cos(cpit)) > RD - 0.4) { cyaw += Math.PI; cpit = 1.38; pad.classList.add('wa-top'); } /* no room behind you: look down over the counter from the front */ ud.camOverride = { yaw: cyaw, pitch: cpit, dist: 3.4 }; ctx.acting = true; hud.classList.add('hud-acting');
    let prog = 0, holding = false, bump = 0, fin = false; const T0 = performance.now();
    const tap = () => { if (fin) return; if (taps) { prog += 1 / taps; bump = 1; window.WF_SOUND && WF_SOUND.fx(kind === 'chop' ? 'tap' : 'pop'); if (kind === 'chop') { const pc = k.S(0.035, col, 0.12 + pieces.length * 0.06, 0.05, 0.12, g, { seg: 8 }); pieces.push(pc); item.scale.x = Math.max(0.3, 1.3 - pieces.length * 0.16); } const sp = btn.querySelector('span'); if (sp) sp.textContent = Math.min(taps, Math.round(prog * taps)) + '/' + taps; } };
    const down = e => { e && e.preventDefault(); if (taps) tap(); else holding = true; }, up = () => { holding = false; };
    btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
    const kd = e => { if (e.code === 'Space' || e.key === 'e' || e.key === 'E') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) down(); } }, ku = e => { if (e.code === 'Space' || e.key === 'e' || e.key === 'E') { e.stopImmediatePropagation(); up(); } };
    window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
    const cooked = new T3.Color(col), start = new T3.Color('#d9cdb8');
    const f = (dt, t) => { if (fin) return; if (holding) { prog += dt / 1.6; if (Math.random() < 0.15) window.WF_SOUND && WF_SOUND.fx(kind === 'wash' ? 'pop' : 'tap'); } bump = Math.max(0, bump - dt * 6);
      const p = Math.min(1, prog); bar.style.width = (p * 100).toFixed(0) + '%';
      if (tool && kind === 'chop') tool.position.y = 0.12 + bump * 0.14;
      if (tool && (kind === 'stir' || kind === 'heat')) { tool.rotation.y = (holding || bump > 0 ? t * 6 : tool.rotation.y); }
      if (fill) { fill.material.color.copy(start).lerp(cooked, p); if (kind === 'heat' && holding && Math.random() < 0.3) { const st = k.S(0.03, '#ffffff', -0.1 + (Math.random() - 0.5) * 0.2, 0.2, (Math.random() - 0.5) * 0.2, g, { seg: 6 }); st.material.transparent = true; st.material.opacity = 0.6; drops.push([st, 0]); } }
      if (kind === 'wash' && holding && Math.random() < 0.5) { const d2 = k.S(0.015, '#7fc4ff', -0.05 + (Math.random() - 0.5) * 0.2, 0.5, (Math.random() - 0.5) * 0.15, g, { seg: 6 }); drops.push([d2, 0]); }
      if (coat) coat.scale.setScalar(0.05 + p * 0.95);
      if (kind === 'shape') { item.scale.set(1.3 + p * 0.6 + bump * 0.2, 0.7 - p * 0.35, 1 + p * 0.5); }
      for (let i = drops.length - 1; i >= 0; i--) { const d3 = drops[i]; d3[1] += dt; d3[0].position.y += kind === 'wash' ? -dt * 1.2 : dt * 0.5; if (d3[1] > 0.6) { g.remove(d3[0]); drops.splice(i, 1); } }
      if (prog >= 1) { fin = true; window.WF_SOUND && WF_SOUND.fx('bell'); btn.textContent = '✅ Done!'; setTimeout(close, 450); } };
    const close = () => { const a = ctx.scene.userData.always || []; const i = a.indexOf(f); if (i >= 0) a.splice(i, 1); window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); pad.remove(); hud.classList.remove('hud-acting'); ctx.scene.remove(g); ctx.actG = null; ud.camOverride = camBefore || { pitch: 0.92, dist: 7.8 }; ctx.acting = false; if (ctx.live !== false) done(); };
    ctx.actClose = () => { fin = true; const a = ctx.scene.userData.always || []; const i = a.indexOf(f); if (i >= 0) a.splice(i, 1); window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); pad.remove(); hud.classList.remove('hud-acting'); ctx.scene.remove(g); ctx.acting = false; };
    (ud.always || (ud.always = [])).push(f); if (window.WF_AUTOACT) { prog = 1; } }
  const D0 = () => 7;
  /* the pan or pot on the hot station: the food really changes colour as it cooks, and burns if you leave it */
  function cookVisual(ctx, tk, on) { if (ctx.panG) { ctx.scene.remove(ctx.panG); ctx.panG = null; } if (!on) return; const k = ctx.k, g = k.grp(-5.6, 0.95, -D0() + 1.55, ctx.scene); const vb = tk.dish.cook.verb;
    if (/bake/.test(vb)) k.B(0.6, 0.03, 0.45, '#7a8a95', 0, 0, 0, g); else if (/grill|jerk/.test(vb)) k.B(0.7, 0.03, 0.5, '#2b2b2b', 0, 0, 0, g); else k.C(0.26, 0.22, /fry|griddle/.test(vb) ? 0.06 : 0.2, '#3a3a3a', 0, 0, 0, g, { seg: 18 });
    const food = k.S(0.16, needed(tk).map(n => ING[n][2]).find(c => c) || '#e8d8b8', 0, /bake|grill|jerk|fry|griddle/.test(vb) ? 0.07 : 0.17, 0, g, { s: [1.4, 0.45, 1.1], seg: 14 }); g.userData.food = food; g.userData.raw = food.material.color.clone(); ctx.panG = g; return g; }
  function cookTick(ctx, tk, el) { const g = ctx.panG; if (!g) return; const c = tk.dish.cook, f = el / c.secs, food = g.userData.food, T3 = ctx.T;
    const done = new T3.Color(tk.dish.col), burnt = new T3.Color('#1a1410'); if (f <= 1) food.material.color.copy(g.userData.raw).lerp(done, f); else food.material.color.copy(done).lerp(burnt, Math.min(1, (el - c.secs) / c.win));
    if (Math.random() < 0.08) { const st = ctx.k.S(0.04, el > c.secs + c.win * 0.6 ? '#555555' : '#ffffff', (Math.random() - 0.5) * 0.3, 0.3, (Math.random() - 0.5) * 0.3, g, { seg: 6 }); st.material.transparent = true; st.material.opacity = 0.5; let a = 0; const fl = dt => { a += dt; st.position.y += dt * 0.6; st.material.opacity = Math.max(0, 0.5 - a * 0.5); if (a > 1) { g.remove(st); const arr = ctx.scene.userData.always; arr.splice(arr.indexOf(fl), 1); } }; ctx.scene.userData.always.push(fl); } }
  const tempAt = (tk, el) => Math.round(Math.min(96, 6 + 72 * el / tk.dish.cook.secs));

  /* ================= WAITER ================= */
  function waiterJob(id) { const C = CUISINE[id];
    return { behind: [K.passFront[0] + 1.2, K.passFront[1] + 0.4, 0], noun: 'Table', rounds: b => ({ early: 2, middle: 3, older: 4 })[b], waitText: 'Watch the door for new guests…',
      intro: () => `You’re the waiter at ${C.name}. Greet guests at the door, seat them, take their order, send it to the kitchen, serve the food and bring the bill. Every table shows how long it has waited: look after whoever has waited longest.`,
      setup(ctx) { ctx.live = true; ctx.st = {}; ctx.tbl = TABLES.map((p, i) => ({ i, p, party: null, state: 'free', since: 0, lab: label(ctx, p[0], 2.5, p[1], 3.4) }));
        // hide the room's decorative diners: the waiter looks after real guests
        ctx.hiddenDiners = ctx.scene.children.filter(o => o.userData && o.userData.seated && !o.userData.keep); ctx.hiddenDiners.forEach(o => o.visible = false);
        const add = (key, icon, lab, at, top, use) => { const st = { icon, label: lab, at, top, use }; ctx.station(st); ctx.st[key] = st; };
        add('door', '👋', 'Greet guests', K.door, [0, 2.3, 6.4], c => waiterDoor(c, id));
        TABLES.forEach((p, i) => add('t' + i, String(i + 1), 'Table ' + (i + 1), tableStand(i), [p[0], 1.6, p[1]], c => waiterTable(c, id, i)));
        add('pass', '🛎', 'Kitchen pass', K.passFront, [K.passFront[0], 1.7, -1.6], c => waiterPass(c, id));
        add('till', '🧾', 'Till: print bill', K.till, [K.till[0], 1.7, -1.6], c => waiterTill(c, id));
        ctx.passLab = label(ctx, K.passFront[0], 2.6, -1.4, 3.2);
        // two tables already eating when you start
        [rint(0, 1), rint(2, 3)].forEach(ti => { seatParty(ctx, ti, rint(1, 2), true); const t = ctx.tbl[ti]; t.state = 'eating'; t.since = performance.now() - rint(1, 4) * 3000; t.bg = true; });
        tick(ctx, (dt, t) => { const now = performance.now(); const gap = now - (ctx.lastT || now); ctx.lastT = now; if (window.KITCHEN3D && KITCHEN3D.current) { ctx.tbl.forEach(tb => { tb.since += gap; }); if (ctx.kitchen) ctx.kitchen.ready += gap; return; } ctx.tbl.forEach(tb => { const mins = Math.floor((now - tb.since) / 6000 * (window.WF_TIMESCALE || 1));
            const txt = tb.state === 'free' ? '' : tb.state === 'dirty' ? '🧽 Needs clearing' : tb.state === 'seated' ? `📖 Reading the menu` : tb.state === 'order' ? `🙋 Ready to order · ⏱ ${mins} min` : tb.state === 'food' ? `🍽 Waiting for food · ⏱ ${mins} min` : tb.state === 'eating' ? `😋 Eating` : tb.state === 'bill' ? `🧾 Wants the bill · ⏱ ${mins} min` : tb.state === 'water' ? `💧 Wants water · ⏱ ${mins} min` : '';
            const hot = ['order', 'food', 'bill', 'water'].includes(tb.state) && mins >= 10; const st2 = ctx.st['t' + tb.i]; if (st2 && st2.node && ctx.scene.userData.setUseText) ctx.scene.userData.setUseText(st2.node, `${tb.i + 1} Table ${tb.i + 1}${txt ? ' · ' + txt : ''}`); tb.lab.set(txt, hot ? '#fde2d8' : ['order', 'bill', 'water', 'dirty'].includes(tb.state) ? '#fff7dc' : '#ffffff', hot ? '#8a2a1a' : '#20313a');
            if (tb.state === 'seated' && now - tb.since > 4000 / (window.WF_TIMESCALE || 1)) { tb.state = 'order'; tb.since = now; ctx.cheer(tb.party[0]); window.WF_SOUND && WF_SOUND.fx('pop'); refresh(ctx); }
            if (tb.state === 'eating' && now - tb.since > (tb.bg ? 9000 : 7000) / (window.WF_TIMESCALE || 1)) { tb.state = tb.bg && !tb.askedWater ? 'water' : 'bill'; tb.askedWater = 1; tb.since = now; ctx.cheer(tb.party[0]); refresh(ctx); } });
          const k2 = ctx.kitchen; if (k2) { const left = Math.ceil((k2.ready - now) / 1000 * (window.WF_TIMESCALE || 1)); if (ctx.st.pass.node && ctx.scene.userData.setUseText) ctx.scene.userData.setUseText(ctx.st.pass.node, left > 0 ? `🛎 Kitchen pass · cooking ⏱ ${left}s` : `🛎 Kitchen pass · ✅ ready!`); if (left > 0) ctx.passLab.set(`👩‍🍳 Cooking table ${k2.ti + 1} · ${left}s`, '#fff7dc'); else { if (!k2.rang) { k2.rang = 1; window.WF_SOUND && WF_SOUND.fx('bell'); ctx.say(`Order up for table ${k2.ti + 1}!`, 'Chef'); refresh(ctx); } ctx.passLab.set(`🛎 Table ${k2.ti + 1} ready!`, '#dcefe0', '#1f5a2e'); } } else ctx.passLab.set(''); }); },
      round(ctx) { const n = rint(1, ctx.band === 'early' ? 2 : 3); const party = []; ctx.party = { n, members: party, table: -1, wants: Array.from({ length: n }, () => nextDish(id + ':w', CUISINE[id].dishes).name).concat(ctx.band === 'early' ? [] : [pick(drinksFor(id))[0]]), arrived: performance.now() };
        for (let i = 0; i < n; i++) party.push(ctx.spawn(ctx.look(), [K.door[0] - 0.6 + i * 0.6, K.door[1] + 0.9], [K.door[0], K.door[1]], null, { adult: i === 0 || Math.random() < 0.6, child: i > 0 && Math.random() < 0.4 }));
        glow(ctx, 'door'); ctx.setOrder({ who: 'Guest', say: `Hello! A table for ${n}, please.`, bubble: `👋 Table for ${n}, please`, lines: waiterLines(ctx), keepCust: true }, party[0]); },
      cleanup(ctx) { untick(ctx); (ctx.hiddenDiners || []).forEach(o => o.visible = true); (ctx.tbl || []).forEach(t => t.lab.remove()); } }; }
  function seatParty(ctx, ti, n, bg) { const [tx, tz] = TABLES[ti], tb = ctx.tbl[ti]; tb.party = []; for (let j = 0; j < n; j++) { const a = j / 3 * Math.PI * 2, cx = tx + Math.cos(a) * 0.9, cz = tz + Math.sin(a) * 0.9; const w = ctx.wk.add(cx, cz, Math.random() < 0.7); ctx.sit(w, cx, -0.18, cz, Math.atan2(tx - cx, tz - cz)); w.col.x = 9999; tb.party.push(w); } tb.state = 'seated'; tb.since = performance.now(); tb.bg = !!bg; return tb; }
  /* a table people have just left: plates, glasses and crumbs until somebody clears it */
  function messUp(ctx, t, n) { const k = ctx.k; t.lastN = n; if (t.mess) ctx.scene.remove(t.mess); const [tx, tz] = t.p; const g = k.grp(tx, 0.81, tz, ctx.scene); t.mess = g;
    for (let i = 0; i < Math.max(1, n); i++) { const a = i / 3 * Math.PI * 2, x = Math.cos(a) * 0.36, z = Math.sin(a) * 0.36; k.C(0.12, 0.1, 0.014, '#ffffff', x, 0, z, g, { seg: 20 }); k.S(0.03, '#a8622a', x + 0.02, 0.02, z, g, { s: [1.4, 0.4, 1], seg: 6 }); k.C(0.03, 0.026, 0.1, k.M('#cfe6ee', { pat: 'none', rough: 0.05 }), x * 0.55 + 0.1, 0, z * 0.55, g, { seg: 12 }); }
    k.C(0.06, 0.06, 0.003, '#8a3a1a', -0.1, 0.001, 0.12, g, { seg: 12 }); }
  function clearTable(ctx, t) { if (ctx.hand.some(it => it.kind === 'tub')) return ctx.say('Take the tub of dirty dishes to the kitchen pass first.', null, true);
    const done = res => { ctx.acting = false; if (res.skipped) { /* no 3D: a quick clear */ } else if (res.away) return ctx.say('You left the table half cleared. Come back to finish it.', null, true);
      ctx.slips += res.slips || 0; if (t.mess) { ctx.scene.remove(t.mess); t.mess = null; } t.state = 'free'; ctx.give({ kind: 'tub', name: 'Tub of dirty dishes', a: {} }); ctx.say(`Table ${t.i + 1} is clean and ready. Take the tub to the kitchen pass.`, null, true); window.WF_SOUND && WF_SOUND.fx('right'); refresh(ctx); };
    if (!(window.KITCHEN3D && window.WF3D && WF3D.ok)) return done({ skipped: true });
    ctx.acting = true; KITCHEN3D.open({ mode: 'table', title: `Clear table ${t.i + 1}`, band: ctx.band, diners: Math.min(3, t.lastN || 2), steps: [{ text: 'Stack the plates and glasses in the tub', kind: 'tub' }, { text: 'Wipe the table with the cloth', kind: 'wipe' }, { text: 'Lay clean cutlery for the next guests', kind: 'lay' }] }, done); }
  function waiterLines(ctx) { const p = ctx.party; if (!p) return []; const s = p.step || 0;
    return [['Greet them and choose a free table', 1], ['Wait for them to wave, then take their order', 2], ['Send the order to the kitchen pass', 3], ['Collect the food when the bell rings', 4], ['Serve the right table', 5], ['Print the bill at the till', 6], ['Take the bill and payment', 7]].map(([text, n]) => ({ text, done: () => s >= n })); }
  function refresh(ctx) { if (ctx.order) { ctx.order.lines = waiterLines(ctx); ctx.draw(); } const p = ctx.party; if (!p) return; const s = p.step || 0; glow(ctx, s === 0 ? 'door' : s === 1 || s === 4 || s === 6 ? 't' + p.table : s === 2 || s === 3 ? 'pass' : s === 5 ? 'till' : ''); }
  function waiterDoor(ctx, id) { const p = ctx.party; if (!p || p.step) return ctx.say('Nobody waiting at the door.', null, true);
    ctx.choose(`Table for ${p.n}. Which table? Each table seats 3.`, ctx.tbl.map(t => ({ emoji: t.state === 'free' ? '🟢' : t.state === 'dirty' ? '🧽' : '🔴', label: `Table ${t.i + 1}${t.state === 'free' ? ' · free' : t.state === 'dirty' ? ' · needs clearing' : ' · taken'}`, value: t.i })), ti => { const t = ctx.tbl[ti]; if (t.state === 'dirty') { ctx.slips++; return ctx.say(`Table ${ti + 1} still has dirty plates on it. Clear and wipe it before you seat anyone there.`, null, true); } if (t.state !== 'free') { ctx.slips++; return ctx.say(`Table ${ti + 1} already has people at it. Pick a green one.`, null, true); }
      p.table = ti; p.step = 1; ctx.say(`Follow me, please. Here are your menus.`, null, true); const [tx, tz] = TABLES[ti]; t.state = 'walking'; t.party = p.members; let sat = 0;
      // each guest walks to just outside the table, then sits on their chair
      p.members.forEach((w, j) => { const a = j / 3 * Math.PI * 2, cx = tx + Math.cos(a) * 0.9, cz = tz + Math.sin(a) * 0.9; ctx.bubble(w, null); w.nav = ctx.nav; w.ghost = true;
        ctx.wk.go(w, tx + Math.cos(a) * 1.75, tz + Math.sin(a) * 1.75, () => { ctx.sit(w, cx, -0.18, cz, Math.atan2(tx - cx, tz - cz)); w.col.x = 9999; if (++sat === p.members.length) { t.state = 'seated'; t.since = performance.now(); } }); });
      refresh(ctx); }); }
  function waiterTable(ctx, id, ti) { const t = ctx.tbl[ti], p = ctx.party;
    if (t.state === 'dirty') return clearTable(ctx, t);
    if (t.bg && t.state === 'water') { if (!ctx.hand.some(it => it.name === 'Jug of water')) return ctx.say('They’d like some water. Get a jug from the pass.', null, true); ctx.clearHand(); t.state = 'bill'; t.since = performance.now(); ctx.cheer(t.party[0]); ctx.say('Thank you, that’s lovely!', 'Guest'); ctx.bonus = (ctx.bonus || 0) + 1; return; }
    if (t.bg && t.state === 'bill') { ctx.say('Thank you, we’ve paid at the counter. Goodbye!', 'Guest'); t.party.forEach(w => ctx.leave(w)); messUp(ctx, t, t.party.length); t.party = null; t.state = 'dirty'; refresh(ctx); return; }
    if (!p || p.table !== ti) return ctx.say(t.state === 'free' ? `Table ${ti + 1} is empty.` : t.state === 'eating' ? 'They’re happily eating.' : `Table ${ti + 1} is fine for now.`, null, true);
    if (p.step === 1) { if (t.state !== 'order') return ctx.say('They’re still reading the menu. Wait until they wave 🙋.', null, true);
      const wants = p.wants, menu = CUISINE[id].dishes.map(d => d.name).concat(drinksFor(id).map(d => d[0]));
      ctx.say(`We’d like ${wants.join(', ')}, please.`, 'Guest'); if (p.members[0]) ctx.bubble(p.members[0], '🗒 ' + wants.map(w2 => (CUISINE[id].dishes.find(d => d.name === w2) || { emoji: (drinksFor(id).find(d => d[0] === w2) || [])[1] || '🥤' }).emoji).join(' '));
      const listen = () => ctx.choose(`🗣 Guest: “We’d like ${wants.join(', ')}, please.”`, [{ emoji: '📝', label: 'Got it! Write it down', value: 'go' }, { emoji: '🔁', label: 'Sorry, could you say that again?', value: 'again' }], v => { if (v === 'again') { ctx.say(`Of course: ${wants.join(', ')}.`, 'Guest'); return listen(); } writeDown(); }, { note: 'Read it carefully, then write it down. You can ask them to say it again.' });
      const writeDown = () => ctx.choose(`Write down their order`, shuffle(menu).slice(0, 0).concat(menu).map(n2 => ({ emoji: (CUISINE[id].dishes.find(d => d.name === n2) || { emoji: (drinksFor(id).find(d => d[0] === n2) || [])[1] }).emoji, label: n2, value: n2 })), picked => {
        const ok = picked.length === wants.length && wants.every(w2 => picked.includes(w2)); if (!ok) { ctx.slips++; ctx.say(`Not quite. They asked for ${wants.join(', ')}.`, 'Guest'); return listen(); }
        p.step = 2; t.state = 'food'; t.since = performance.now(); ctx.give({ kind: 'slip', name: 'Order for table ' + (ti + 1), a: {} }); ctx.say('Lovely, I’ll send that to the kitchen.', null, true); refresh(ctx); }, { multi: true, doneLabel: 'That’s the order', note: '<b>They said: ' + wants.join(', ') + '</b>' });
      return listen(); }
    if (p.step === 4) { const food = ctx.hand.filter(it => it.kind === 'plate'); if (!food.length) return ctx.say('Collect their food from the pass first.', null, true); ctx.clearHand(); p.members.forEach(w => ctx.cheer(w)); t.state = 'eating'; t.since = performance.now(); p.step = 5; ctx.prop((g, k) => p.wants.forEach((w2, j) => { const a = j / 3 * Math.PI * 2; k.C(0.2, 0.2, 0.02, '#ffffff', TABLES[ti][0] + Math.cos(a) * 0.36, 0.81, TABLES[ti][1] + Math.sin(a) * 0.36, g, { seg: 18 }); k.S(0.11, (CUISINE[id].dishes.find(d => d.name === w2) || { col: '#e8c27a' }).col, TABLES[ti][0] + Math.cos(a) * 0.36, 0.86, TABLES[ti][1] + Math.sin(a) * 0.36, g, { s: [1.4, 0.5, 1.4] }); }));
      const waited = Math.floor((performance.now() - p.arrived) / 3000 * (window.WF_TIMESCALE || 1)); p.waited = waited; ctx.say(waited > 14 ? 'Finally! We were getting very hungry.' : 'This looks delicious, thank you!', 'Guest'); refresh(ctx);
      setTimeout(() => { if (W2(ctx) && p.step === 5) { t.state = 'bill'; t.since = performance.now(); ctx.cheer(p.members[0]); ctx.say('Could we have the bill, please?', 'Guest'); p.step = 5; refresh(ctx); } }, 7000 / (window.WF_TIMESCALE || 1)); return; }
    if (p.step === 6) { if (!ctx.hand.some(it => it.kind === 'slip' && it.bill)) return ctx.say('Print the bill at the till first.', null, true); const total = p.total; ctx.clearHand();
      const fin = () => { const good = (p.waited || 0) <= 14; p.step = 7; t.state = 'dirty'; messUp(ctx, t, p.members.length); refresh(ctx); ctx.order && (ctx.order.say = 'Thank you, goodbye!'); const ms = p.members.slice(); t.party = null; ms.forEach(w => { ctx.stand(w); ctx.leave(w); }); ctx.serve(true, good ? 'Thank you! Great service, we’ll be back.' : 'Thank you. It was tasty, but we waited a long time.', ms[0]); ctx.party = null; };
      if (ctx.band === 'early') { ctx.say(`That’s ${fmtMoney(total)}. Here you are!`, 'Guest'); return fin(); }
      const paid = ctx.band === 'middle' ? Math.ceil(total / 500) * 500 : Math.ceil(total / 1000) * 1000 + (Math.random() < 0.5 ? 1000 : 0); const change = paid - total;
      ctx.say(`Here’s ${fmtMoney(paid)}.`, 'Guest'); return ctx.choose(`The bill is ${fmtMoney(total)}. They paid ${fmtMoney(paid)}. How much change?`, shuffle([change, change + 100, Math.max(0, change - 50)].filter((v, i, a) => a.indexOf(v) === i)).map(v => ({ label: fmtMoney(v), value: v })), v => { if (v !== change) { ctx.slips++; ctx.say(`${fmtMoney(paid)} take away ${fmtMoney(total)} is ${fmtMoney(change)}.`, null, true); } fin(); }); }
    ctx.say(p.step === 2 ? 'Take the order to the kitchen pass.' : p.step === 3 ? 'The kitchen is cooking. Wait for the bell 🛎.' : p.step === 5 ? 'They’re eating. They’ll ask for the bill.' : 'Their food is coming.', null, true); }
  const W2 = ctx => window.WORK3D && WORK3D.active === ctx;
  const fmtMoney = n => window.SIM && SIM.fmt ? SIM.fmt(n) : String(n);
  function waiterPass(ctx, id) { const p = ctx.party;
    if (ctx.hand.some(it => it.kind === 'tub')) { ctx.hand.filter(it => it.kind === 'tub').forEach(it => ctx.drop(it)); window.WF_SOUND && WF_SOUND.fx('pop'); ctx.say('Thanks! The dirty dishes go through to the dishwasher.', 'Chef'); ctx.draw && ctx.draw(); return; }
    const bgWater = ctx.tbl.find(t => t.bg && t.state === 'water');
    if (p && p.step === 2) { if (!ctx.hand.some(it => it.kind === 'slip')) return ctx.say('Take their order first.', null, true); ctx.clearHand(); p.step = 3; ctx.kitchen = { ti: p.table, ready: performance.now() + rint(8, 12) * 1000 / (window.WF_TIMESCALE || 1) }; ctx.say('Order on the rail. While it cooks, check your other tables.', 'Chef'); refresh(ctx); return; }
    if (p && p.step === 3) { if (performance.now() < ctx.kitchen.ready) { if (bgWater && !ctx.hand.length) { ctx.give({ kind: 'cup', name: 'Jug of water', a: { size: 'L', drink: 'water' } }); return ctx.say(`Here’s a jug of water for table ${bgWater.i + 1}.`, 'Chef'); } return ctx.say('Not ready yet. Watch the timer over the pass.', null, true); }
      p.step = 4; ctx.kitchen = null; p.wants.forEach(w2 => { const d = CUISINE[id].dishes.find(x => x.name === w2); ctx.give({ kind: d ? 'plate' : 'cup', name: w2, a: d ? { food: d.col } : { size: 'M', drink: 'tea' } }); }); ctx.say(`Table ${p.table + 1}, please!`, 'Chef'); refresh(ctx); return; }
    if (bgWater && !ctx.hand.length) { ctx.give({ kind: 'cup', name: 'Jug of water', a: { size: 'L', drink: 'water' } }); return ctx.say(`Water for table ${bgWater.i + 1}.`, 'Chef'); }
    ctx.say('Nothing for you at the pass right now.', null, true); }
  function waiterTill(ctx, id) { const p = ctx.party; if (!p || p.step !== 5 || ctx.tbl[p.table].state !== 'bill') return ctx.say(p && p.step === 5 ? 'They haven’t asked for the bill yet.' : 'No bill to print yet.', null, true);
    const items = p.wants.map(w2 => [w2, PRICE(w2)]); const total = items.reduce((a, x) => a + x[1], 0);
    const done = () => { p.total = total; p.step = 6; ctx.give({ kind: 'slip', name: 'Bill for table ' + (p.table + 1), bill: true, a: { stamped: true } }); ctx.say(`Bill for table ${p.table + 1}: ${fmtMoney(total)}. Take it over.`, null, true); refresh(ctx); };
    if (ctx.band === 'older') return ctx.choose(`Add up the bill: ${items.map(([n2, pr]) => `${n2} ${fmtMoney(pr)}`).join(' + ')}`, shuffle([total, total + 100, total - 50]).map(v => ({ label: fmtMoney(v), value: v })), v => { if (v !== total) { ctx.slips++; ctx.say(`Check the adding: it comes to ${fmtMoney(total)}.`, null, true); } done(); });
    done(); }

  /* ---------- register jobs with the 3D work system ---------- */
  function register() { if (!window.WORK3D) return; IDS.forEach(id => { WORK3D.JOBS[id] = WORK3D.JOBS[id] || {}; WORK3D.JOBS[id].chef = chefJob(id); WORK3D.JOBS[id].waiter = waiterJob(id); }); }
  register();
  /* customer side: order at the counter */
  function open(id, what) { if (what === 'kitchen' || what === 'tables') { const role = what === 'kitchen' ? 'chef' : 'waiter'; if (window.WORK3D && WORK3D.can(id, role)) { closeModal && closeModal(); return WORK3D.start(id, role); } if (window.WORK3D) return WORK3D.goAndStart(id, role); }
    return false; }
  return { handsOn: (ctx, text, o, done) => benchSim(ctx, null, text, done, o || {}), ING, IDS, CUISINE, THEME, TABLES, K, MENU, open, is: id => IDS.includes(id), register, needNames: tk => needed(tk).map(n => ING[n][0]) };
})();
