/* Universe layer: environments, destinations, characters and the avatar renderer.
   Scenes are hand-built SVG. Each interactive object is a hotspot linked to objectives and, where one exists, an experience. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- avatar ---------- */
  const SKIN = ['#f9dcc4', '#f1c7a1', '#e0ac7e', '#c68b59', '#a8693f', '#8d5524', '#6b3f1f', '#4a2a14'];
  const HAIRC = ['#1f1a17', '#4a3020', '#7a4a26', '#b5762e', '#e0b25c', '#c0392b', '#9aa0a6', '#5b6bbf'];
  const EYES = ['#3b2a1e', '#5a3d23', '#2f6f9f', '#4c7a4c', '#6b6f73'];
  const TOPS = ['#4c8fb5', '#d9644a', '#e3b23c', '#6aa36f', '#9a6fb0', '#e0849a', '#20313a', '#f2efe6', '#4f7a3a', '#2f8a86', '#3557a8', '#6d4c9e'];
  const HAIRS = ['short', 'spiky', 'curly', 'coils', 'afro', 'braids', 'cornrows', 'locs', 'long', 'bob', 'ponytail', 'bun', 'puffs', 'headscarf', 'shaved', 'bald', 'long-curls', 'tousled'];
  const ACCS = ['none', 'glasses', 'hearing aid', 'headband', 'cap', 'cochlear implant'];
  const MOBILITY = ['none', 'wheelchair', 'walking frame'];
  function avatar(c, size = 96, id = '') {
    c = Object.assign({ skin: 2, hair: 'short', hairColour: 0, eyes: 0, top: 0, acc: 'none', mobility: 'none', bg: '#f3e3d6' }, c || {});
    c.hair = { spiky: 'short', afro: 'coils', cornrows: 'braids', locs: 'long', bob: 'long', ponytail: 'bun', bald: 'shaved', 'long-curls': 'curly', tousled: 'short' }[c.hair] || c.hair;
    const sk = SKIN[c.skin] || SKIN[2], hc = HAIRC[c.hairColour] || HAIRC[0], ey = EYES[c.eyes] || EYES[0], tp = TOPS[c.top] || TOPS[0];
    const back = {
      long: `<path d="M30 52 Q28 96 40 104 L80 104 Q92 96 90 52 Z" fill="${hc}"/>`,
      braids: `<rect x="31" y="56" width="9" height="42" rx="4" fill="${hc}"/><rect x="80" y="56" width="9" height="42" rx="4" fill="${hc}"/><circle cx="35.5" cy="100" r="4" fill="${c.top === 1 ? '#e3b23c' : '#d9644a'}"/><circle cx="84.5" cy="100" r="4" fill="${c.top === 1 ? '#e3b23c' : '#d9644a'}"/>`,
      headscarf: `<path d="M26 60 Q26 18 60 16 Q94 18 94 60 L98 104 L22 104 Z" fill="${tp === '#f2efe6' ? '#9a6fb0' : tp}" opacity=".9"/>`
    }[c.hair] || '';
    const front = {
      short: `<path d="M34 50 Q34 24 60 22 Q86 24 86 50 Q80 38 62 36 Q46 36 34 50Z" fill="${hc}"/>`,
      curly: `<g fill="${hc}">${[[38, 40], [46, 31], [57, 27], [68, 28], [78, 33], [84, 43], [34, 50], [86, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`,
      coils: `<path d="M28 56 Q22 18 60 14 Q98 18 92 56 Q88 40 60 38 Q32 40 28 56Z" fill="${hc}"/><g fill="${hc}">${[[30, 46], [90, 46], [40, 24], [80, 24], [60, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`,
      braids: `<path d="M34 52 Q34 24 60 22 Q86 24 86 52 Q76 36 60 36 Q44 36 34 52Z" fill="${hc}"/><path d="M60 22 V36" stroke="#00000033"/>`,
      long: `<path d="M33 56 Q32 22 60 21 Q88 22 87 56 Q82 36 66 34 Q50 40 33 56Z" fill="${hc}"/>`,
      bun: `<circle cx="60" cy="17" r="11" fill="${hc}"/><path d="M34 50 Q34 24 60 23 Q86 24 86 50 Q76 36 60 35 Q44 36 34 50Z" fill="${hc}"/>`,
      puffs: `<circle cx="34" cy="30" r="13" fill="${hc}"/><circle cx="86" cy="30" r="13" fill="${hc}"/><path d="M36 48 Q36 26 60 25 Q84 26 84 48 Q74 36 60 36 Q46 36 36 48Z" fill="${hc}"/>`,
      headscarf: `<path d="M33 56 Q33 22 60 21 Q87 22 87 56 Q84 40 60 38 Q36 40 33 56Z" fill="${tp === '#f2efe6' ? '#9a6fb0' : tp}"/>`,
      shaved: `<path d="M35 46 Q36 25 60 24 Q84 25 85 46 Q74 33 60 33 Q46 33 35 46Z" fill="${hc}" opacity=".55"/>`
    }[c.hair] || '';
    const acc = {
      glasses: `<g fill="none" stroke="#20313a" stroke-width="2"><circle cx="49" cy="58" r="7"/><circle cx="71" cy="58" r="7"/><path d="M56 58h8"/></g>`,
      'hearing aid': `<path d="M86 52 q7 4 3 12" stroke="#d9644a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      'cochlear implant': `<circle cx="88" cy="46" r="5" fill="#4c8fb5" stroke="#fff" stroke-width="1.5"/><path d="M86 52 q6 4 2 10" stroke="#4c8fb5" stroke-width="3" fill="none"/>`,
      headband: `<path d="M34 44 Q60 28 86 44" stroke="#e3b23c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
      cap: `<path d="M32 44 Q34 20 60 20 Q86 20 88 44Z" fill="#d9644a"/><path d="M60 42 h34 q4 0 0 5 h-34z" fill="#b84a3a"/>`
    }[c.acc] || '';
    const mob = c.mobility === 'wheelchair' ? `<g transform="translate(84 84)"><circle r="14" fill="#fff" stroke="#20313a" stroke-width="1.5"/><circle cx="1" cy="3" r="6" fill="none" stroke="#20313a" stroke-width="2"/><circle cx="-2" cy="-7" r="2" fill="#20313a"/><path d="M-2 -4 v6 h6 l2 5" stroke="#20313a" stroke-width="2" fill="none"/></g>`
      : c.mobility === 'walking frame' ? `<g transform="translate(84 84)"><circle r="14" fill="#fff" stroke="#20313a" stroke-width="1.5"/><path d="M-6 8 V-4 H6 V8 M-6 0 H6" stroke="#20313a" stroke-width="2" fill="none"/></g>` : '';
    return `<svg class="avatar-svg" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="avatar"><defs><clipPath id="ac${id}"><circle cx="60" cy="60" r="58"/></clipPath></defs><circle cx="60" cy="60" r="58" fill="${c.bg}"/><g clip-path="url(#ac${id})">${back}<path d="M24 120 Q26 92 60 90 Q94 92 96 120Z" fill="${tp}"/><rect x="53" y="78" width="14" height="14" rx="5" fill="${sk}"/><ellipse cx="34" cy="58" rx="5" ry="7" fill="${sk}"/><ellipse cx="86" cy="58" rx="5" ry="7" fill="${sk}"/><ellipse cx="60" cy="56" rx="26" ry="29" fill="${sk}"/><circle cx="49" cy="58" r="3.6" fill="#fff"/><circle cx="71" cy="58" r="3.6" fill="#fff"/><circle cx="49.5" cy="58.5" r="2.4" fill="${ey}"/><circle cx="71.5" cy="58.5" r="2.4" fill="${ey}"/><path d="M52 70 Q60 77 68 70" stroke="#7a3b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="43" cy="67" r="4" fill="#e88f7a" opacity=".35"/><circle cx="77" cy="67" r="4" fill="#e88f7a" opacity=".35"/>${front}${acc}</g>${mob}</svg>`;
  }

  /* ---------- characters ---------- */
  const CHARACTERS = {
    nova: { name: 'Nova', kind: 'A small owl', personality: 'Curious and gentle. Asks more questions than she answers.', interests: 'Stars, puzzles, words that sound funny', strengths: 'Noticing tiny details', story: 'Nova lives in the old oak in the garden and visits every place in the world at night.', friends: 'Best friends with Nana Ife. Rides in Ama’s basket.', svg: s => `<svg viewBox="0 0 120 120" width="${s}" height="${s}" role="img" aria-label="Nova the owl"><circle cx="60" cy="60" r="58" fill="#e9e5f2"/><ellipse cx="60" cy="74" rx="32" ry="36" fill="#8a6f55"/><ellipse cx="60" cy="84" rx="20" ry="22" fill="#e8d6bd"/><path d="M32 46 L38 26 L50 40Z M88 46 L82 26 L70 40Z" fill="#8a6f55"/><circle cx="47" cy="56" r="13" fill="#fff"/><circle cx="73" cy="56" r="13" fill="#fff"/><circle cx="48" cy="57" r="6" fill="#20313a"/><circle cx="72" cy="57" r="6" fill="#20313a"/><circle cx="50" cy="55" r="2" fill="#fff"/><circle cx="74" cy="55" r="2" fill="#fff"/><path d="M56 66 L60 74 L64 66Z" fill="#e3b23c"/></svg>` },
    ama: { name: 'Ama', kind: 'Inventor, aged 9', personality: 'Analytical and determined. Loves taking things apart.', interests: 'Robots, bridges, maps', strengths: 'Breaking big problems into small steps', story: 'Ama builds gadgets in her garage workshop and uses a wheelchair she customised herself.', friends: 'Connor’s neighbour. Learns Twi from her grandmother.', look: { skin: 6, hair: 'puffs', hairColour: 0, eyes: 0, top: 2, acc: 'glasses', mobility: 'wheelchair', topStyle: 'explorer', bottomStyle: 'cargo', bottom: 0, shoeStyle: 'chunky', shoes: 1, gear: 'watch', bg: '#e8efdf' } },
    rafi: { name: 'Connor', kind: 'Artist, aged 7', personality: 'Funny and dreamy. Turns everything into a story.', interests: 'Drawing, drums, dinosaurs', strengths: 'Seeing ideas nobody else sees', story: 'Connor lives above the bakery with his dads and paints murals on cardboard boxes.', friends: 'Ama’s neighbour. Mei’s little cousin.', look: { skin: 3, hair: 'curly', hairColour: 1, eyes: 1, top: 1, acc: 'none', topStyle: 'hoodie', bottomStyle: 'cargo', bottom: 11, shoeStyle: 'chunky', shoes: 3, backpack: true, packColour: '#4c8fb5', bg: '#f7eee7' } },
    ife: { name: 'Nana Ife', kind: 'Gardener and storyteller', personality: 'Practical, warm and patient.', interests: 'Plants, weather, old songs', strengths: 'Knowing how things grow and change', story: 'Nana Ife has tended the village allotments for forty years and remembers how the river once flooded.', friends: 'Nova’s oldest friend. Everyone’s grandma.', look: { skin: 5, hair: 'headscarf', hairColour: 6, eyes: 0, top: 3, acc: 'glasses', bg: '#f5f0e3' } },
    mei: { name: 'Mei', kind: 'Young entrepreneur, aged 15', personality: 'Adventurous and direct. Likes a challenge.', interests: 'Business ideas, film, climbing', strengths: 'Planning and persuading, fairly', story: 'Mei runs a bike-repair stall at the market and is learning to make short films.', friends: 'Connor’s cousin. Mentors Ama’s robot club.', look: { skin: 1, hair: 'long', hairColour: 0, eyes: 0, top: 6, acc: 'hearing aid', topStyle: 'jacket', bottomStyle: 'cargo', bottom: 8, shoeStyle: 'boots', shoes: 9, bg: '#dcebf1' } },
    priya: { adult: true, name: 'Mrs Shah', kind: 'Grocer', personality: 'Cheerful and quick with numbers.', interests: 'Fresh food, cooking, cricket', strengths: 'Knowing where everything comes from', story: 'Mrs Shah has run the grocery store for twenty years and knows every family’s favourite fruit.', friends: 'Swaps recipes with Luca.', look: { skin: 4, hair: 'bun', hairColour: 0, eyes: 0, top: 3, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'glasses', bg: '#eef3e2' } },
    hui: { adult: true, name: 'Hui', kind: 'Noodle bar chef and owner', personality: 'Calm, precise and always smiling.', interests: 'Hand-pulled noodles, badminton, gardening', strengths: 'Fast, careful knife work', story: 'Hui learned to cook noodles at her grandfather’s stall and opened the Lotus Noodle Bar.', friends: 'Swaps recipes with Luca.', look: { skin: 2, hair: 'bun', hairColour: 0, eyes: 2, top: 1, topStyle: 'shirt', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'none', bg: '#f1e6e6' } },
    dee: { adult: true, name: 'Dee', kind: 'Diner owner and grill cook', personality: 'Chatty, kind and loves a busy lunch rush.', interests: 'Burgers, roller skating, soul music', strengths: 'Keeping everyone calm when it’s busy', story: 'Dee turned an old garage into the Star Diner.', friends: 'Plays dominoes with Marcia on Sundays.', look: { skin: 4, hair: 'ponytail', hairColour: 2, eyes: 0, top: 3, topStyle: 'polo', bottomStyle: 'jeans', bottom: 1, shoeStyle: 'trainers', shoes: 2, acc: 'none', bg: '#e6eef6' } },
    marcia: { adult: true, name: 'Marcia', kind: 'Caribbean kitchen cook and owner', personality: 'Warm, funny and full of stories.', interests: 'Cooking, dominoes, steel pan music', strengths: 'Spice, patience and big welcomes', story: 'Marcia cooks her mother’s recipes from Jamaica and Trinidad at Island Spice Kitchen.', friends: 'Plays dominoes with Dee.', look: { skin: 6, hair: 'locs', hairColour: 0, eyes: 1, top: 5, topStyle: 't-shirt', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'none', bg: '#f4ead2' } },
    luca: { adult: true, name: 'Luca', kind: 'Pizza chef and owner', personality: 'Loud, funny and very patient with new staff.', interests: 'Dough, football, opera', strengths: 'Teaching people to cook', story: 'Luca opened the pizza parlour with his grandmother’s oven recipe.', friends: 'Buys his tomatoes from Mrs Shah.', look: { skin: 1, hair: 'short', hairColour: 1, eyes: 1, top: 7, topStyle: 't-shirt', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, facialHair: 'beard', acc: 'none', bg: '#f6e6d8' } },
    bea: { adult: true, name: 'Bea', kind: 'Clothes shop owner', personality: 'Kind, stylish and honest.', interests: 'Sewing, colours, music', strengths: 'Finding what suits each person', story: 'Bea sews some of the clothes in the shop herself and mends anything that tears.', friends: 'Shares the street with Jo’s salon.', look: { skin: 6, hair: 'puffs', hairColour: 0, eyes: 0, top: 5, topStyle: 'dress', bottomStyle: 'leggings', bottom: 8, shoeStyle: 'boots', shoes: 9, acc: 'none', bg: '#f4e6ea' } },
    jo: { adult: true, name: 'Jo', kind: 'Hair stylist', personality: 'Calm and creative.', interests: 'Braiding, locs, painting', strengths: 'Caring for every kind of hair', story: 'Jo trained for years to look after every hair type and loves trying new styles.', friends: 'Bea’s neighbour.', look: { skin: 5, hair: 'locs', hairColour: 0, eyes: 0, top: 11, topStyle: 't-shirt', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'none', bg: '#e9e4f4' } },
    noor: { adult: true, name: 'Dr Noor', kind: 'Family doctor', personality: 'Gentle and clear. Always explains what she is doing.', interests: 'Bodies, swimming, puzzles', strengths: 'Helping people feel safe', story: 'Dr Noor looks after families at the clinic and visits schools to talk about staying healthy.', friends: 'Works with Nurse Ama.', look: { skin: 3, hair: 'headscarf', hairColour: 7, eyes: 0, top: 7, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'none', bg: '#e3eef0' } },
    sam: { adult: true, name: 'Sam', kind: 'Firefighter', personality: 'Brave, calm and practical.', interests: 'Rescue drills, cooking for the crew', strengths: 'Staying calm in an emergency', story: 'Sam has been a firefighter for ten years and teaches fire safety to children.', friends: 'Everyone at the station.', look: { skin: 2, hair: 'shaved', hairColour: 0, eyes: 2, top: 1, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'boots', shoes: 9, acc: 'none', bg: '#f1ddd6' } },
    kaur: { adult: true, name: 'Ms Kaur', kind: 'Airport check-in agent', personality: 'Cheerful, organised and unflappable.', interests: 'Maps, languages, aeroplanes', strengths: 'Helping nervous travellers feel calm', story: 'Ms Kaur works at the check-in desks at Wonderfield Airport and knows every gate by heart.', friends: 'Swaps travel stories with Mr Hughes.', look: { skin: 3, hair: 'bun', hairColour: 0, eyes: 0, top: 4, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'shoes', shoes: 0, acc: 'none', bg: '#e9f1f4' } },
    mensah: { adult: true, name: 'Ms Mensah', kind: 'Town Hall clerk', personality: 'Calm, fair and a brilliant listener.', interests: 'Local history, chess, community gardens', strengths: 'Explaining how decisions get made, without telling anyone what to think', story: 'Ms Mensah runs the Town Hall: council meetings, elections, the little courtroom and the news desk.', friends: 'Plays chess with Mr Hughes.', look: { skin: 6, hair: 'locs', hairColour: 0, eyes: 0, top: 3, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'boots', shoes: 0, acc: 'none', bg: '#eef0f3' } },
    hughes: { adult: true, name: 'Mr Hughes', kind: 'Museum curator', personality: 'Curious and full of stories.', interests: 'Fossils, old maps, history', strengths: 'Explaining how we know about the past', story: 'Mr Hughes looks after the museum’s collection and once helped dig up a dinosaur.', friends: 'Lends old maps to Kofi.', look: { skin: 0, hair: 'short', hairColour: 6, eyes: 0, top: 6, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'glasses', facialHair: 'beard', bg: '#efe7d6' } },
    tunde: { adult: true, name: 'Mr Okafor', kind: 'Baker', personality: 'Jolly and up before the sun.', interests: 'Bread, jazz, fishing', strengths: 'Measuring exactly', story: 'Mr Okafor starts baking at 5 o’clock every morning so the town has fresh bread.', friends: 'Delivers bread to Luca and Zoe.', look: { skin: 6, hair: 'shaved', hairColour: 0, eyes: 0, top: 7, topStyle: 't-shirt', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, facialHair: 'beard', acc: 'none', bg: '#f6ead6' } },
    zoe: { adult: true, name: 'Zoe', kind: 'Barista', personality: 'Bubbly and remembers everyone’s order.', interests: 'Latte art, skateboarding', strengths: 'Making people feel welcome', story: 'Zoe runs the coffee shop and draws hearts in the milk foam.', friends: 'Buys banana bread from Mr Okafor.', look: { skin: 0, hair: 'ponytail', hairColour: 5, eyes: 2, top: 9, topStyle: 't-shirt', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'none', bg: '#efe3d6' } },
    adeyemi: { adult: true, name: 'Mr Adeyemi', kind: 'Bank manager', personality: 'Calm, careful and fair.', interests: 'Chess, gardening, numbers', strengths: 'Explaining money simply', story: 'Mr Adeyemi helps families save for things that matter.', friends: 'Plays chess with Mr Hughes.', look: { skin: 7, hair: 'short', hairColour: 6, eyes: 0, top: 10, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'glasses', bg: '#e4ebf2' } },
    gwen: { adult: true, name: 'Gwen', kind: 'Post office clerk', personality: 'Chatty and kind.', interests: 'Stamps from around the world, knitting', strengths: 'Knowing every address in town', story: 'Gwen has a stamp from almost every country and loves showing them.', friends: 'Knows everyone in Brookfield.', look: { skin: 1, hair: 'bob', hairColour: 6, eyes: 1, top: 1, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'glasses', bg: '#f4e2e2' } },
    rivera: { adult: true, name: 'Ms Rivera', kind: 'Class teacher', personality: 'Warm, patient and full of energy.', interests: 'Stories, science experiments, netball', strengths: 'Making every child feel they can do it', story: 'Ms Rivera teaches at Wonderfield Primary and changes the lesson every day so nobody gets bored.', friends: 'Borrows books from the library every week.', look: { skin: 3, hair: 'long-curls', hairColour: 1, eyes: 2, top: 4, topStyle: 'cardigan', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'school', shoes: 0, acc: 'glasses', bg: '#eef3e6' } },
    lee: { adult: true, name: 'Dr Lee', kind: 'Dentist', personality: 'Gentle and funny.', interests: 'Teeth facts, cycling, cooking', strengths: 'Helping nervous patients feel calm', story: 'Dr Lee always explains each step before doing it, so nothing is a surprise.', friends: 'Works near Dr Noor.', look: { skin: 2, hair: 'short', hairColour: 0, eyes: 1, top: 9, topStyle: 'jacket', bottomStyle: 'trousers', bottom: 0, shoeStyle: 'trainers', shoes: 0, acc: 'none', bg: '#e2f2f0' } },
    kofi: { name: 'Kofi', kind: 'Explorer and map-maker, aged 9', personality: 'Calm, kind and brave. The one who checks everyone is OK.', interests: 'Maps, compasses, trees and rivers', strengths: 'Finding the way, even without a phone', story: 'Kofi draws a map of every place he visits and keeps them in his backpack. His grandad gave him the brass compass.', friends: 'Leads the explorer club with Zara, Finn and Hana.', look: { skin: 6, hair: 'coils', hairColour: 0, eyes: 0, top: 8, topStyle: 'explorer', accent: '#e9cf9c', bottomStyle: 'cargo', bottom: 10, shoeStyle: 'chunky', shoes: 4, backpack: true, packColour: '#8a5a32', gear: 'compass', acc: 'none', mobility: 'none', bg: '#e8efdf' } },
    zara: { name: 'Zara', kind: 'Inventor and adventurer, aged 9', personality: 'Bold, bubbly and full of ideas.', interests: 'Gadgets, caves, glowing things', strengths: 'Fixing things with whatever is to hand', story: 'Zara built her own goggles and never goes anywhere without her little lantern, just in case.', friends: 'Kofi’s best friend since nursery.', look: { skin: 3, hair: 'long-curls', hairColour: 1, eyes: 1, top: 11, topStyle: 'explorer', accent: '#f0a3a8', bottomStyle: 'cargo', bottom: 12, shoeStyle: 'chunky', shoes: 6, backpack: true, packColour: '#7a5232', gear: 'goggles', headwear: 'headband', acc: 'none', mobility: 'none', bg: '#ece6f4' } },
    finn: { name: 'Finn', kind: 'Nature spotter, aged 8', personality: 'Cheerful, chatty and a bit clumsy.', interests: 'Birds, bugs, camping', strengths: 'Spotting animals before anyone else', story: 'Finn carries binoculars and a rolled-up mat everywhere so he can lie down and watch the sky.', friends: 'Hana’s neighbour. Makes Kofi laugh.', look: { skin: 0, hair: 'tousled', hairColour: 5, eyes: 3, freckles: true, top: 9, topStyle: 'explorer', accent: '#f2c94c', bottomStyle: 'cargo', bottom: 11, shoeStyle: 'chunky', shoes: 3, backpack: true, packColour: '#e3b23c', gear: 'binoculars', acc: 'none', mobility: 'none', bg: '#dcebf1' } },
    hana: { name: 'Hana', kind: 'Scientist and collector, aged 8', personality: 'Thoughtful, careful and quietly funny.', interests: 'Flowers, rocks, water samples', strengths: 'Asking the question nobody thought of', story: 'Hana collects water from every stream she finds and tests it with her kit. She wears a flower clip from her grandma’s garden.', friends: 'Finn’s neighbour. Zara’s lab partner.', look: { skin: 1, hair: 'bob', hairColour: 0, eyes: 0, top: 10, topStyle: 'explorer', accent: '#f2a65a', bottomStyle: 'cargo', bottom: 10, shoeStyle: 'chunky', shoes: 2, backpack: true, packColour: '#e07a3a', gear: 'watch', headwear: 'flower-clip', acc: 'none', mobility: 'none', bg: '#f5f0e3' } }
  };
  const charSvg = (k, s = 64) => CHARACTERS[k].svg ? CHARACTERS[k].svg(s) : avatar(CHARACTERS[k].look, s, 'c' + k);

  /* ---------- scene parts ---------- */
  const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="40" ry="16"/><ellipse cx="24" cy="-10" rx="26" ry="18"/><ellipse cx="-22" cy="-6" rx="20" ry="13"/></g>`;
  const tree = (x, y, s = 1, c = '#6a9a6f') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-10" width="14" height="60" rx="5" fill="#7a5a3c"/><circle cx="0" cy="-30" r="38" fill="${c}"/><circle cx="-26" cy="-12" r="24" fill="${c}"/><circle cx="26" cy="-14" r="26" fill="${c}"/><circle cx="-10" cy="-44" r="16" fill="#ffffff22"/></g>`;
  const house = (x, y, w, h, wall, roof, door = '#7a5a3c') => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="${h}" fill="${wall}"/><path d="M-10 0 L${w / 2} ${-h * 0.55} L${w + 10} 0Z" fill="${roof}"/><rect x="${w / 2 - 12}" y="${h - 40}" width="24" height="40" rx="3" fill="${door}"/><rect x="12" y="18" width="24" height="22" rx="3" fill="#cfe3f0"/><rect x="${w - 36}" y="18" width="24" height="22" rx="3" fill="#cfe3f0"/></g>`;
  const sky = (a, b) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1000" height="560" fill="url(#sky)"/>`;
  const person = (k, x, y, s = 0.6) => `<g transform="translate(${x} ${y}) scale(${s})">${charSvg(k, 120).replace('<svg ', '<svg x="-60" y="-60" ')}</g>`;
  const hot = (id, label, inner) => `<g class="hot" data-hot="${id}" tabindex="0" role="button" aria-label="${esc(label)}">${inner}</g>`;
  const spark = (x, y) => `<g class="spark" transform="translate(${x} ${y})"><circle r="11" fill="#fff" opacity=".9"/><path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#e3a13c"/></g>`;

  /* ---------- environments ---------- */
  const ENVS = [
    { id: 'home', name: 'Home', char: 'rafi', intro: 'Connor: “Every room has something hiding in it. Want to look?”', tint: '#f3e9de',
      spots: {
        wardrobe: ['Wardrobe', 'Your clothes and hairstyles. Mix and match, then save a look.', ['ART-OBJ-004'], 'sim:wardrobe'],
        computer: ['Home computer', 'Order furniture for your home, then place it with Build.', ['FIN-OBJ-001'], 'sim:computer'],
        bed: ['Your bedroom', 'Your own room. Decorate it with things you find on your adventures.', null, 'room'],
        books: ['Bookshelf', 'Stories can take you anywhere. Pick a story and choose what happens.', ['ENG-RD-001'], 'story-kite'],
        speaker: ['Music speaker', 'What made that sound? Listen closely.', ['ENG-PA-001'], 'sound-match'],
        blocks: ['Shape blocks', 'Some blocks roll and some stack. Their shapes are the reason.', ['MAT-NUM-011'], 'shape-match'],
        easel: ['Easel', 'Paint something only you could imagine.', ['ART-OBJ-004'], 'drawing-studio'],
        drum: ['Drum', 'Bang a beat, then change one thing and listen again.', ['ART-OBJ-002'], 'rhythm-maker'],
        tablet: ['Family tablet', 'Things online are not always what they seem. Practise what to do.', ['DIG-CYB-001'], 'safe-online'],
        fruit: ['Fruit bowl', 'Different foods help your body in different ways. Fruit gives you vitamins and fibre.', ['HLT-OBJ-003'], null],
        poster: ['Feelings poster', 'Everyone has big feelings sometimes. What helps you?', ['PSY-OBJ-004'], 'feelings'],
        cot: ['Cosy blanket', 'Song time for the littlest explorers, with a grown-up.', ['ENG-SL-001'], 'song-time'],
        clock: ['Clock', 'The short hand shows the hour and the long hand shows the minutes.', ['MAT-OBJ-008'], null],
        letters: ['Fridge letters', 'Every letter makes a sound. Which sound starts your name?', ['ENG-PH-001'], 'letter-sounds'],
        sink: ['Bathroom sink', 'Washing hands with soap for 20 seconds washes germs away.', ['HLT-OBJ-004', 'HLT-OBJ-008'], 'sim:sink'],
        toothbrush: ['Toothbrushes', 'Brush for two minutes, twice a day. Spit, don’t rinse!', ['HLT-OBJ-004'], 'sim:toothbrush'],
        bath: ['Bath', 'A grown-up checks the water first. Then: what floats and what sinks?', ['SCI-OBJ-002', 'SCI-OBJ-007'], 'sim:bath'],
        toilet: ['Toilet', 'Wipe, flush, lid down, wash your hands.', ['HLT-OBJ-004'], 'sim:toilet'],
        mirror: ['Mirror', 'How are you feeling today? Say something kind to yourself.', ['PSY-OBJ-004'], 'sim:mirror'],
        fridge: ['Fridge and cupboard', 'Your shopping from the grocery store lives here. Cook a meal from a recipe, or make a balanced plate.', ['HLT-OBJ-003'], 'sim:kitchen'],
        pet: ['Family pet', 'Pets need food, fresh water, play and grooming.', ['SCI-OBJ-004'], 'sim:pet'],
        hygiene: ['Bathroom routines', 'Explore songs and stories about brushing teeth, washing, dressing and using the toilet with a grown-up.', ['HLT-OBJ-004'], 'little-routines'],
        tracing: ['First tracing lines', 'Follow a dotted letter, shape or number with your finger. Explore at your own pace.', ['ENG-WR-001', 'MAT-NUM-011'], 'first-lines']
      },
      svg: () => `${sky('#f6efe6', '#efe3d3')}
        <rect x="60" y="40" width="880" height="500" rx="6" fill="#fbf7f1" stroke="#d9cbb8" stroke-width="6"/><path d="M40 52 L500 -60 L960 52Z" fill="#c76f55"/>
        <rect x="60" y="280" width="880" height="12" fill="#d9cbb8"/><rect x="500" y="40" width="10" height="500" fill="#d9cbb8"/>
        <rect x="66" y="232" width="428" height="48" fill="#e9dcc9"/><rect x="66" y="500" width="428" height="40" fill="#d8c4a8"/><rect x="510" y="232" width="424" height="48" fill="#e8e1d3"/><rect x="510" y="500" width="424" height="40" fill="#cdb79b"/>
        <text x="80" y="70" class="room-label">Bedroom</text><text x="524" y="70" class="room-label">Playroom</text><text x="80" y="318" class="room-label">Living room</text><text x="524" y="318" class="room-label">Kitchen</text>
        ${hot('bed', 'Your bedroom', `<rect x="90" y="170" width="180" height="62" rx="12" fill="#4c8fb5"/><rect x="90" y="150" width="54" height="40" rx="10" fill="#fff"/><rect x="84" y="130" width="12" height="102" rx="4" fill="#7a5a3c"/>${spark(180, 150)}`)}
        ${hot('cot', 'Cosy blanket', `<rect x="300" y="190" width="80" height="42" rx="18" fill="#e0849a"/><circle cx="320" cy="196" r="10" fill="#f3e3d6"/>${spark(360, 180)}`)}
        <rect x="400" y="90" width="70" height="70" rx="6" fill="#cfe3f0" stroke="#fff" stroke-width="6"/><circle cx="445" cy="112" r="10" fill="#f2c94c"/>
        ${hot('poster', 'Feelings poster', `<rect x="300" y="90" width="78" height="64" rx="4" fill="#fff" stroke="#e0d3c0" stroke-width="3"/><text x="339" y="120" text-anchor="middle" font-size="18">😊😢</text><text x="339" y="144" text-anchor="middle" font-size="18">😠😟</text>${spark(380, 90)}`)}
        ${hot('blocks', 'Shape blocks', `<rect x="560" y="200" width="34" height="32" fill="#d9644a"/><polygon points="620,232 640,196 660,232" fill="#e3b23c"/><circle cx="690" cy="216" r="17" fill="#4c8fb5"/><rect x="576" y="168" width="34" height="32" fill="#6aa36f"/>${spark(640, 170)}`)}
        ${hot('easel', 'Easel', `<path d="M770 232 L800 100 L830 232 M800 100 V232" stroke="#7a5a3c" stroke-width="6"/><rect x="760" y="110" width="80" height="70" fill="#fff" stroke="#d9cbb8" stroke-width="3"/><circle cx="785" cy="140" r="12" fill="#e0849a"/><path d="M800 165 q15 -25 30 0" stroke="#4c8fb5" stroke-width="5" fill="none"/>${spark(850, 110)}`)}
        ${hot('drum', 'Drum', `<ellipse cx="890" cy="196" rx="30" ry="10" fill="#f2efe6" stroke="#b84a3a" stroke-width="3"/><path d="M860 196 v30 a30 10 0 0 0 60 0 v-30" fill="#d9644a"/><path d="M866 176 l18 14 M914 176 l-18 14" stroke="#7a5a3c" stroke-width="4"/>${spark(905, 160)}`)}
        ${hot('speaker', 'Music speaker', `<rect x="712" y="120" width="34" height="56" rx="6" fill="#20313a"/><circle cx="729" cy="134" r="7" fill="#64757c"/><circle cx="729" cy="158" r="11" fill="#64757c"/>${spark(752, 116)}`)}
        ${hot('books', 'Bookshelf', `<rect x="90" y="340" width="120" height="160" fill="#a77b52"/>${[0, 1, 2].map(r => [0, 1, 2, 3, 4, 5].map(i => `<rect x="${98 + i * 18}" y="${350 + r * 50}" width="14" height="40" fill="${['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f', '#9a6fb0', '#e0849a'][(i + r) % 6]}"/>`).join('')).join('')}${spark(200, 340)}`)}
        <rect x="250" y="430" width="200" height="60" rx="16" fill="#6aa36f"/><rect x="240" y="410" width="40" height="80" rx="14" fill="#5d9363"/><rect x="420" y="410" width="40" height="80" rx="14" fill="#5d9363"/>
        ${person('rafi', 350, 400, 0.55)}
        ${hot('tablet', 'Family tablet', `<rect x="300" y="460" width="56" height="36" rx="4" fill="#20313a" transform="rotate(-8 328 478)"/><rect x="305" y="464" width="46" height="26" fill="#9fc4dd" transform="rotate(-8 328 478)"/>${spark(366, 452)}`)}
        <rect x="540" y="400" width="370" height="100" fill="#e9e5dc"/><rect x="540" y="396" width="370" height="10" fill="#bfae94"/><rect x="560" y="340" width="90" height="56" fill="#f2efe6" stroke="#cfc4b2" stroke-width="3"/>
        ${hot('fruit', 'Fruit bowl', `<ellipse cx="720" cy="390" rx="38" ry="10" fill="#d8c4a8"/><circle cx="702" cy="378" r="11" fill="#d9644a"/><circle cx="722" cy="372" r="11" fill="#e3b23c"/><circle cx="740" cy="380" r="10" fill="#6aa36f"/>${spark(760, 356)}`)}
        ${hot('clock', 'Clock', `<circle cx="850" cy="350" r="26" fill="#fff" stroke="#20313a" stroke-width="4"/><path d="M850 350 V334 M850 350 H862" stroke="#20313a" stroke-width="3"/>${spark(878, 330)}`)}
        ${hot('hygiene', 'Bathroom routines', `<rect x="790" y="430" width="100" height="62" rx="12" fill="#cfe3f0" stroke="#4c8fb5" stroke-width="4"/><path d="M800 450 H880 Q875 485 840 485 Q805 485 800 450Z" fill="#fff"/><text x="840" y="462" text-anchor="middle" font-size="22">🫧</text>${spark(900, 425)}`)}
        ${hot('tracing', 'First tracing lines', `<rect x="520" y="420" width="70" height="76" rx="8" fill="#fff" stroke="#d9cbb8" stroke-width="3"/><text x="555" y="475" text-anchor="middle" font-size="46" fill="#4c8fb5">A</text>${spark(600, 420)}`)}
        ${hot('letters', 'Fridge letters', `<rect x="600" y="410" width="0" height="0"/><rect x="820" y="408" width="70" height="88" rx="6" fill="#f2efe6" stroke="#cfc4b2" stroke-width="2"/><text x="828" y="440" font-size="20" font-weight="800" fill="#d9644a">a</text><text x="852" y="452" font-size="20" font-weight="800" fill="#4c8fb5">b</text><text x="836" y="478" font-size="20" font-weight="800" fill="#6aa36f">c</text>${spark(895, 404)}`)}` },
    { id: 'garden', name: 'Garden', char: 'ife', intro: 'Nana Ife: “Gardens change every day. Look closely.”', tint: '#e6efdc',
      spots: {
        flowers: ['Flower bed', 'Bees and ladybirds visit the flowers. How many can you count?', ['MAT-NUM-020'], 'count-garden'],
        hotel: ['Bug hotel', 'Small creatures hide in the gaps. Something might move when you look again.', ['SCI-ENQ-001'], 'nature-detective'],
        veg: ['Vegetable patch', 'Seeds need water, warmth and light to grow into plants.', ['SCI-OBJ-005'], null],
        gauge: ['Rain gauge', 'Weather is what happens today. Climate is the usual weather over many years.', ['GEO-OBJ-003'], null],
        compost: ['Compost bin', 'Peelings rot down into rich soil for the garden.', ['ENV-OBJ-006'], 'recycle-sort'],
        pond: ['Pond', 'Frogs start life as tadpoles that live in water.', ['SCI-BIO-001', 'SCI-OBJ-005'], null],
        oak: ['Old oak tree', 'An oak can be home to hundreds of kinds of insects, birds and fungi.', ['ENV-OBJ-001'], null]
      },
      svg: () => `${sky('#bfe1f2', '#e8f3f7')}<circle cx="860" cy="90" r="48" fill="#f2c94c"/>${cloud(200, 90)}${cloud(560, 70, 0.8)}
        <path d="M0 320 Q250 270 500 310 T1000 300 V560 H0Z" fill="#a9cf8e"/><path d="M0 380 Q300 340 620 380 T1000 370 V560 H0Z" fill="#8fbf74"/>
        <path d="M0 330 H1000" stroke="#c7a27a" stroke-width="0"/>${[60, 120, 180, 240].map(x => `<rect x="${x}" y="300" width="8" height="70" fill="#d9bf98"/>`).join('')}<rect x="40" y="320" width="230" height="8" fill="#d9bf98"/>
        ${hot('oak', 'Old oak tree', `${tree(820, 300, 1.6, '#5f8f63')}<g transform="translate(790 220)"><circle r="12" fill="#8a6f55"/><circle cx="-4" cy="-3" r="4" fill="#fff"/><circle cx="4" cy="-3" r="4" fill="#fff"/></g>${spark(870, 200)}`)}
        ${hot('flowers', 'Flower bed', `<rect x="300" y="420" width="260" height="40" rx="10" fill="#8a5a3c"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<g transform="translate(${320 + i * 36} 410)"><path d="M0 0 V24" stroke="#4d7a42" stroke-width="3"/><circle r="10" fill="${['#e0849a', '#f2c94c', '#9a6fb0', '#d9644a'][i % 4]}"/><circle r="4" fill="#fff6c7"/></g>`).join('')}<text x="470" y="398" font-size="20">🐝</text>${spark(560, 400)}`)}
        ${hot('hotel', 'Bug hotel', `<rect x="110" y="390" width="90" height="100" fill="#a77b52"/><path d="M100 392 L155 350 L210 392Z" fill="#7a5a3c"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<circle cx="${128 + c * 27}" cy="${410 + r * 28}" r="9" fill="#5a3d23"/>`).join('')).join('')}${spark(210, 380)}`)}
        ${hot('veg', 'Vegetable patch', `<rect x="600" y="440" width="200" height="60" rx="8" fill="#7a5233"/>${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${625 + i * 38} 444)"><path d="M0 0 l-8 -20 M0 0 l0 -24 M0 0 l8 -20" stroke="#4d7a42" stroke-width="4"/><circle cy="6" r="6" fill="#e07a3a"/></g>`).join('')}${spark(800, 430)}`)}
        ${hot('gauge', 'Rain gauge', `<rect x="290" y="300" width="14" height="80" fill="#cfd8dc"/><rect x="284" y="280" width="26" height="34" rx="4" fill="#e3f1f8" stroke="#8fb3c4" stroke-width="2"/><rect x="287" y="300" width="20" height="12" fill="#4c8fb5" opacity=".6"/>${spark(318, 276)}`)}
        ${hot('compost', 'Compost bin', `<rect x="40" y="430" width="56" height="64" rx="6" fill="#3f6b47"/><rect x="36" y="424" width="64" height="12" rx="4" fill="#335a3b"/><text x="56" y="470" font-size="18">♻</text>${spark(100, 420)}`)}
        ${hot('pond', 'Pond', `<ellipse cx="660" cy="380" rx="90" ry="26" fill="#6fb1d1"/><ellipse cx="640" cy="376" rx="18" ry="7" fill="#5a9a5f"/><text x="630" y="374" font-size="18">🐸</text>${spark(750, 360)}`)}
        ${person('ife', 230, 470, 0.55)}` },
    { id: 'neighbourhood', name: 'Neighbourhood', char: 'ama', intro: 'Ama: “I mapped every street. Want to ride the route?”', tint: '#e8e5f0',
      spots: {
        bike: ['Bike', 'Plan a route around the houses. Up, down, left and right.', ['MAT-GEO-001'], 'bike-route'],
        bins: ['Recycling bins', 'Sorting rubbish means more can be used again.', ['ENV-OBJ-006'], 'recycle-sort'],
        library: ['Library', 'Walk in. Libraries lend books for free.', ['ENG-RD-001'], 'inside:library'],
        school: ['Wonderfield Primary School', 'Walk in for today’s lesson, quick-fire maths, the book corner, lunch and PE.', ['MAT-OBJ-001', 'ENG-RD-001'], 'inside:school'],
        firestation: ['Fire station', 'Walk in to meet the firefighters and learn how to stay safe.', ['HLT-OBJ-009'], 'inside:fire'],
        busstop: ['Bus stop map', 'Maps use symbols and a key to show where things are.', ['GEO-OBJ-001'], null],
        postbox: ['Postbox', 'Letters travel from postbox to sorting office to door, often in a day or two.', ['GEO-OBJ-007'], null],
        crossing: ['Zebra crossing', 'Stop, look, listen, think. Wait for the little green person before you cross.', ['HLT-OBJ-009'], 'sim:road'],
        robot: ['Ama’s delivery robot', 'Robots follow instructions exactly, in order. Can you program one?', ['DIG-OBJ-003'], 'robot-code']
      },
      svg: () => `${sky('#cfe4f2', '#eef4f8')}${cloud(150, 80)}${cloud(700, 60, 0.9)}
        ${house(60, 200, 150, 130, '#e8d5c0', '#b85a46')}${house(250, 220, 130, 110, '#d7e3ea', '#5b7b8f')}${house(620, 210, 140, 120, '#f1e3c4', '#8f6d4a')}
        ${hot('library', 'Library', `<g transform="translate(790 170)"><rect width="180" height="160" fill="#efe9dc"/><path d="M-10 0 L90 -50 L190 0Z" fill="#7a6a58"/>${[0, 1, 2, 3].map(i => `<rect x="${18 + i * 42}" y="30" width="16" height="130" fill="#ddd4c3"/>`).join('')}<rect x="66" y="100" width="48" height="60" fill="#7a5a3c"/><text x="90" y="-14" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">LIBRARY</text></g>${spark(960, 160)}`)}
        <rect x="0" y="330" width="1000" height="90" fill="#9aa3a8"/><path d="M0 375 H1000" stroke="#fff" stroke-width="5" stroke-dasharray="40 30"/><rect x="0" y="420" width="1000" height="140" fill="#c9d6b8"/><rect x="0" y="320" width="1000" height="12" fill="#d8d4cc"/>
        ${tree(450, 300, 0.9)}${tree(560, 300, 0.7, '#7aa874')}
        ${hot('busstop', 'Bus stop map', `<rect x="410" y="250" width="8" height="80" fill="#5b6b72"/><rect x="380" y="226" width="70" height="44" rx="4" fill="#fff" stroke="#4c8fb5" stroke-width="3"/><path d="M390 258 L410 238 L428 252 L440 236" stroke="#d9644a" stroke-width="3" fill="none"/>${spark(456, 222)}`)}
        ${hot('postbox', 'Postbox', `<rect x="580" y="270" width="36" height="60" rx="16" fill="#c0392b"/><rect x="588" y="286" width="20" height="4" fill="#20313a"/>${spark(624, 262)}`)}
        ${hot('bike', 'Bike', `<g transform="translate(200 470)"><circle r="22" fill="none" stroke="#20313a" stroke-width="5"/><circle cx="80" r="22" fill="none" stroke="#20313a" stroke-width="5"/><path d="M0 0 L30 -34 H64 L80 0 M30 -34 L44 0 L64 -34" stroke="#d9644a" stroke-width="5" fill="none"/></g>${spark(300, 430)}`)}
        ${hot('bins', 'Recycling bins', `<rect x="700" y="450" width="40" height="56" rx="4" fill="#4c8fb5"/><rect x="746" y="450" width="40" height="56" rx="4" fill="#6aa36f"/><rect x="792" y="450" width="40" height="56" rx="4" fill="#5b6b72"/>${spark(840, 444)}`)}
        ${hot('robot', 'Ama’s delivery robot', `<g transform="translate(520 470)"><rect x="-26" y="-30" width="52" height="40" rx="8" fill="#e3b23c"/><circle cx="-10" cy="-12" r="5" fill="#20313a"/><circle cx="10" cy="-12" r="5" fill="#20313a"/><circle cx="-16" cy="14" r="8" fill="#20313a"/><circle cx="16" cy="14" r="8" fill="#20313a"/></g>${spark(552, 436)}`)}
        ${person('ama', 430, 480, 0.55)}` },
    { id: 'village', name: 'Village', char: 'ife', intro: 'Nana Ife: “The market is open. Do you know any words in another language?”', tint: '#f3e6d8',
      spots: {
        greattree: ['The great lantern tree', 'This oak is more than 300 years old. Its leaves use sunlight to make food for the whole tree, and an owl family lives in the branches.', ['SCI-OBJ-004', 'ENV-OBJ-001'], 'story-kite'],
        mushroom: ['Mushroom cottage', 'In stories, little folk live in mushroom houses. Real mushrooms are fungi: not plants and not animals! Write the start of a story about who lives here.', ['SCI-OBJ-004', 'ENG-OBJ-007'], 'first-lines'],
        windmill: ['Windmill', 'Wind turns the sails, and the sails turn heavy stones that grind wheat into flour for the bakery. Wind is a renewable energy: it never runs out.', ['ENV-OBJ-004', 'ENV-OBJ-008'], null],
        greenhouse: ['Glass greenhouse', 'Glass lets sunlight in and keeps the warmth inside, so plants can grow even when it is cold outside. Look closely at what grows here.', ['SCI-OBJ-010', 'ENV-OBJ-001'], 'nature-detective'],
        waterfall: ['Waterfall', 'Water always flows downhill. Over thousands of years this waterfall has worn the rock away, little by little, and made the pool below.', ['GEO-OBJ-002'], null],
        bridge: ['Stone bridge', 'An arch spreads the weight of everyone crossing out to the riverbanks. That is why this stone bridge has stood for 400 years. Walk across it!', ['SCI-OBJ-008'], null],
        market: ['Market stall', 'Practise words from your learning languages with the stallholder.', ['LAN-OBJ-003'], 'language-market'],
        barn: ['Farm', 'Farms grow food that travels to shops by lorry, train or boat.', ['ENV-OBJ-008'], null],
        hall: ['Community hall', 'Music night! Make a rhythm for the village band.', ['ART-OBJ-003'], 'rhythm-maker'],
        stone: ['Old milestone', 'This stone has stood here for more than 200 years. Timelines put events in order.', ['HIS-OBJ-001'], null],
        bakery: ['Bakery', 'Bread rises because yeast makes tiny bubbles of gas.', ['SCI-OBJ-007'], null],
        river: ['River', 'Rivers shape the land, carving valleys over thousands of years.', ['GEO-OBJ-002'], null]
      },
      svg: () => `${sky('#f8e8d2', '#fbf3e7')}<circle cx="140" cy="100" r="44" fill="#f5c45a"/>${cloud(500, 80)}
        <path d="M0 260 Q200 210 420 250 T1000 230 V560 H0Z" fill="#c4d6a0"/><path d="M0 330 Q350 300 700 330 T1000 320 V560 H0Z" fill="#aac47f"/>
        ${hot('barn', 'Farm', `<g transform="translate(70 190)"><rect width="150" height="110" fill="#b84a3a"/><path d="M-10 0 L75 -60 L160 0Z" fill="#8f3a2c"/><rect x="55" y="50" width="40" height="60" fill="#f2efe6"/><path d="M55 50 L95 110 M95 50 L55 110" stroke="#b84a3a" stroke-width="4"/></g><text x="240" y="290" font-size="26">🐄</text>${spark(230, 190)}`)}
        ${hot('hall', 'Community hall', `${house(330, 200, 170, 110, '#e9e0cf', '#5b6b72')}<text x="415" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">HALL</text>${spark(505, 190)}`)}
        ${hot('bakery', 'Bakery', `${house(540, 210, 140, 100, '#f3dcc2', '#a0522d')}<text x="610" y="248" text-anchor="middle" font-size="22">🥐</text>${spark(690, 200)}`)}
        ${hot('river', 'River', `<path d="M700 560 Q760 440 880 400 T1000 330 V560Z" fill="#7bb6d4"/><path d="M760 520 q20 -10 40 0" stroke="#fff" stroke-width="3" fill="none"/>${spark(900, 390)}`)}
        ${hot('market', 'Market stall', `<g transform="translate(300 380)"><rect width="200" height="70" fill="#a77b52"/><path d="M-10 0 H210 L190 -40 H10Z" fill="#e3b23c"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${10 + i * 40} -40 L${20 + i * 40} 0" stroke="#d9644a" stroke-width="14"/>`).join('')}<text x="20" y="40" font-size="26">🍎🥖🧀🍓</text></g>${spark(510, 370)}`)}
        ${hot('stone', 'Old milestone', `<path d="M600 470 v-50 q20 -20 40 0 v50z" fill="#a9a59c"/><text x="620" y="455" text-anchor="middle" font-size="12" fill="#5b5a55">1 MI</text>${spark(650, 420)}`)}
        ${person('ife', 160, 450, 0.55)}${person('rafi', 560, 470, 0.5)}` },
    { id: 'town', name: 'Town and City', char: 'mei', intro: 'Mei: “The city never sits still. Museums, shops, hospital, labs. Pick one.”', tint: '#e4e8ee',
      spots: {
        shop: ['Grocery store', 'Walk in, fill your basket, and pay at the till.', ['FIN-OBJ-001'], 'inside:shop'],
        pizza: ['Pizza parlour', 'Order a pizza, or work as a chef, cashier, waiter or manager.', ['BUS-OBJ-006'], 'inside:pizza'],
        apparel: ['Clothes shop', 'Walk in to try on and buy clothes for your wardrobe.', ['FIN-OBJ-001'], 'inside:apparel'],
        salon: ['Hair salon', 'Walk in to try a new hairstyle.', ['ART-OBJ-004'], 'inside:salon'],
        bakery: ['Bakery', 'Walk in to buy bread and cakes, or bake with Mr Okafor.', ['FIN-OBJ-001'], 'inside:bakery'],
        coffee: ['Coffee shop', 'Walk in for a drink and a snack, or be a barista.', ['FIN-OBJ-001'], 'inside:coffee'],
        bank: ['Bank', 'Walk in to save your money and learn how banks work.', ['FIN-OBJ-002'], 'inside:bank'],
        post: ['Post office', 'Walk in to send letters and parcels.', ['ENG-WR-001'], 'inside:post'],
        dentist: ['Dentist', 'Walk in for a check-up with Dr Lee.', ['HLT-OBJ-004'], 'inside:dentist'],
        museum: ['Museum', 'Walk in: dinosaurs, a timeline, then and now, and the way to Ancient Egypt.', ['HIS-OBJ-001'], 'inside:museum'],
        townhall: ['Town Hall', 'Walk in: council meetings, elections, how laws are made, a courtroom and the news desk.', ['CIV-OBJ-003', 'POL-OBJ-003'], 'inside:townhall'],
        hospital: ['Hospital and clinic', 'Walk in to see how doctors and nurses help.', ['HLT-OBJ-009'], 'inside:clinic'],
        billboard: ['Billboard', 'Adverts try to persuade you. Can you spot the trick?', ['PSY-SOC-001'], 'persuasion'],
        lab: ['Science centre', 'Program a robot through a maze.', ['DIG-OBJ-003'], 'robot-code'],
        bus: ['Bus stop', 'Buses stop here, on the pavement side. One bus can carry as many people as about 40 cars, which cuts traffic and pollution.', ['GEO-OBJ-007'], null]
      },
      svg: () => `${sky('#c9d9ea', '#eef2f6')}${cloud(820, 70)}
        ${[[20, 120, 90, '#b9c4cf'], [120, 80, 70, '#a7b4c2'], [200, 140, 80, '#c6cfd8'], [860, 100, 120, '#b0bcc8']].map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${380 - y}" fill="${c}"/>${Array.from({ length: Math.floor((380 - y) / 34) }, (_, r) => `<rect x="${x + 12}" y="${y + 12 + r * 34}" width="${w - 24}" height="14" fill="#e6edf3" opacity=".7"/>`).join('')}`).join('')}
        ${hot('museum', 'Museum', `<g transform="translate(300 170)"><rect width="230" height="160" fill="#efe9dc"/><path d="M-12 0 L115 -60 L242 0Z" fill="#d8cfbd"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${18 + i * 44}" y="20" width="18" height="140" fill="#ddd4c3"/>`).join('')}<text x="115" y="-12" text-anchor="middle" font-size="13" font-weight="700" fill="#6d6044">MUSEUM</text></g>${spark(540, 160)}`)}
        ${hot('hospital', 'Hospital', `<g transform="translate(560 150)"><rect width="150" height="180" fill="#f2f5f7"/><rect x="55" y="20" width="40" height="40" fill="#fff"/><path d="M75 26 V54 M61 40 H89" stroke="#d9644a" stroke-width="8"/>${[0, 1, 2].map(r => `<rect x="15" y="${80 + r * 30}" width="120" height="14" fill="#cfe3f0"/>`).join('')}</g>${spark(720, 146)}`)}
        ${hot('lab', 'Science centre', `<g transform="translate(730 220)"><rect width="120" height="110" fill="#dfe8e1"/><path d="M0 0 Q60 -60 120 0Z" fill="#8fb3a0"/><text x="60" y="70" text-anchor="middle" font-size="30">🔬</text></g>${spark(856, 210)}`)}
        ${hot('billboard', 'Billboard', `<rect x="40" y="200" width="150" height="80" fill="#fff6d8" stroke="#e3b23c" stroke-width="4"/><text x="115" y="236" text-anchor="middle" font-size="16" font-weight="800" fill="#b84a3a">BUY NOW!!</text><text x="115" y="260" text-anchor="middle" font-size="12" fill="#6d6044">Everyone has one</text><rect x="110" y="280" width="8" height="50" fill="#5b6b72"/>${spark(196, 196)}`)}
        <rect x="0" y="330" width="1000" height="100" fill="#8e979c"/><path d="M0 380 H1000" stroke="#fff" stroke-width="5" stroke-dasharray="40 30"/><rect x="0" y="430" width="1000" height="130" fill="#d9d6cf"/>
        ${hot('bus', 'City bus', `<g transform="translate(620 336)"><rect width="200" height="64" rx="12" fill="#d9644a"/>${[0, 1, 2, 3].map(i => `<rect x="${14 + i * 46}" y="10" width="36" height="22" rx="3" fill="#cfe3f0"/>`).join('')}<circle cx="40" cy="64" r="12" fill="#20313a"/><circle cx="160" cy="64" r="12" fill="#20313a"/></g>${spark(826, 334)}`)}
        ${hot('shop', 'Grocery store', `<g transform="translate(60 440)"><rect width="200" height="100" fill="#f3e6d0"/><path d="M0 0 H200 V24 H0Z" fill="#6aa36f"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${i * 40} 24 q20 16 40 0" fill="#6aa36f"/>`).join('')}<text x="100" y="80" text-anchor="middle" font-size="26">🍎🧃🍞</text></g>${spark(264, 436)}`)}
        ${person('mei', 420, 490, 0.55)}` },
    { id: 'world', name: 'Wider World', char: 'nova', intro: 'Nova: “Hoo! The world is enormous. Where shall we fly first?”', tint: '#dcebf1',
      spots: {
        ocean: ['The ocean', 'Dive down to the ocean floor.', ['ENV-OBJ-007'], 'dest:ocean'],
        rainforest: ['Amazon rainforest', 'Rainforests cover a small part of the land but are home to around half of the world’s land plants and animals.', ['ENV-OBJ-002'], null],
        desert: ['Sahara desert', 'The Sahara is the largest hot desert. Some of it is sand; much more is rock and gravel.', ['GEO-OBJ-002'], null],
        mountains: ['Himalaya mountains', 'The Himalaya are still rising, because two plates of the Earth’s crust are pushing together.', ['GEO-OBJ-002'], null],
        hello: ['Hello in many languages', 'Hello, Bonjour, Hola, Habari, Namaste, Ni hao, Marhaba. Which do you know?', ['LAN-OBJ-008'], 'language-market'],
        egypt: ['River Nile, Egypt', 'Fly back in time to Ancient Egypt.', ['HIS-OBJ-005'], 'dest:egypt']
      },
      svg: () => `<rect width="1000" height="560" fill="#7fb7d6"/><path d="M0 60 Q500 30 1000 60" stroke="#ffffff55" stroke-width="2" fill="none"/><path d="M0 500 Q500 530 1000 500" stroke="#ffffff55" stroke-width="2" fill="none"/>
        <path d="M120 110 Q200 70 300 100 L320 170 Q260 220 210 200 L160 250 Q110 200 120 110Z" fill="#a9cf8e"/><path d="M230 270 Q290 260 300 330 L270 450 Q240 470 230 420 Q210 350 230 270Z" fill="#8fbf74"/>
        <path d="M440 110 Q500 80 560 100 L540 150 Q480 160 440 140Z" fill="#a9cf8e"/><path d="M450 180 Q540 160 580 210 L560 330 Q520 400 490 330 Q440 260 450 180Z" fill="#e3c98a"/>
        <path d="M570 100 Q700 60 840 110 L860 190 Q780 250 700 220 Q620 200 580 160Z" fill="#a9cf8e"/><path d="M780 340 Q850 320 890 360 Q860 410 800 400Z" fill="#d9bf7a"/>
        ${hot('rainforest', 'Amazon rainforest', `<g transform="translate(262 318)">${[0, 1, 2].map(i => `<circle cx="${i * 16 - 16}" cy="0" r="14" fill="#3f7a46"/>`).join('')}</g>${spark(290, 296)}`)}
        ${hot('desert', 'Sahara desert', `<path d="M470 210 q20 -18 40 0 q20 -18 40 0" fill="#f2d79a" stroke="#d9b35c" stroke-width="2"/>${spark(560, 196)}`)}
        ${hot('mountains', 'Himalaya mountains', `<path d="M690 170 L720 120 L750 170Z M720 170 L760 110 L800 170Z" fill="#9aa3a8"/><path d="M752 122 L760 110 L768 122Z" fill="#fff"/>${spark(806, 112)}`)}
        ${hot('egypt', 'River Nile, Egypt', `<path d="M530 190 L540 230" stroke="#4c8fb5" stroke-width="4"/><path d="M518 236 L532 212 L546 236Z" fill="#e3b23c"/>${spark(556, 226)}`)}
        ${hot('ocean', 'The ocean', `<g transform="translate(380 420)"><path d="M-30 0 q15 -12 30 0 q15 12 30 0" stroke="#fff" stroke-width="4" fill="none"/><text x="-14" y="30" font-size="28">🐋</text></g>${spark(420, 404)}`)}
        ${hot('hello', 'Hello in many languages', `<g transform="translate(640 420)"><rect x="-80" y="-30" width="200" height="60" rx="30" fill="#fff"/><text x="20" y="6" text-anchor="middle" font-size="15" font-weight="700" fill="#20313a">Hello · Habari · Hola</text></g>${spark(760, 396)}`)}
        ${person('nova', 900, 470, 0.6)}` },
    { id: 'studio', name: 'Adolescent Environment', char: 'mei', teen: true, intro: 'Mei: “This floor is yours. Start a project, build a business, make something real.”', tint: '#263d48',
      spots: {
        enterprise: ['Enterprise lab', 'Run a juice business for a week with fictional money.', ['BUS-OBJ-003', 'FIN-OBJ-005'], 'enterprise-lab'],
        code: ['Code lab', 'Write precise instructions and debug them.', ['DIG-OBJ-004'], 'robot-code'],
        art: ['Creative studio', 'Draw, design and make.', ['ART-OBJ-004'], 'drawing-studio'],
        music: ['Music room', 'Compose and arrange a beat.', ['ART-OBJ-003'], 'rhythm-maker'],
        projects: ['Project wall', 'Plan your own project with goals, steps and evidence.', ['BUS-OBJ-008'], 'workspace'],
        research: ['Research desk', 'Check claims and adverts like a researcher.', ['PSY-OBJ-007'], 'persuasion']
      },
      svg: () => `<rect width="1000" height="560" fill="#22343d"/><rect x="0" y="420" width="1000" height="140" fill="#2f4651"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${40 + i * 196}" y="40" width="160" height="110" rx="6" fill="#3d5763"/><rect x="${48 + i * 196}" y="48" width="144" height="94" fill="#5f7f8c" opacity=".35"/>`).join('')}
        ${hot('enterprise', 'Enterprise lab', `<g transform="translate(60 230)"><rect width="190" height="160" rx="10" fill="#33505c"/><text x="95" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="#e3b23c">ENTERPRISE LAB</text><path d="M30 130 L70 100 L110 112 L160 60" stroke="#6aa36f" stroke-width="5" fill="none"/></g>${spark(256, 226)}`)}
        ${hot('code', 'Code lab', `<g transform="translate(280 230)"><rect width="190" height="160" rx="10" fill="#33505c"/><text x="95" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="#9fd1e8">CODE LAB</text><text x="24" y="80" font-size="14" fill="#cfe3f0" font-family="monospace">forward(3)</text><text x="24" y="104" font-size="14" fill="#cfe3f0" font-family="monospace">turn(right)</text></g>${spark(476, 226)}`)}
        ${hot('art', 'Creative studio', `<g transform="translate(500 230)"><rect width="190" height="160" rx="10" fill="#33505c"/><text x="95" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="#e0849a">STUDIO</text><circle cx="70" cy="100" r="26" fill="#e0849a"/><rect x="100" y="76" width="50" height="50" fill="#4c8fb5"/></g>${spark(696, 226)}`)}
        ${hot('music', 'Music room', `<g transform="translate(720 230)"><rect width="220" height="160" rx="10" fill="#33505c"/><text x="110" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="#c4b0e0">MUSIC ROOM</text>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${30 + i * 21}" y="${130 - (i * 37 % 60) - 20}" width="14" height="${(i * 37 % 60) + 20}" fill="#9a6fb0"/>`).join('')}</g>${spark(946, 226)}`)}
        ${hot('projects', 'Project wall', `<g transform="translate(60 438)"><rect width="420" height="100" rx="8" fill="#f2efe6"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${16 + i * 80}" y="16" width="64" height="64" fill="${['#f2c94c', '#9fd1e8', '#e0849a', '#b6e0a8', '#f2c94c'][i]}" transform="rotate(${i % 2 ? 3 : -3} ${48 + i * 80} 48)"/>`).join('')}</g>${spark(486, 432)}`)}
        ${hot('research', 'Research desk', `<g transform="translate(540 450)"><rect width="200" height="16" fill="#7a5a3c"/><rect x="40" y="-60" width="110" height="60" rx="4" fill="#20313a"/><rect x="46" y="-54" width="98" height="46" fill="#9fc4dd"/></g>${spark(750, 410)}`)}
        ${person('mei', 860, 480, 0.6)}` }
  ];

  const DESTS = [
    { id: 'body', name: 'Inside the human body', char: 'ama', intro: 'Ama: “Shrink-ray ready. We’re inside! Every part has a job.”', tint: '#f6e3e0',
      spots: {
        heart: ['Heart', 'Your heart is a muscle that pumps blood around your body all day and night.', ['HLT-OBJ-001'], 'body-explorer'],
        lungs: ['Lungs', 'Your lungs take in oxygen from the air and breathe out carbon dioxide.', ['HLT-OBJ-001'], 'body-explorer'],
        brain: ['Brain', 'Your brain sends messages along nerves to control your body.', ['HLT-OBJ-005'], 'body-explorer'],
        stomach: ['Stomach', 'Your stomach mixes food with juices that start breaking it down.', ['HLT-OBJ-002'], 'body-explorer'],
        bones: ['Skeleton', 'Adults have about 206 bones. They hold you up and protect your organs.', ['SCI-OBJ-006'], 'body-explorer']
      },
      svg: () => `<rect width="1000" height="560" fill="#fbeeea"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 137) % 1000}" cy="${(i * 89) % 560}" r="${10 + (i % 4) * 6}" fill="#f2c9c2" opacity=".6"/>`).join('')}
        <g transform="translate(500 290)"><ellipse cx="0" cy="-200" rx="56" ry="62" fill="#f1c7a1"/><rect x="-90" y="-136" width="180" height="250" rx="70" fill="#f1c7a1"/><rect x="-140" y="-120" width="50" height="190" rx="25" fill="#f1c7a1"/><rect x="90" y="-120" width="50" height="190" rx="25" fill="#f1c7a1"/><rect x="-80" y="100" width="60" height="160" rx="28" fill="#f1c7a1"/><rect x="20" y="100" width="60" height="160" rx="28" fill="#f1c7a1"/></g>
        ${hot('brain', 'Brain', `<path d="M462 72 q38 -30 76 0 q14 26 -6 40 h-64 q-20 -14 -6 -40z" fill="#e0849a"/><path d="M480 80 q10 10 0 22 M500 74 v36 M520 80 q-10 10 0 22" stroke="#b85a6e" stroke-width="3" fill="none"/>${spark(560, 70)}`)}
        ${hot('lungs', 'Lungs', `<path d="M470 190 q-30 10 -30 80 q20 14 40 0 v-80z" fill="#e88f7a"/><path d="M530 190 q30 10 30 80 q-20 14 -40 0 v-80z" fill="#e88f7a"/>${spark(580, 190)}`)}
        ${hot('heart', 'Heart', `<path d="M500 262 C478 246 480 226 494 224 C500 223 503 228 504 232 C506 226 512 222 518 226 C530 234 522 252 500 262Z" fill="#c0392b"/>${spark(530, 232)}`)}
        ${hot('stomach', 'Stomach', `<path d="M480 300 q40 -10 50 20 q4 30 -36 30 q-24 -4 -14 -50z" fill="#e3b23c"/>${spark(548, 304)}`)}
        ${hot('bones', 'Skeleton', `<g stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M410 300 V400"/><path d="M590 300 V400"/><path d="M470 430 V530"/><path d="M530 430 V530"/></g>${spark(612, 396)}`)}
        ${person('ama', 160, 460, 0.6)}` },
    { id: 'ocean', name: 'The ocean floor', char: 'nova', intro: 'Nova: “It’s dark and quiet down here. Look for things that glow, and things that don’t belong.”', tint: '#d7ecf3',
      spots: {
        coral: ['Coral reef', 'Corals are animals. Reefs shelter about a quarter of all ocean species.', ['ENV-OBJ-007'], 'ocean-sort'],
        whale: ['Blue whale', 'The blue whale is the largest animal known to have lived on Earth.', ['SCI-OBJ-004'], 'ocean-sort'],
        kelp: ['Kelp forest', 'Kelp is a seaweed that can grow tall underwater forests.', ['ENV-OBJ-001'], 'ocean-sort'],
        bag: ['Plastic bag', 'This does not belong here. Turtles can mistake bags for jellyfish.', ['ENV-OBJ-007'], 'ocean-sort'],
        anemone: ['Clownfish and anemone', 'Clownfish live safely among the stinging tentacles of a sea anemone. A slimy coat protects them, and in return they keep the anemone clean.', ['SCI-BIO-001'], null],
        zones: ['Ocean zones', 'The ocean has layers. Sunlight only reaches the top 200 metres. Below that it gets darker and colder, and the water presses harder and harder.', ['SCI-OBJ-010', 'GEO-OBJ-004'], null],
        angler: ['Anglerfish', 'In the midnight zone there is no sunlight at all. The anglerfish makes its own light on a rod above its head to lure food. Making light like this is called bioluminescence.', ['SCI-BIO-001'], null],
        vent: ['Deep-sea vent', 'Some creatures live near hot vents with no sunlight at all.', ['SCI-OBJ-010'], null]
      },
      svg: () => `<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fb5"/><stop offset="1" stop-color="#173d55"/></linearGradient></defs><rect width="1000" height="560" fill="url(#sea)"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 173) % 1000}" cy="${(i * 97) % 400}" r="${2 + i % 4}" fill="#fff" opacity=".35"/>`).join('')}<path d="M0 470 Q250 440 500 470 T1000 460 V560 H0Z" fill="#c9b48a"/>
        ${hot('whale', 'Blue whale', `<g transform="translate(560 140)"><ellipse rx="170" ry="44" fill="#5d86a6"/><path d="M160 0 L230 -40 L220 0 L230 40Z" fill="#5d86a6"/><circle cx="-120" cy="-10" r="6" fill="#20313a"/><path d="M-150 14 q60 16 140 10" stroke="#3f6684" stroke-width="3" fill="none"/></g>${spark(760, 100)}`)}
        ${hot('coral', 'Coral reef', `<g transform="translate(200 470)">${[[-60, '#e0849a'], [-20, '#e3a13c'], [20, '#d9644a'], [60, '#9a6fb0']].map(([x, c]) => `<path d="M${x} 0 v-60 m0 20 l-18 -24 m18 14 l16 -26" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>`).join('')}</g>${spark(280, 400)}`)}
        ${hot('kelp', 'Kelp forest', `<g stroke="#4d7a42" stroke-width="10" fill="none" stroke-linecap="round">${[0, 1, 2].map(i => `<path d="M${820 + i * 40} 470 q-20 -80 10 -160 q30 -80 0 -160"/>`).join('')}</g>${spark(930, 160)}`)}
        ${hot('bag', 'Plastic bag', `<path d="M430 330 q-10 -40 20 -44 q10 20 30 0 q30 4 20 44 q-30 14 -70 0z" fill="#e8eef2" opacity=".85"/>${spark(510, 300)}`)}
        ${hot('vent', 'Deep-sea vent', `<path d="M640 470 l20 -60 h30 l20 60z" fill="#4a3a32"/><path d="M675 405 q-10 -30 10 -60 q16 -30 0 -60" stroke="#9aa3a8" stroke-width="8" fill="none" opacity=".6"/>${spark(720, 380)}`)}
        ${person('nova', 120, 160, 0.55)}` },
    { id: 'egypt', name: 'Ancient Egypt', char: 'rafi', intro: 'Connor: “We’ve gone back about 4,500 years! Everything here is a clue.”', tint: '#f6ead0',
      spots: {
        pyramid: ['The pyramids at Giza', 'Built about 4,500 years ago as tombs for pharaohs, from millions of stone blocks.', ['HIS-OBJ-004'], 'egypt-timeline'],
        nile: ['River Nile', 'Every year the Nile flooded and left rich soil, so farmers could grow food in the desert.', ['GEO-OBJ-004'], null],
        scribe: ['Scribe', 'Scribes wrote using hieroglyphs: pictures that stood for sounds and ideas.', ['HIS-OBJ-007', 'ENG-WR-001'], 'egypt-timeline'],
        boat: ['Reed boat', 'Boats carried people and goods up and down the Nile, linking towns by trade.', ['GEO-OBJ-006'], null],
        artefact: ['Pot in the sand', 'Archaeologists study objects like this to work out how people lived.', ['HIS-OBJ-002'], 'egypt-timeline']
      },
      svg: () => `${sky('#f7d9a1', '#fbefd9')}<circle cx="820" cy="110" r="56" fill="#f5b942"/>
        ${hot('pyramid', 'The pyramids at Giza', `<path d="M260 380 L420 140 L580 380Z" fill="#d9b35c"/><path d="M420 140 L580 380 L500 380Z" fill="#c29a45"/><path d="M560 380 L650 240 L740 380Z" fill="#e3c27a"/>${spark(440, 130)}`)}
        <path d="M0 380 Q500 360 1000 380 V560 H0Z" fill="#e8cf96"/>
        ${hot('nile', 'River Nile', `<path d="M0 470 Q300 430 600 470 T1000 450 V520 Q700 500 400 520 T0 520Z" fill="#4c8fb5"/>${spark(620, 446)}`)}
        ${hot('boat', 'Reed boat', `<g transform="translate(760 450)"><path d="M-70 0 q70 30 140 0 q-70 10 -140 0z" fill="#b5893f"/><path d="M0 -6 V-70" stroke="#7a5a3c" stroke-width="4"/><path d="M2 -66 L46 -14 H2z" fill="#f2efe6"/></g>${spark(830, 380)}`)}
        ${hot('scribe', 'Scribe', `<g transform="translate(140 400)"><rect x="-40" y="-20" width="80" height="50" fill="#f2e6c4" stroke="#b5893f" stroke-width="2"/><text x="0" y="12" text-anchor="middle" font-size="22">𓂀𓃭</text></g>${spark(190, 380)}`)}
        ${hot('artefact', 'Pot in the sand', `<path d="M300 430 q-14 -26 10 -40 h20 q24 14 10 40z" fill="#b5653c"/><path d="M304 404 h34" stroke="#20313a" stroke-width="2"/>${spark(348, 386)}`)}
        ${person('rafi', 560, 470, 0.5)}` }
    ,{ id: 'space', name: 'Outer space', char: 'nova', intro: 'Nova: “Hoo! We’re standing on the Moon. Look up: that blue ball is home.”', tint: '#dfe3f4',
      spots: {
        rocket: ['Rocket', 'Rockets push hot gas down very fast, which pushes the rocket up. That push is called thrust.', ['SCI-OBJ-009', 'SCI-PHY-001'], null],
        planets: ['The planets', 'Eight planets travel around the Sun. Saturn has rings made of ice and rock.', ['SCI-OBJ-009'], null],
        astronaut: ['Astronaut', 'Astronauts need suits that give them air and keep them warm, because space has no air to breathe.', ['SCI-OBJ-009', 'HLT-OBJ-001'], null],
        moon: ['Moon crater', 'Craters are holes made when rocks from space crashed into the Moon a long time ago.', ['SCI-OBJ-009'], null],
        stars: ['Star map', 'Stars are giant balls of hot gas, like our Sun, but very far away. People have used them to find their way for thousands of years.', ['SCI-OBJ-009', 'GEO-OBJ-001'], null]
      },
      svg: () => `<rect width="1000" height="560" fill="#0b1530"/><circle cx="760" cy="120" r="70" fill="#5b9bd5"/><path d="M0 420 Q500 380 1000 420 V560 H0Z" fill="#9aa0a6"/>
        ${hot('rocket', 'Rocket', `<path d="M200 400 V250 L230 200 L260 250 V400Z" fill="#f2efe6"/><path d="M200 400 l-20 20 h120 l-20 -20" fill="#d9644a"/>${spark(230, 190)}`)}
        ${hot('planets', 'The planets', `<circle cx="520" cy="150" r="40" fill="#e3a05a"/><ellipse cx="520" cy="150" rx="70" ry="14" fill="none" stroke="#d9c08a" stroke-width="6"/>${spark(520, 100)}`)}
        ${hot('astronaut', 'Astronaut', `<circle cx="700" cy="360" r="30" fill="#bfe0ee"/><rect x="675" y="390" width="50" height="60" rx="14" fill="#f2efe6"/>${spark(700, 320)}`)}
        ${hot('moon', 'Moon crater', `<ellipse cx="420" cy="470" rx="90" ry="22" fill="#7a8088"/>${spark(420, 440)}`)}
        ${hot('stars', 'Star map', `<text x="860" y="300" font-size="40" fill="#e3b23c">★ ✦ ★</text>${spark(900, 260)}`)}` }
  ];

  window.WF_WORLD = { ENVS, DESTS, CHARACTERS, avatar, charSvg, SKIN, HAIRC, EYES, TOPS, HAIRS, ACCS, MOBILITY };
})();
