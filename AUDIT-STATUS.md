# Wonderfield: rebuild audit and lifestyle update status (6 Dec 2026)

This covers REBUILD-AUDIT-REGISTER.md and LIFESTYLE-TRAVEL-IMPLEMENTATION.md. "Built" means it works in the live site and was clicked through in a browser test on desktop and phone sizes, at ages 4, 7 and 10.

## Built
### Town, roads and travel
- **Road safety (WORLD-05, WORLD-06, CHAR-04):** zebra crossing with signals, stop lines, tactile paving and dropped kerbs. Cars and the bus stop at red, for people crossing and for the player in the road. Three townsfolk cross on the green person, one in a wheelchair.
- **Journeys (WORLD-04):** a real bus on a timetable loop with four stops, boarding, a ticket, next-stop announcements and getting off on the pavement. A bike rack with a helmet, pedalling animation and a five-flag bike route. The family car on the driveway: seatbelt check first, then it drives on the road, obeys the lights and drops you in the village, neighbourhood or town.
- **Plan a journey with a grown-up (lifestyle update):** My world → 🧭 Plan a journey. Pick where (town, neighbourhood, village, library, museum, clothes shop, hair salon, World Gate, ocean, Ancient Egypt) and how (walk, cycle, bus, car, or the Wonder Express train to far places). The first grown-up in the household, or a friendly default guardian if none is set up, always comes along and walks beside the child; they can't be sent away mid-journey and they hide inside the bus or car. "Let's do the activities together too" sets the collaborative flag. A gold beacon, a distance chip and a minimap dot lead the way; arriving at a shop or library walks you in. Every trip goes into trip history and the journal.
- **Wheelchair access (WORLD-07):** ramps at the library, clinic, corner shop, pizza parlour and fire station; dropped kerbs at the crossing; wheelchair users move at their own speed.
- **Geography (WORLD-02, WORLD-03):** "Where in the world am I?" zooms out from home to town, country, continent and planet, using the country the grown-up set. Modern places and long-ago places are labelled, with a timeline strip, and the museum's Egypt gallery leads to Ancient Egypt.
- **Events, seasons and weather (WORLD-08):** today's weather (sun, cloud, rain, snow, wind) with sound, seasons by hemisphere with snowmen or autumn leaves, and a seasonal town event stall with its own game.

### Places you can walk into (ECO-07 and lifestyle update)
- Corner shop, pizza parlour (customer and four jobs), library (returns shelf, borrowing desk), clinic (reception, doctor, handwashing), fire station (emergency call with the right number for the family's country, smoke alarm, kit), museum (dinosaur hall, timeline, then and now, Egypt, art).
- **The Outfitters clothes shop:** tops, bottoms, shoes and extras. Try anything on a 3D model of yourself, then buy with pretend money (coins, notes, working out change by age). Bought clothes go to the bedroom wardrobe.
- **Curl & Comb hair salon:** try every hairstyle and colour in the mirror for free and keep the ones you love; a hair-care quiz covering every hair type.

### Home (HOME-01 to HOME-09)
- Build mode for the house and garden: add, move, turn and remove furniture and garden pieces, saved per child.
- **Furniture you own:** build mode now shows how many of each item you have left to place. Starter furniture is free; more is ordered on the 🖥 computer in the bedroom with pretend money and placed with 🛠 Build.
- **Bedroom wardrobe:** wear anything you own, change top colour, pick from your salon hairstyles and save looks. The avatar maker only offers clothes the child owns (hair is never restricted, so every child can always look like themselves).
- Bathroom routines, kitchen and pantry, a family pet, relatives who visit on their day and relatives' own cottages in the village.

### Characters and avatars (CHAR-01 to CHAR-03)
- Avatar quality pass: face shapes, eye shapes, lashes, facial hair for adults, height, shirts, boots, backpacks, 16 hairstyles including coils, locs, cornrows, puffs, headscarf and bald; wheelchair and walking frame.
- Walking with knee and elbow bends, running, cycling, waving. Townsfolk follow morning, afternoon and evening routines and say what they're doing.

### Learning
- Activities match the child's age band, every finished activity saves to the journal, and spaced review brings skills back after 1, 3, 7, 14 and 30 days.

## Adapted from the ChatGPT packages
- Its lifestyle.js used a flat room-inventory screen; furniture is placed in the real 3D house instead.
- Its catalogue used placeholders; clothes and hair here are drawn on the 3D avatar.
- Its travel had no route; journeys here use the real roads, bus, car and crossing.

## Needs real hosting and people, not just code
- P0-03 and P0-04: production backend, separate logins, server-side permissions, backup and recovery. The site runs as a single private artifact with per-user storage.
- SAFE-01 and SAFE-04: consent records, retention controls and real school accounts need the backend above plus a privacy review.
- LEARN-01: curriculum mapping needs subject-expert review; the curriculum choice is shown as a guide.
- P0-06: automated CI tests need a code repository.
- Ready-made 3D asset packs need hosting that can serve model files; all art here is drawn in code.

## 6 Dec 2026, afternoon (version 1796566471-c74a)
- Clothes shop moved to the near end of town (on the pavement at x 78, signposted "CLOTHES SHOP, Walk in this way"); hair salon further along (x 102). Both are on the map and under "Go to... > Go inside"; walk to the door and press the action button.
- Parent/carer always walks with the child (labelled with their name); "Play together" button.
- Explorer look (layered jacket, cargo trousers, chunky trainers, backpack, compass/goggles/binoculars/lantern) is now every child's default; new explorer characters Kofi, Zara, Finn, Hana.
- Enchanted village built in 3D: big lantern tree with owl, waterfall, stone bridge, mushroom house, windmill, greenhouse dome with sunflowers, castle on the hill, lantern posts, cobbled paths, fox, rabbits, butterflies. Framed picture of the art removed.
- Still to build: house rooms with doors; wall/floor/door/window editing; laundry and cleaning; full daily routine; expressions, sit/reach/pick up, NPCs walking round obstacles; vet and builder jobs, community projects; school and park interiors; animation/video/3D in the studio; parent pathfinding. Real accounts, schools and cross-family friends need proper hosting.

## 6 Dec 2026, evening (Tee's three test lists)
- Help: "Show me how" is a 4-step ladder (think, cross one out, method, answer); Hints give a clue, steps, another wording or "ask someone". Read aloud reads questions, choices and feedback. Feedback stays on screen with a Next button.
- Pizza parlour: pepperoni and BBQ chicken, 6 drinks, 5 sides, order any mix, see and eat it. Waiter job is a real multi-step shift (waving table, notepad, kitchen, tray, care, bill). Levels rise with good shifts; payslip with base, per-job rate and tips.
- Grocery store (40+ items) and 10 recipes to cook at home; different shopkeepers in every shop; Rafi is shown as Connor.
- Travel by train, plane, boat, submarine or rocket; single ticket when going home; family car colour; car parks in town, village and neighbourhood (the car stays parked where you leave it and waits behind traffic).
- Bank, post office (letters with addresses and stamps, parcels with weights and forms), bakery, coffee shop, dentist, all walk-in. Wonderfield Primary School across from home: register, a different lesson each day at the child's level, quick-fire maths, book corner, lunch hall, PE, with classmates and Ms Rivera.
- House: swinging doors between rooms, clicked walks go room to room through doorways; dining chairs to sit and eat; laundry and cleaning; local time, "My day" routine.
- Jobs: vet surgery (village) and building site (neighbourhood) with pretend pay. Studio: flip-book animation desk.
- Safety: younger children (under 10) stay close to their grown-up outdoors; older children can choose "Go on my own". People start on the pavement; clicked walks cross at the zebra crossing and wait for the green person.
- Sound: traffic noise that grows as cars pass, horns, crossing beeps. Music studio: 8 drums, 8 instruments, melody, play live, 8/16/32 steps, name/edit/rename saved songs, challenges; sound recovers after leaving the screen.
- Outdoors matches the family's country (walls, roofs, trees incl. palms, gums, conifers, cypress; post box and bus colours; sunshine; "Welcome to <town>").
- Avatars: softer skin and fabric sheen, eyelids, fingers, nose bridge, hair shine, slimmer proportions; 17 new clothes (puffer, raincoat, cardigan, polo, tracksuit, kurta, dashiki, football kit, jeans, joggers, dungarees, wellies, sandals, smart shoes, sun hat, bucket hat, scarf).
- Painting: bucket fill, line, rectangle, circle, triangle, star, heart; "Make it harder" moves up a level, then into challenge rounds.
- Deep sea: anemone/clownfish, ocean zones and anglerfish learning spots; new fish, turtle, jellyfish and ray.
- Build mode has a "Walls and floors" tab: wall paint, wooden floor and a rug colour for each room, saved per child.
- Not yet built: adding or moving walls, doors and windows in build mode; park interiors; townspeople walking round obstacles.

## 6 Dec 2026, night (v10, version 1796598686-44cd, from the handoff pack)
- Calendar and routines, school dressing, pyjamas and hair protection, parent permissions not based on age, bus stop off the driveway, multi-track studio, 63 jobs in 14 places, customers in shops. See IMPLEMENTATION-REGISTER.md and TEST-REPORT.md.
- Still to build: adding or moving walls, doors and windows; furniture 3D preview and room delivery; staff schedules; customers at south-side shops; sculpted avatars; misconception checks; accessibility checks. Real accounts and schools need a backend.

## v11 (7 Dec 2026)
Done: hands-on jobs everywhere (not only pizza), 3D station/airport/train/plane and 3D rides, sculpted avatars, rich Egypt/Moon/ocean, HUD tidy, rounded cars.
Still not at the reference art level: avatars are procedural, not sculpted models like assets/characters/explorer-characters.jpg (that needs hosted 3D model files). Locs are stiff tubes. Still unbuilt from earlier: moving/adding walls/doors/windows, park interiors.

## v12 (7 Dec 2026)
Done: walls/doorways/windows in build mode, avatar face and outfit pass, town shopfronts, outfit refresh bug, backpack.
Still open: the house's own original walls can't be moved (only added pieces). Avatars are still procedural shapes, not sculpted models like the explorer art.

## 7 Dec morning (v13)
Done: real-time day/night sky, business-specific shop windows, building detail, brick homes and a choice of house front. Also the kitchen and dining room, the bike, vitiligo, and movable house walls.
Still open: avatars are built from procedural shapes, not sculpted models at the level of the reference art.

## 7 Dec (v15)
Done: staff schedules, open/closed shops, south-side customers, furniture 3D preview and room delivery, wheelchair worktops, misconception checks, reduced-motion check, avatar pass towards the explorer art.
Blocked here (need a real backend or hosting): separate logins, real schools and teacher accounts, server-side security and backups; sculpted model avatars at the reference art's level need hosted 3D model files.
Misconception content is a draft and still needs review by subject experts.

## 7 Dec (v16)
Done: park and playground you can play on; Wonderfield's own game clock (visits start in the morning, a day lasts about 40 minutes, sleeping moves to the next morning); bedroom alarm clock that rings for school with snooze, set-off reminder and school bells.
