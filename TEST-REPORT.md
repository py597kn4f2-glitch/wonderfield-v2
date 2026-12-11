# Wonderfield test report

- Build: artifact version 1796598686-44cd (v10)
- Date: 6 Dec 2026
- Browser: headless Chromium (Playwright) with SwiftShader WebGL; desktop 1280x800 and mobile 390x844 viewports
- Environment: local static server serving the same files that were published
- Tester: Claude (automated scripts). No person has run these tests.

## Automated tests

Each test opened the site, signed in as a grown-up, made or chose a child, and drove the page by clicks and keys. Every test below also checked the page logged no errors.

| ID | Steps | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| H1a | Desktop, child age 9, preview Monday 07:30, open My day | School-day morning routine shown | "Monday, school day" with morning steps | Pass | script output |
| H1b | Dress for school: top, bottom, shoes, coat, bag | All 5 steps finish; uniform on avatar; coat over jumper | Finished; uniform worn with coat layered | Pass | script output |
| H1c | Pack bag, then after-school change | Bag packed; items put away; day look back on | As expected | Pass | script output |
| H1d | Bedtime: pyjamas, bonnet, lights out | Pyjamas and bonnet worn; asleep saved | c.state.asleep true, headwear bonnet | Pass | script output |
| H1e | Preview Saturday; add a holiday on a weekday | Weekend label, no school; holiday has no school | As expected | Pass | script output |
| H1f | Wednesday set as PE | PE detected; PE kit prompt | As expected | Pass | script output |
| H1g | Count job roles in all 14 places | Roles listed in every place | 63 roles in 14 places | Pass | script output |
| H1h | Librarian shift | Pay added and logged | +920, ledger "Library: librarian shift" | Pass | script output |
| H1i | Designer: make a garment | Saved, owned, for sale | Item d-xxx in CLOTHES and wardrobe | Pass | script output |
| H1m | Same as H1a to H1d on mobile, age 5 | Same | Same | Pass | script output |
| H3 | Open coffee, apparel, salon, pizza, shop, interiors during opening hours at 4x speed | Customers enter, queue, get served, leave | 4 customers each, "served" states seen; street shoppers walking | Pass | script output |
| H5 | Studio: piano, strings, bass, drums, melody tracks; play; mute and solo; save; close; reopen | All tracks play together and come back intact | 5 tracks, mute/solo worked, reopened intact | Pass | script output |
| H6 | Car from home to town and back | Car leaves and returns to the driveway past the moved bus stop | carAt home, town, home | Pass | script output |
| H7a | Grown-up unticks Friday, adds holiday and event | Calendar labels follow | As expected | Pass | script output |
| H7b | Grown-up removes bus travel | Bus missing from child's journey planner | Missing | Pass | script output |
| H7c | Pocket money, spending off | Ledger row; spending paused | Ledger row shown; setting saved | Pass | script output |
| H7d | Spending paused, then try to buy in a shop | Purchase blocked | Check did not find the block | Blocked (not confirmed) | script output |
| H7e | Child age 12, default settings | No "go on my own" button | None | Pass | script output |
| H8 | Walk by keyboard into the coffee shop to the staff door, "Work here", barista shift | Shift completes; place changes | served 3, happiness 76 | Pass | script output |
| R1 | Earlier regression suite all.js, desktop age 10 | All earlier features still work | Pass | Pass | script output |
| R2 | Earlier regression suite life.js, mobile age 4 | Pass | Pass | Pass | script output |

## Manual tests

None. No person has tested this build yet.

## Not tested

- Reload persistence of the school outfit, and several children in one household this round.
- Each of the 63 roles one by one (only librarian, barista and designer were run).
- Hair careers (stylist, barber, braider, receptionist, manager).
- Every transport mode with the grown-up present.
- Bonnet and wraps on every hair style.
- Screen reader, touch gestures on a real phone, reduced motion.
- Furniture ordering and placing this round.
- How the home street looks from several camera angles (a person needs to look).

## v11 tests (7 Dec 2026, headless Chromium + SwiftShader)
- Every one of the 28 jobs starts, a customer walks in and gives an order (coffee barista played through 3 rounds to payslip).
- Walked with keys in garden, village, studio, world gate, neighbourhood, town, home: no errors.
- Walked from the town bus stop down Station Road to the platform with keys (stops at the platform edge).
- Train, plane, boat, submarine, rocket rides run and finish.
- Egypt, space, ocean, avatar editor screenshots checked. No page errors.

## Civics and Town Hall (build 1796734414-13c3, 8 Dec 2026)

Headless Chromium with SwiftShader, desktop 1360x900, child aged 10. Tester: Claude (scripts). No person has run these.

| ID | Steps | Expected | Actual | Result |
|---|---|---|---|---|
| CV1 | Open each Town Hall experience from SIM.open('civics-…'): hall, council, election, parliament, budget, court, action, news, world, rules, ideas | Each opens without errors | All 11 opened, screenshots taken, no page errors | Pass |
| CV2 | Council: pick crossing and park, put to vote, answer 4 questions. Election: debate, booth, vote for one party, count | Vote result shown; only knowledge score saved; vote not stored | Council saved {ok 4, n 4}; record has no party name | Pass |
| CV3 | Teleport to the town square path, view Town Hall front, use Go to "Town Hall", look inside | Building with columns, steps, door; interior with 9 labelled stations and the clerk | As expected (screenshots th-ext, th-in, th-back) | Pass |
| CV4 | Switch H.context.country to GB-SCT, US, NZ, XX and read CIVICS.country() | Institutions change per country | UK Parliament/PM/7 stages; Congress/President/6; Parliament/PM/6; generic/6 | Pass |
| CV5 | Parliament: put the bill stages in order, then questions | Order game then quiz | Order completed, quiz shown | Pass |
| CV6 | Regression walk (rg.js) after the change | No errors | No errors | Pass |
| CV7 | Walk with arrow keys from the square up the Town Hall path | Reaches the door | Reached z -26.9 of -40 in 9 s (headless rendering is slow); not walked all the way | Not completed |
| CV8 | School interior after the fix | No customers, rota or Work button | companion false, staffOnShift null, work button absent | Pass |
| CV9 | Compare England and New Zealand, answer generated questions | Table of both systems; questions differ by country | As expected | Pass |
| CV10 | Jury trial as a 16-year-old: choose Not guilty, answer questions | Reasoning feedback, questions | As expected; record holds knowledge score only | Pass |
| CV11 | Seminar room (16-year-old): Political philosophy reading and 4 questions | Reading and quiz; score saved | sem-philosophy 4 of 4 saved | Pass |
| CV12 | Go to Parliament interior; committee (one amendment) and gallery (division) | Chamber, committee room, gallery, map; votes shown | As expected (screenshot parl-in, civ2-division) | Pass |
| CV13 | Teen interface (age 16) pop-up text colour | Dark text on white | Was white on white before the fix; now rgb(32,49,58) | Pass |
| CV14 | Town Hall list for a 16-year-old | Includes ideas, compare, trial, party, seminar | council, election, parliament, budget, court, action, news, world, ideas, compare, trial, party, seminar | Pass |
| CV15 | Regression walk after v17.1 | No errors | No errors | Pass |

## Lessons and homework (8 Dec 2026, headless Chromium + SwiftShader)
- Generator: 12 lessons per subject and band; every lesson has 5 valid questions, no duplicate options, all objective IDs exist.
- Ages 6 and 12: sat at My seat, ran Maths and English 3 times each: a different topic every lesson and no repeated question.
- Age 8: full school day to Home time (homework toast, 2 items due next school day); bedroom Homework use → folder → did both → book bag; next morning classroom Homework tray → handed in; next day → marked with stars and comment. Teacher set a reading log and English questions; child submitted both from the Today page; teacher saw 1/1 handed in, marked with a comment; grown-up page shows all four with status. No page errors.

## v19 tests (8 Dec 2026, headless Chromium, desktop 1360x900 and iPhone 13)
- Pizza chef age 9: 5/5 dishes, paid. Caribbean chef age 7: completed. Burger waiter: rounds completed.
- Walking around pizza tables: no sticking.
- Nap 09:40 -> 10:48, got up on movement. Night sleep 20:30 -> next day 07:01.
- Ticket machine: Beach return, 1 adult 1 child, £2.70, paid with £10, change chosen, ticket printed and saved. Boarding used ticket; second boarding refused.
- Cars: two cars each stopped ~6 m before the player standing in the lane.
- Mobile regression (rg.js, age 7): all areas load and walk. No page errors in any run.

## v19.1 tests (8 Dec 2026)
- Phone (iPhone 13): Caribbean chef, 5 tickets with 5 different dishes, paid. Screenshot shows the 3D kitchen clear under a compact card.
- Desktop: noodle chef age 7, 4 of 4, no mix-ups. Phone: burger waiter, rounds served with the right orders and bills.
- Data check: every dish's ingredients exist, and every leave-out option is one of that dish's ingredients. No page errors.
