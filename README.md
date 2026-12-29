# RV Learn

Live at https://rvlearn.vibgen.com

The site has eight sections, picked from the side menu (a row of tabs on a narrow screen):

1. **Vayu Learn**: a rapid Y / N quiz for a young child learning capital letters and counting.
2. **World Countries**: name the highlighted country on a map by typing it.
3. **Map Click**: a timed game; tap the named country on a world map.
4. **Alpha Runner**: a running game for the 26 capital letters; say the letter before the runner reaches the wall.
5. **Addition**: a sum is shown; a child types the answer and presses Enter.
6. **CDIP Top 250**: read a definition and type the term, for the AHIMA CDIP exam.
7. **UPR2**: 400 flip cards on underpayment recovery, answered Know or Don't know, with spaced repetition.
8. **CDIPQB**: 400 flip cards for the AHIMA CDIP exam, with Smart Review and an Analytics page that gives a confidence score.

There is no build step and no backend. GitHub Pages serves the files from `main`: `index.html` (the page, its styles and Vayu Learn), `world.js` (World Countries), `countries-50m.json` (the map), `mapclick.js` and `mapclick.json` (Map Click), `games.js` (Alpha Runner), `addition.js` (Addition), `cdip.js` (CDIP Top 250), `upr2.js` with `upr2-cards.js` (UPR2), and `cdipqb.js` with `cdipqb-cards.js` (CDIPQB).

## Vayu Learn: how it plays

- Pick a category on the left (a row of chips on a phone): Letters 1 to 5 (A to E, F to J, K to O, P to T, U to Z), All letters, Numbers 0 to 6, or Numerals 0 to 9.
- One letter or number shows at a time. Press Y if he knows it, N if not (or tap the buttons). Backspace undoes the last answer.
- Numbers are asked as dice dots to count, not numerals; 0 is a blank die.
- Numerals shows the written digit itself, 0 to 9. Its history is kept apart from the dice numbers (keys `n0` to `n9`).
- A Y sends a rocket to that tile; when it lands the tile turns green with a burst of stars and the next one appears.
- An N shows a memory helper first (a picture such as "A is for Apple", or the numeral beside the dice), then the tile turns red and comes back two cards later until it is known.
- The round ends when every tile is green. Each category keeps its own round while the page is open.

## Vayu Learn: analytics

The Analytics button opens a heat map of every letter, the dice numbers 0 to 6 and the numerals 0 to 9. Each tile is coloured from red (rarely known) through yellow to green (well known) by the share of first answers that were Y over the last 12 rounds it appeared in, with the gradient shown as a scale and the counts printed on the tiles.

History is kept in the browser's local storage, so it stays on the device it was played on. "Clear history" on that page erases it.

## World Countries

- 197 countries: the 193 UN members, Vatican City, Palestine, Kosovo and Taiwan.
- Pick a category: All countries, one continent (Africa, Asia, Europe, North America, South America, Oceania), Weakest 50, or Landmarks. Each keeps its own round and progress.
- Weakest 50 (shown as "Weak") is made from your own history: up to 50 countries with at least one miss in their last six first answers, worst first. It is rebuilt each time a round starts, so newly missed countries come in and a country drops out once it has been right six rounds running. It is empty until something has been missed.
- Landmarks (shown as "Top 40") is 40 oceans, seas, rivers, mountain ranges, deserts, lakes, canals and straits. They are asked in a fixed order, most worth knowing first (Pacific Ocean, Atlantic Ocean, Indian Ocean, Mediterranean Sea, Nile River and so on), with a hint saying what kind of thing it is. Countries are asked in random order.
- One country is highlighted on a map zoomed to it. Every bordering country is coloured and labelled, other countries in view are labelled where there is room, and the bordering countries are also listed under the map. A country too small to see gets a ring around it.
- Type the name and press Enter. Capitals, accents and punctuation do not matter, and common other names are accepted (USA, UK, DRC, Burma, Czech Republic and so on). Spelling otherwise has to be right.
- A wrong answer (or "Show the answer") shows the name, and you have to type it before carrying on. That country comes back four cards later until it is answered correctly.
- The bar shows how many countries are done out of the category's total. The round ends when all are done. Progress is saved, so a round can be picked up later.
- Analytics shows a world map coloured from red to green by how well each country is known, the countries missed most often (with the last wrong answer typed), and results by continent. Only the first answer to a country in a round is counted.

History and progress are kept in the browser's local storage (`wc-stats`, `wc-run`), so they stay on the device.

The landmarks are drawn by hand in `world.js` (the `LAND` list) from rough coordinates: a river or mountain range is a line through a few points, a sea is an ellipse that only shows where there is water, a desert is an ellipse over the land. They show where the thing is, not its exact outline. To change the list or its order, edit `LAND`.

The map comes from [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth 1:50m, public domain). Borders between countries are worked out from the shapes that share an edge in that file. Tuvalu is not in the file and is shown as a point; the Antarctic mainland is not in the file either and is drawn from a rough outline. Northern Cyprus and Somaliland are drawn as part of Cyprus and Somalia.

## Map Click

A speed game in `mapclick.js`: find every country on a world map against a stopwatch that counts up.

- The game names a country. The first tap zooms the map in around the tap; the second tap picks the country. "Zoom out" goes back without a penalty, and tapping the sea while zoomed in zooms closer (useful in the Caribbean and the Pacific).
- Right: the country turns green and the next one is asked. Wrong: the game names the country that was tapped and flashes the right one, which has to be tapped to carry on; it then turns amber and counts as a miss.
- Very small countries have a round tap target.
- Play all 197 countries (the same list as World Countries) or one continent: Africa 54, Americas 35, Asia 49, Europe 45, Oceania 14.
- The end card shows the time, the misses and the share found first try. The best time for each set is kept in the browser's local storage (`mc-best-World`, `mc-best-Africa` and so on). A round in progress is kept while the page is open, with the clock stopped while another section is showing.

`mapclick.json` holds the shapes already projected (Natural Earth projection, 1000 units wide, centred on 11°E so that no Pacific country is split), simplified from world-atlas 1:50m. Each country line has its name, continent, outline, an anchor point and a flag for a round tap target; lines marked `t` are territories that are drawn but not asked.

## Alpha Runner

A full-size game for the 26 capital letters, in `games.js`. A grown-up plays along: the child says the letter and the grown-up presses Space (or Y, or the Got it button) if he knew it, N if not. The game is silent. It counts the days in a row it was played.

**Alpha Runner.** A boy runs toward a brick wall with a letter on it. He has 8 seconds to say it, or 6, 4, 3 or 2: pick with the buttons under the game.

- Got it: the runner sprints and smashes through the wall, and the next wall comes a second later.
- Not yet, or nobody presses in time: he hits the wall, the letter is shown with its picture ("B is for Bear", the same pictures as Vayu Learn), and the run starts again from zero.
- The letter that ended a run comes back second in the next run, and letters he has hit before come earlier in the order.
- Smashing all 26 in one run wins the trophy and starts the villain fight. An animal (a different one from last time) flies in, he climbs on and they take off, and a villain arrives. To beat it he says two more letters, one at a time: the two he has missed most, or random ones when he has not missed any. Each Got it throws three fireballs. Not yet shows the letter with its picture for three seconds and asks it again. The fight has no timer. After the second letter the villain falls and a five-second family party plays: six cartoon family members (mum, two girls, the boy, and dad holding the baby up) dance through a groove, a jumping wave, a spin and big jumps, with light beams, fireworks, confetti and the animal hopping behind them. After five seconds a small "Run again" strip appears at the bottom of the picture and the party carries on behind it for as long as you like. The family is drawn in code (`FAM` in `games.js`); no photo is used.
- Pictures for the win: put image files (png, jpg, webp, gif or svg) in `runner/creatures` and `runner/villains`. When a folder has three or more pictures the game uses them instead of the drawn animal or villain; with one or two, the drawn ones stay in the mix. A different one comes each win. It reads the list of files from this GitHub repository when the game opens, so no code changes are needed. Creatures should face right and villains left. A file name made of words (`ice-dragon.png`) is shown as the name; other names are not shown.
- The scenery changes every six letters. P pauses; the game also pauses when the tab is hidden.
- Saved as `ar-save`: best run, trophies, how often each letter was hit, the seconds per letter, and the last animal and villain. `ar-pics` remembers the list of picture files.

The runner's pictures are in the `WORD` list at the top of `games.js`.

## Addition

Sums for a child with a keyboard, in `addition.js`. For now there is one set, **+1**: 1 + 1, 2 + 1 and so on up to 9 + 1.

- The sum is shown with an empty box. He types the number and presses Enter. Nothing counts until Enter is pressed: typing the right number and waiting does nothing, and Enter on an empty box only shakes it.
- The box takes digits only, two at most. Keys still reach it after a click somewhere else, so he never has to click back into it.
- Right: the sum turns green with stars, its tile goes green and the next sum appears after a moment.
- Wrong: the answer is shown ("2 + 1 = 3") with numbered dots that pop in one at a time to count together, the added one in another colour. He has to type that number and press Enter to carry on. The sum's tile goes red and it comes back two sums later until he answers it right.
- The round ends when all nine tiles are green. Enter starts another round.
- Under the sum: "Show the answer" (counts as a miss), "Order" (1 to 9 as listed, or mixed; 1 to 9 to start) and "Restart round".
- On a touch screen with no keyboard an Enter button is shown, because a phone's number pad may have no Enter key.
- Analytics shows a tile for each sum coloured red to green by the share of first answers that were right over the last 12 rounds, and the sums missed most with the last wrong number typed.

History is kept in the browser's local storage (`ad-stats`), so it stays on the device. To add another set, such as +2, add a line to the `SETS` list at the top of `addition.js`; it appears in the rail next to +1.

## CDIP Top 250

- 250 terms for the CDIP exam across the five exam domains: Clinical Coding Practice (50), Education & Leadership Development (50), Record Review & Document Clarification (60), CDI Metrics & Statistics (40), and Compliance (50).
- Each card shows a short definition, the term's domain and rank, and the shape of the answer (an abbreviation of so many letters, or a number of words). Type the term and press Enter.
- Capitals and punctuation do not matter, and the abbreviation and the full name are both accepted (MCC or Major Complication or Comorbidity; FCA or False Claims Act), along with common other names.
- A wrong answer (or "Show the answer") shows the term, and you have to type it before carrying on. It comes back four cards later until it is answered correctly.
- Categories: All 250, or one domain (D1 to D5). Terms are asked in rank order; "Order: ranked / shuffled" under the box switches to a shuffled order.
- The ranking: within a domain, terms are in the order listed in `cdip.js`. The overall 1 to 250 order divides each term's rank within its domain by that domain's share of the exam, so the top terms of the heavier domains (3, then 2, 5, 1, 4) come first.
- Analytics is split by the five domains, weakest first: each shows the share right first time and a tile for each of its terms coloured red to green, followed by a list of the terms missed most often.

History and progress are kept in the browser's local storage (`cd-stats`, `cd-run`). The terms and definitions are in the `TERMS` list in `cdip.js`; they were written from a CDIP study outline and glossary, not from AHIMA material, and rules change each fiscal year.

## UPR2

400 cards written from the UPR2 Software Learning Guide, for learning the underpayment recovery workflow (contracts, 837 and 835 files, variance, appeals, fees) and how Tenix, Daybook and UPR2 compare.

- Twelve sections in the guide's order: A The business (27), B Who's who (33), C Anatomy of a payment (40), 1 Ingest (33), 2 Worklist (39), 3 Contracts (41), 4 Billing files (38), 5 Reports (34), 6 Fees (32), 7 Log and setup (28), 9 Ask AI and the build (29), D Tenix, Daybook, UPR2 (26).
- Each card has a question, an answer and a short "why". Each is one of eight kinds: term, code, formula, workflow, rule, compare, number, or apply (a worked case).
- Say the answer, press Space to turn the card, then Y (Know) or N (Don't know). The arrow keys work too: right for Know, left for Don't know. U or Backspace undoes the last answer.
- The rail has two items only: Smart review and Analytics. The page always opens on Smart review.
- **Smart review** picks the next card: cards you just missed, then reviews that are due with the most forgotten first, then new cards in the guide's order up to the daily limit (25, 50, 100 or no limit; 50 to start). When it runs out it offers 25 more new cards.

### Scheduling

Each seen card has a stability in days: the gap after which recall is expected to have fallen to 90%. Estimated recall after t days is 0.9^(t / stability), and the card is due when t reaches its stability.

- New card, Know: stability 2 days.
- Don't know: the card comes back after 3 other cards, then after 8, and needs a Know both times. It then restarts at 1 day, or at a quarter of its old stability (up to 7 days) if it had been known before.
- Review, Know: stability is multiplied by the card's ease, which starts at 2.5, drops 0.2 with each lapse (floor 1.3) and rises 0.05 with each success (ceiling 2.8). Answered on time and always known, the gaps run 2, 5, 13 and 33 days. A review done early earns a proportionally smaller increase.

### Analytics

- Estimated recall of all 400 today (cards not started count as 0), cards seen, mastered, due now, share known when asked, days in a row and time studied.
- "Do next": what is due, the weakest section and how many days of new cards are left.
- By section, weakest first: recall, a bar of how many cards are mastered, strong, young, learning and new, and a numbered tile for each card coloured red to green by estimated recall. Tap a tile to see the card and its history.
- By kind of card, the 15 weakest cards, reviews due over the next 14 days, and cards answered over the last 14 days.
- Young is a stability under 3 days, strong is 3 to 10, mastered is 10 or more.

History is kept in the browser's local storage (`u2-cards`, `u2-days`), so it stays on the device it was studied on. The cards are in `upr2-cards.js`, one row each: kind, front, back, why. A card's history is keyed by its section and a hash of its front, so rewording a front starts that card again. In the console, `UPR2.list()` lists every card and `UPR2.shift(3)` moves the page's clock three days on, for checking the schedule.

## CDIPQB

400 flip cards for the AHIMA CDIP exam, written from the two 140-question practice exams and answer rationales in AHIMA's *CDIP Exam Preparation* (2nd ed., 2023), in original wording, plus a wider list of common inpatient drugs and clinical indicators. It sits beside CDIP Top 250, which is a separate type-the-term game with its own history.

- Ten decks across the five exam domains. Domain 1: Coding rules (54), POA, HACs and DRGs (32), Drugs and what they point to (78), Labs and record documents (25). Domain 2: Program and leadership (48). Domain 3: Query rules (35), Clinical indicators (48), How the questions are written (10). Domain 4: Metrics and math (34). Domain 5: Compliance (36).
- Each card has a question, an answer and a short "why". Kinds: rule, term, drug, clinical, query, number, formula, apply (a worked case) and exam tactic.
- Keys are the same as UPR2: Space turns the card, Y or right arrow for Know, N or left arrow for Don't know, U or Backspace to undo.
- The rail has two items: **Smart Review** and **Analytics**. The page opens on Smart Review.
- **Smart Review** picks the next card: cards just missed, then due reviews with the most forgotten first, then new cards up to the daily limit (25, 50, 100 or no limit; 50 to start). New cards come from every deck at once in proportion to its size and a yield weight (`y` in the card file), so no domain is left until last. When the queue is empty it offers 25 more new cards or a drill of the weakest 30.
- Scheduling is the same as UPR2 (see above).

### Confidence

Analytics leads with one number from 0 to 100 and a line at 80.

- For each card: the chance of still recalling it 7 days from now. Never seen is 0. In learning is 0.15, or 0.4 after one Know. Otherwise 0.9^((days since last answer + 7) / stability).
- The cards are averaged within each exam domain, and the five domain figures are weighted by the domain's share of the exam (16.5%, 23.5%, 30%, 9.5%, 20.5%: the midpoints of AHIMA's published ranges).
- **Ready** means 80 or more overall with every domain at 70 or more. A card known once scores about 0.69, twice on schedule about 0.86, so the line is reached when nearly every card has been known at least twice.
- It measures how well this deck is known. It is not a predicted exam score.

Under it: what to do next, four counts, each domain weakest first with a tile for every card (tap one to read it), the 12 weakest cards with their answers for a quick read, and confidence over the last 14 days.

History is kept in the browser's local storage (`cq-cards`, `cq-days`, `cq-new`), so it stays on the device it was studied on. The cards are in `cdipqb-cards.js`, one row each: kind, front, back, why. CC and MCC designations, thresholds and query guidance change each fiscal year; check them against the current Official Guidelines. In the console, `CDIPQB.list()` lists every card, `CDIPQB.confidence()` gives the score and `CDIPQB.shift(3)` moves the page's clock three days on.

## History

Before December 2026 this site was a flashcard app backed by Supabase (topics, Qstream, a world map). That version is in the git history up to commit 38dcf21. Its Supabase project and data were not touched when the site was replaced.
