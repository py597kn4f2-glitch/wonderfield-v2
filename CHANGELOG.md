# Changelog

## v21 (10 Dec 2026): real oven, varied manager and supervisor days, real trains and flights, airport, library, playground friends
- Bakery and café now have a real oven (work3d buildOven): turn the dial to the recipe temperature, wait for it to preheat to READY, open the door, slide the tray onto the rack, set the timer, and watch the bakes turn golden through the glass. Leave them too long and they burn; take them out early and they go back in. The display counts down and dings.
- Shift supervisor: every rota is a new puzzle (life.js rota): a random day, different staff, shift patterns, who can't work and why, trainees who must work with their trainer, a keyholder to open up, and someone phoning in sick. Older children also work out hours and the wage bill.
- Manager: a different day each time (rain, a match, a supplier price rise, half term, a competitor, a party order, an inspector, roadworks, payday and more), a star product, and varied money questions. The sheet spacing ("Sold53") is fixed.
- Trains (js/travel.js): the ticket machine sells real journeys to London (1h 22m), Manchester, Liverpool, York, Edinburgh, Cardiff, Bristol, Brighton and Paris (4h 40m via London St Pancras and the Eurostar), with realistic fares, single or return, child half price. Family travel is paid with the grown-up's bank card. The next train goes where your ticket says. The ride shows when you left, the time now, the time to go and when you arrive, and the game clock moves on by the real journey time.
- Flights: book at the new flight booking desk at the airport. 14 real international destinations (Amsterdam, Barcelona, Rome, Cairo, Accra, Lagos, Dubai, New York, Toronto, Kingston, Mumbai, Cape Town, Tokyo, Sydney) with real flight times, time differences, December temperatures and fares, hold bags and passengers. Every route flies every 2 hours. Then check in with Ms Kaur (bag on the scales, 23 kg limit), pack your trays at security, find your gate on the live departures board, and board. Miss your flight and you're moved to the next one. The flight has take-off, cruising, drinks or a meal and landing, and you arrive at local time.
- Every city is a walkable 3D place with its landmark, streets in local colours, local weather and trees, people, a sign, a local food stall (local price, converted to pounds), a local person to greet in their language, and a local activity. "Travel home" takes the real journey time back.
- Airport feel: a live departures board, spoken announcements, travellers with suitcases who check in, go through security and board, a café, duty free, and planes taxiing and taking off.
- Library (js/library.js): a new choose-what-happens story every visit with questions about it, a new reading topic each visit at the reading corner, online-safety situations that don't repeat, new numbers at the borrowing desk, and a different pile of books on the trolley.
- Walking: tapping somewhere indoors, at a destination or outdoors now finds a way round shelves, counters, fences and play equipment instead of walking into them and stopping (this was why Tahirah got stuck at the bookshelf and why the gate was hard to reach).
- Playground: you really sit on the swing seat holding the chains, kick your legs and swing with it. New "Play with friends": play tag, hide and seek or follow the leader with Ayo, Lily and Hamza, who really run, hide and follow you.
- The grown-up speeds up to catch up instead of trailing behind. Read-aloud captions on phones sit at the top, clear of the joystick. Wallet balances refresh straight after paying.

## v20 (8 Dec 2026): real kitchen bench, dirty tables, trains with destinations, airport, farm, themed restaurants
- Close-up hands-on bench (js/kitchen3d.js, KITCHEN3D.open). You do each step with your own finger: drag food to the board and swipe to cut it, drag it into the bowl and stir round, hold it under the tap to wash it, rub spices on, drag toppings on, knead and shape dough, and stack the plate. The board turns red for raw meat. The cook mode has a pan with a live meat probe; you lift the food onto the plate when it is ready, or it burns. All four restaurant kitchens use it, and so do the café and bakery: the barista pours the espresso, milk and toppings into a real cup, and the baker mixes, kneads, shapes and trays up the bread, buns, muffins and cookies.
- Dirty tables: guests who leave now leave plates and glasses behind. Nobody can sit at a dirty table. The waiter clears it on the bench by stacking the plates in the tub, wiping every crumb with the cloth and laying clean cutlery, then takes the tub to the kitchen pass.
- More time: guests wait longer (a game minute is 6s), tables only go "hot" after 10 minutes, and all table timers pause while you are at the bench, except food that is already cooking. Cook windows are wider. Chef shifts are 2, 3 or 3 tickets and waiter shifts are 2, 3 or 4 tables, depending on age.
- Trains: tickets stay valid until you use them. Every child gets a one-time refund for unused train tickets (SIM refundTickets). Each train shows its destination on the engine and on the departures board, and the guard holds the doors while a passenger with a ticket is close by. Boarding the wrong train gets a word from the guard instead of taking your ticket.
- Airport: the airport is reached by a lift and walkway from platform 1. Inside are check-in (Ms Kaur), security, a departures board, the gate and planes on the apron.
- Farm: the village has a working farm with a red barn and silo, fields of wheat, a scarecrow, vegetable beds, hay bales, a tractor, cows and sheep in the paddock, pigs in a muddy pen, and a hen coop. The animals wander, and you can walk there from anywhere in the village (A* path).
- Restaurant interiors now match their food. The trattoria has Italian flag bunting, vines, pictures of Rome, Pisa and Naples, gingham cloths with candles and terracotta floors. The noodle bar has red lanterns, lattice screens, bamboo, ink paintings and black lacquer tables. The diner has a black-and-white floor, red booths, neon, a jukebox and chrome-edged tables. The island kitchen has palms, turquoise shutters, coloured bulbs, a steel pan and bright cloths. Each has its own condiments and background music.
- Fixed: the stove flames in the noodle, diner and Caribbean kitchens grew into big blue blobs.

## v19.6 (8 Dec 2026)
- Hands-on actions (RESTO.handsOn) now also run the coffee shop barista (hold to pull the espresso, steam and pour the milk, swirl or sprinkle toppings) and the bakery and café baker (tap to mix, knead and shape, hold to spoon into the tray). The camera turns to face the work. Where there is no room behind you, it looks down over the counter and the pad moves to the top of the screen.

## v19.5 (8 Dec 2026): hands-on cooking, train boarding, jerk recipe
- Train: boarding with a valid ticket now goes straight into the 3D train ride and then to the destination. The old quiz used to appear after the ticket had already been used up, and closing it left you with no ride and no money.
- Jerk chicken and rice and peas are now separate dishes. The coconut milk belongs to the rice and peas, and the jerk marinade is spring onion, scotch bonnet, thyme, pimento, garlic, ginger, lime and brown sugar.
- Hands-on chef (restaurant3d benchSim): each prep and finishing step is done by hand at the bench in 3D. You tap to chop, which moves the knife and splits the food into pieces; tap to stir, which turns the spoon as the bowl changes colour; hold to wash, with water drops; hold to cook, with steam; hold to add or season, which spreads a coating; and tap to shape. The camera zooms in on the bench. The food on the hot station changes from raw to cooked to burnt in real time (cookVisual/cookTick). A live meat thermometer replaces the old temperature quiz: checking meat too early gives the probe reading and a slip.

## v19.4 (8 Dec 2026)
- Fixed: the 3D sky, the alarm clock and the morning, afternoon and evening scenes used the real clock instead of the Wonderfield game clock. The check `window.child` was always false, because `child` is a global function rather than a window property. Playing in the evening showed night all the time; now it is light from the game's sunrise to sunset.

## v19.3 (8 Dec 2026): realistic prices
- Prices are now real UK 2026 high-street prices (in pence) and are the same at every age. For example, Margherita is £10.50, jerk chicken with rice and peas £13.50, a beef patty £3.50, juice £2.95, tap water free, and a child train fare £3.20. The youngest players see the same prices rounded to whole pounds. This uses SIM RP() and P(), which now take the realistic value.
- Shift pay is scaled to match (about £6 to £8 base, plus £2 to £2.50 for each customer served). Pocket money and starting money are £20 to £30. Little ones' old pence-sized purses are converted to pounds once.

## v19.2 (8 Dec 2026)
- Waiter on phones: the list of orders used to cover what the guest asked for. Now the guest's order comes first on its own card, in large text, with Got it and Say it again buttons. The write-down list shows "They said: …" at the top.

## v19.1 (8 Dec 2026): restaurant audit and phone job layout
- Recipe audit: callaloo now has garlic and thyme as core ingredients, the jerk marinade is blended from scratch (spring onion, scotch bonnet, thyme, pimento, garlic, lime), and rice and peas is cooked properly. New Caribbean dishes: curry goat, ackee and saltfish, brown stew chicken, escovitch fish, curry channa and aloo with roti, fried dumplings and festival. There are new dishes at the pizza parlour, noodle bar and diner too, 41 in all, and each restaurant has its own drinks.
- Leave-out requests come from each dish's own list, so customers never ask to leave out a core ingredient. Allergy versions are only offered when a safe swap exists.
- Variety: dishes, tables and requests are dealt like a shuffled deck, so an order doesn't come back until the others have been made.
- Kitchens: each restaurant's prep bench has its own food (the Caribbean bench no longer shows a pizza base). The chef carries a pot, bowl or plate showing the real ingredients.
- Phone: the job card is compact at the top (the next step plus the latest message, with ▾ More for the full checklist). The explore buttons step aside, the captions are hidden while working, and labels avoid the card. Fixed a stray class that covered the 3D view in grey. The counter top is now dark wood.
- The job checklist was ticking one step late; it now ticks each step as it is finished.

## v19 (8 Dec 2026): restaurants, simulated chef and waiter jobs, labels, cars, sleep, tickets
- Food Street (off the town square): noodle bar, burger diner and Caribbean kitchen join the pizza parlour. Each has its own menu, chef, decor, hours and jobs (chef, waiter, cashier, manager).
- js/restaurant3d.js: chef and waiter are hands-on 3D jobs. Chef: read the ticket, wash hands, pick ingredients from the fridge, prep in order, cook on a timer (burns if left), probe meat to 75°C, handle allergies (milk, gluten, nuts) and "no X" requests, plate and pass. Waiter: greet, seat, take orders, pass to kitchen, serve, water, bill at the till, change.
- Pizza parlour: tables spaced, customers sit on chairs (not on the walkway), softer NPC blocking so Tahirah no longer gets stuck; table wait times show as labels in minutes, red after 8.
- Walking: camera lines up with the streets, joystick snaps to straight lines.
- Labels: overlapping labels stack instead of hiding (up to 16 indoors), job stations first; school actions all show on desktop.
- Cars and buses are solid and stop for the child and grown-up in the road.
- Sleep: bedroom Bed. Daytime = 1 hour nap; evening = lights out to next morning.
- Station ticket machine: destination, single/return, adults and children, price, pay with coins/notes and change, printed ticket. Boarding the train needs today's unused ticket; the guard checks it.

## v10, 6 Dec 2026 (artifact version 1796598686-44cd)

- index.html: loads the new js/life.js after sim.js.
- js/life.js (new): calendar (school days, times, PE, swimming, holidays, events, "Try a day" preview), opening hours, My day routines (wake, dress for school, pack bag, leave, change after school, bedtime, lights out), grown-up settings for days, uniform, travel permissions, grown-up joining in, spending and pocket money, 63 job roles in 14 places with 12 job engines, business state per place, staff room.
- js/sim.js: money ledger on every wallet change; spending pause; pyjamas, bonnets, durags, satin scarf, school uniform, PE kit, school bag; 12 shop categories; new starter wardrobe; wardrobe rewritten with slots and saved looks; Home & Living furniture shop; staff doors in job places; journeys follow the grown-up's allowed modes and places.
- js/w3d.js: pyjama and uniform tops; hair wraps hide hair; garment colour overrides; time scale for testing.
- js/w3d-world.js: bus stop moved off the driveway; grown-up exposed to the scene; path finding; customers inside shops; street shoppers; Home & Living building; window mannequins; build mode undo, redo and reset, and doorways kept clear.
- js/music.js: rewritten as a multi-track studio with 18 instruments, melody, chords, bass, drums and percussion, mixer, play live, lessons, challenges; old songs upgraded.
- js/adult.js: "Days, travel and money" settings tab; objectives show where to practise and what comes next.
- js/child.js: going alone needs the grown-up's permission at any age; grown-up joining in follows settings.
- js/activities.js: studio description updated.
- css/sim.css: styles for the studio, mixer, routines, ledger, diary, delivery map, order cards and looks.
- IMPLEMENTATION-REGISTER.md, TEST-REPORT.md, CHANGELOG.md: new.

## v11 — 7 Dec 2026 (version 1796603999-e4fa)
- Hands-on jobs (js/work3d.js): 28 roles in 13 places are now played in the 3D shop with stations, customers walking in, orders, change maths by age band, payslip. Staff room cards say "Hands-on in the shop" or "At the desk".
- Interiors dressed per place (floors, props, windows, art); hanging lamp blobs removed; closer, lower shop camera.
- Trains and planes (js/transport3d.js): Station Road from the town bus stop, station with ticket machine and departures board, platform, animated train you board, airport with terminal, tower, runway and a plane that takes off and lands. Far trips ride in 3D (train, plane, boat, submarine, rocket).
- Avatars: sculpted head (jaw, chin, skull), proper ears, visible neck, hair shell that follows the hairline with strand grooves, real swept fringe, new bob, smaller head, smoother limbs.
- Destinations: Egypt (temple avenue, obelisks, sphinx, mud-brick village, market, Nile felucca, reeds, wheat, camels, far pyramids), Moon (rimmed craters, lander, flag, footprints, moon buggy, ringed planet, satellites), ocean (coral reef, sea grass, starfish, shipwreck, bubbles, light shafts).
- World: lower camera that shows the horizon; labels no longer pile on top of each other; weather, time and My day in one row; rounded cars with glass; round snowflakes; salon grammar.

## v12 — 7 Dec 2026 (version 1796628638-9544)
- Avatars closer to the explorer art: bigger eyes, thicker brows, bigger nose, open smile with teeth, bigger child head, jacket and tee that follow the body, curved backpack straps, lumpy curly/coily volume, ringlets, tube locs, bigger chunky trainers.
- Town: shop display windows with goods, smaller signposts, camera slides in front of buildings instead of hiding behind them, rounded bus, festival banner raised.
- Build mode: new "Walls, doors, windows" tab: add, move, turn (quarter turns) and remove walls, doorways (open door you can walk through) and window walls, inside or in the garden; they block walking like real walls.
- Fixes: changing clothes updates the child in the world straight away (pyjamas no longer stay on); wardrobe shows "Choose…" when the current item isn't a choice; backpack no longer forced on.

## v13 (7 Dec 2026, 07:56 London)
- Day and night follow the real clock. Sunrise and sunset move with the season. The sky goes through dawn, day, sunset, dusk and a starry night. At night, windows light up, street lamps glow and cast pools of light, and clouds darken. The HUD shows the time of day. Weather still layers on top.
- Each business has its own window display: bakery bread, cakes and croissants; coffee cups and beans; clothes on mannequins; salon styled heads and products; bank piggy bank and savings posters; post office parcels; furniture shop sofa and lamp; dentist tooth model; pizza; grocery crates of fruit and veg; library books; vet pet beds. Clinic, fire station, hall and school show noticeboards.
- Buildings: stone lintels over windows, bands between floors, cornices, drainpipes and gutters, house numbers.
- Brick homes: two neighbourhood houses and two village cottages are brick. Your own home's front can be chosen in Build > House front: cream, pink, red/yellow/grey brick, stone, white or blue wood.
- v12.1 (07:40): home kitchen and dining room (one fridge, cooker with hob and oven, worktops, sink), bike moved onto a stand, vitiligo option (face, hands, both, all over), house's inside walls movable.

## v14–v15 (7 Dec 2026, 08:00–08:24 London)
- Avatars closer to the explorer art: longer legs and arms (about 4 heads tall), big soft curl clouds for curly, coily, long-curly and tousled hair, hip-length explorer jackets, warmer skin, narrower jaw and fuller cheeks, relaxed idle poses (hands on hips, one hand on hip) after standing still. Seated avatars drop to meet chairs.
- Staff keep their own shifts: LIFE.rota/staffNow, each shop's character is manager, others work early or late; "Today's rota" board in every shop.
- Shops show OPEN or CLOSED on the door and go dark when shut; fewer people on the streets at night; street shoppers visit south-side shops (dentist, pizza) too.
- Home computer: 3D preview of each furniture item, and choose which room it is delivered to; Build places it there.
- Jobs: lowered worktop with knee space for wheelchair users.
- Check my thinking (Discover): misconception checks for 21 objectives in maths, science, geography, history and money (js/misconceptions.js); results recorded and shown on the grown-up objective page.
- Sky uses the "Try a day" preview clock when set. Reduced-motion walk-test passes.

## v16 (7 Dec 2026, 08:45 London, version 1796633125-5af5)

- js/w3d-world.js: Wonderfield Park behind the neighbourhood houses (centre 46, 33): path from the street, fenced rubber playground with gate and sign, swings, slide, climbing dome, roundabout, seesaw (a friend joins), sandpit (build a castle), benches, trees, lamps, children and a parent who go home at night. Riding supports height (riding.park). Bedside table and a twin-bell alarm clock in the bedroom with moving hands; "Alarm clock" use opens LIFE.alarmPanel. HUD clock and sky follow the game clock; relight every 6 s.
- js/life.js: Wonderfield's own game clock (Tee chose this). Every visit starts at the child's wake time; a day lasts 40 real minutes (grown-ups can pick 20 to 90); lights out moves to the next morning. c.gameClock = { t, mins }. LIFE.gameNow, setGameTime, nextMorning, skipTo, morningOf. "Try a day" still overrides it. Alarm: rings on school mornings in the world (snooze, "I'm up" starts the morning routine), optional weekends, "time to set off" reminder 20 minutes before school, school bell at start and home time.
- js/sound.js: alarm and bell sounds.
- js/sim.js, js/child.js: routine page and visitors use the game clock.
- v16.1 (version 1796633576-8cd2): grown-ups no longer come into school; they wave goodbye at the gate and are waiting outside afterwards.
- v16.2 (version 1796634434-ece7): your own named seat in class ("My seat" use) opens today's timetable: Register, Maths, English, Lunch, then two more subjects that change through the week (Science, History, Geography, Art, Music, Computing, Wellbeing; PE on PE days). Lessons run one after another, the game clock moves to each lesson's time, then home time. New question banks for History, Art, Music, Computing and Wellbeing at all three levels. SIM.timetable(); whiteboard lists today's subjects.

## v17 (8 Dec 2026, version 1796734414-13c3): civics, politics and government (handoff v2)

- js/civics.js (new, loaded after curriculum-data.js): Town Hall hub and 10 experiences (rules, council, election, parliament, budget, court, action, news, world, ideas); country institutions for 15 places plus fallback; 9 new CIV objectives added to the curriculum with prerequisites; knowledge-only evidence; grown-up settings card.
- js/w3d-world.js: 3D Town Hall (columns, pediment, clock tower, flag, steps) north of the town square with path and signpost; walk-in interior with 9 stations and the clerk; school interior has no customers, rota board or Work button (v16.3).
- js/sim.js: Town Hall interior entry and SIM.open('civics-…') dispatch. js/world.js: Town Hall spot and Ms Mensah. js/life.js: civics settings card. css/sim.css: civics styles. index.html: loads civics.js.
- v17.1 (version 1796735042-c99e): compare two countries; mock jury trial; start your own party; seminar room for 15 to 18; children's rights; Indus Waters Treaty and Montreal Protocol; walk-in Parliament (chamber, committee room, public gallery) through a door in the Town Hall; css/app2.css fix: teenagers' Studio interface no longer shows white text on white pop-ups.

## v18, 8 Dec 2026: lessons that don't repeat, and homework
- js/lessons.js (new): Maths and English lessons are made fresh. Each band has 9 to 12 topics (early: counting, bonds, coins, o'clock, phonics, rhyme…; middle: place value, times tables, fractions, time, past tense, homophones…; older: long multiplication, percentages, ratio, angles, passive voice, figurative language…). Each lesson moves to the next topic, teaches it in one line, and makes 5 new questions with random numbers and word banks. Questions the child has already had (last 600) are skipped.
- js/sim.js: the timetable's Maths and English slots use the topic generator; other subjects put questions not had recently first. Register now includes "Hand in your homework". Home time sets homework on that day's Maths and English topics.
- js/homework.js (new): homework folder (to do, late, in your book bag, handed in, marked with stars and a comment). Ms Rivera's homework is done at home (📁 Homework at the bedroom desk, the Today page, or My day), goes in the book bag, is handed in at the 📥 Homework tray on her desk, and comes back marked the next school day. A linked teacher can set Maths/English questions by topic and level, a writing task or a reading log with a due date, see each learner's work and send it back with stars and a comment. Grown-ups see a Homework card on each child's page.
- js/w3d-world.js: homework tray on the teacher's desk; Homework use by the bedroom computer.
