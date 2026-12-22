# RV Learn

Live at https://rvlearn.vibgen.com

The site has five sections, picked from the side menu (a row of tabs on a narrow screen):

1. **Vayu Learn**: a rapid Y / N quiz for a young child learning capital letters and counting.
2. **World Countries**: name the highlighted country on a map by typing it.
3. **Alpha Runner**: a running game for the 26 capital letters; say the letter before the runner reaches the wall.
4. **Letter Zoo**: hatch an animal for each capital letter by saying the letter on the egg.
5. **CDIP Top 250**: read a definition and type the term, for the AHIMA CDIP exam.

There is no build step and no backend. GitHub Pages serves the files from `main`: `index.html` (the page, its styles and Vayu Learn), `world.js` (World Countries), `countries-50m.json` (the map), `games.js` (Alpha Runner and Letter Zoo) and `cdip.js` (CDIP Top 250).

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

## Alpha Runner and Letter Zoo

Two full-size games for the 26 capital letters, both in `games.js`. A grown-up plays along: the child says the letter and the grown-up presses Space (or Y, or the Got it button) if he knew it, N if not. Alpha Runner is silent. In Letter Zoo a voice says the letter and there are sound effects; "Sound on" under that game turns both off. Both count the days in a row either was played.

**Alpha Runner.** A boy runs toward a brick wall with a letter on it. He has 8 seconds to say it, or 6, 4, 3 or 2: pick with the buttons under the game.

- Got it: the runner sprints and smashes through the wall, and the next wall comes a second later.
- Not yet, or nobody presses in time: he hits the wall, the letter is shown with its picture ("B is for Bear", the same pictures as Vayu Learn), and the run starts again from zero.
- The letter that ended a run comes back second in the next run, and letters he has hit before come earlier in the order.
- Smashing all 26 in one run wins. A dragon, eagle or unicorn (a different one from last time) flies in, he climbs on and they take off, a villain arrives, and six fireballs beat him: Space, a tap on the picture or the Blast button throws one, and one also flies by itself every second or so. Then they fly away and the trophy card appears.
- Pictures for the win: put image files (png, jpg, webp, gif or svg) in `runner/creatures` and `runner/villains`. When a folder has three or more pictures the game uses them instead of the drawn animal or villain; with one or two, the drawn ones stay in the mix. A different one comes each win. It reads the list of files from this GitHub repository when the game opens, so no code changes are needed. Creatures should face right and villains left. A file name made of words (`ice-dragon.png`) is shown as the name; other names are not shown.
- The scenery changes every six letters. P pauses; the game also pauses when the tab is hidden.
- Saved as `ar-save`: best run, trophies, how often each letter was hit, the seconds per letter, and the last animal and villain. `ar-pics` remembers the list of picture files.

**Letter Zoo.** An egg shows a letter, with no timer.

- Got it: the egg cracks and that letter's animal hops out and goes on the shelf with a star, up to three. About one egg in six is golden and gives two stars.
- Not yet: the letter is shown with its animal, and the egg comes back two eggs later.
- A basket is 10 eggs, chosen to favour letters with the fewest stars and those missed lately. The zoo is complete when all 26 animals have three stars.
- Saved as `lz-save`: stars and recent misses per letter. "Start the zoo over" empties it.

The animals are in the `ZOO` list and the runner's pictures in the `WORD` list at the top of `games.js`.

## CDIP Top 250

- 250 terms for the CDIP exam across the five exam domains: Clinical Coding Practice (50), Education & Leadership Development (50), Record Review & Document Clarification (60), CDI Metrics & Statistics (40), and Compliance (50).
- Each card shows a short definition, the term's domain and rank, and the shape of the answer (an abbreviation of so many letters, or a number of words). Type the term and press Enter.
- Capitals and punctuation do not matter, and the abbreviation and the full name are both accepted (MCC or Major Complication or Comorbidity; FCA or False Claims Act), along with common other names.
- A wrong answer (or "Show the answer") shows the term, and you have to type it before carrying on. It comes back four cards later until it is answered correctly.
- Categories: All 250, or one domain (D1 to D5). Terms are asked in rank order; "Order: ranked / shuffled" under the box switches to a shuffled order.
- The ranking: within a domain, terms are in the order listed in `cdip.js`. The overall 1 to 250 order divides each term's rank within its domain by that domain's share of the exam, so the top terms of the heavier domains (3, then 2, 5, 1, 4) come first.
- Analytics is split by the five domains, weakest first: each shows the share right first time and a tile for each of its terms coloured red to green, followed by a list of the terms missed most often.

History and progress are kept in the browser's local storage (`cd-stats`, `cd-run`). The terms and definitions are in the `TERMS` list in `cdip.js`; they were written from a CDIP study outline and glossary, not from AHIMA material, and rules change each fiscal year.

## History

Before December 2026 this site was a flashcard app backed by Supabase (topics, Qstream, a world map). That version is in the git history up to commit 38dcf21. Its Supabase project and data were not touched when the site was replaced.
