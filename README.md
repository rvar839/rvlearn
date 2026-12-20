# RV Learn

Live at https://rvlearn.vibgen.com

A rapid Y / N quiz for a young child learning capital letters and counting. The whole site is one file, `index.html`, with no build step and no backend. GitHub Pages serves it from `main`.

## How it plays

- Pick a category on the left (a row of chips on a phone): Letters 1 to 5 (A to E, F to J, K to O, P to T, U to Z), All letters, Numbers 0 to 6, or Numerals 0 to 9.
- One letter or number shows at a time. Press Y if he knows it, N if not (or tap the buttons). Backspace undoes the last answer.
- Numbers are asked as dice dots to count, not numerals; 0 is a blank die.
- Numerals shows the written digit itself, 0 to 9. Its history is kept apart from the dice numbers (keys `n0` to `n9`).
- A Y sends a rocket to that tile; when it lands the tile turns green with a burst of stars and the next one appears.
- An N shows a memory helper first (a picture such as "A is for Apple", or the numeral beside the dice), then the tile turns red and comes back two cards later until it is known.
- The round ends when every tile is green. Each category keeps its own round while the page is open.

## Analytics

The Analytics button opens a heat map of every letter, the dice numbers 0 to 6 and the numerals 0 to 9. Each tile is coloured from red (rarely known) through yellow to green (well known) by the share of first answers that were Y over the last 12 rounds it appeared in, with the gradient shown as a scale and the counts printed on the tiles.

History is kept in the browser's local storage, so it stays on the device it was played on. "Clear history" on that page erases it.

## History

Before December 2026 this site was a flashcard app backed by Supabase (topics, Qstream, a world map). That version is in the git history up to commit 38dcf21. Its Supabase project and data were not touched when the site was replaced.
