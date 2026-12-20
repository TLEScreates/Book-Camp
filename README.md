# Winter English Reading Camp – Stage 1
A static, offline-capable classroom game site for GitHub Pages. This version includes the central hub, both grade hubs, the three Grade 3–4 Skeleton Hiccups games, and two Pete’s a Pizza games: Remember the Toppings and Touch the Topping. Other book entries indicate what is planned rather than linking to unfinished games.

## Play locally
Unzip the archive into a folder. Double-click `index.html` in a current Chromium, Edge, Firefox or Safari browser. No setup, accounts, server, external images or network is needed. Keep the folder structure intact.

## GitHub Pages
Create a new repository, upload the **contents** of this folder (including `assets`, `grades`, `styles.css`, `site.js`, and `index.html`) to the root, and enable Pages from the repository's main branch, root folder. GitHub Pages is optional; local use is supported if a school blocks the site. This archive does not publish anything by itself.

## Classroom use
- Guess the Bone: choose the round count, let the image progressively resolve (or press Show image), have students write the number, and reveal the answer.
- Bone Trouble: ten randomly scattered fossils on a full-viewport excavation backdrop, each with an attached specimen tag. Students memorise the association. Hide a bone removes one randomly selected fossil and all number tags; reveal restores the same layout and highlights the missing fossil. The teacher controls the pace.
- Guess the Creature: choose a round count, write the answer number; reveal places the skeleton and the matching living creature side by side.
- Remember the Toppings: introduce all 10 ingredients, then choose Normal (nine rounds, 2–10 topping types, one type disappears) or Hard (six rounds, 5–10 types, two disappear with 5–7 types and three disappear with 8–10). Choose 20, 30 or 40 seconds for the answer phase. Study the large pizza for 10 seconds (Pause or Hide toppings now are optional), then identify the missing ingredient numbers from English-only text choices. The answer timer stops at zero without automatically revealing the answer, so the teacher can check whiteboards before revealing. Either timer can be paused. Reveal restores the removed toppings in the original positions and highlights the correct choices.
- Touch the Topping: choose 5, 10 or 20 rounds; two pupils stand at the screen. A three-second countdown locks every target until the ingredient card appears. A wide Chicago-inspired rectangular pan pizza fills the classroom monitor. Every topping has a large matching target on each half, with new random positions each round. The first correct touch awards one point to Team 1 (blue, left) or Team 2 (red, right), triggers the victory panel and falling pepperoni, and locks the round. Incorrect touches and skipped rounds award no points. Final scores identify the winning team or a tie. Use Next round or Skip round to control play.
- Pizza Delivery: choose 1–6 teams and a finish line of 4, 6 or 8 points. A shuffled bank of 40 bilingual questions (10 easy, 20 medium, 10 hard) covers diverse food, daily-life, reasoning and vocabulary topics. Each block combines one easy, two medium and one hard question; no question repeats during a race. If all 40 are used, the race ends with the current standings. The raised arcade lanes feature a detailed Italian mural, lighted scoreplates and progress indicators. Students write an answer on their whiteboards; Emma teacher reveals the answer, selects all correct teams, then moves the scooters together. A point is one step; simultaneous finishers tie. End race shows the current leaders if class time runs out.
- Main and grade hubs have a persistent bottom-left light/dark switch. Book pages keep their own themes.
- Skeleton game questions are reshuffled when starting; the correct target cannot repeat within a run. No automatic student scoring — the class can use whiteboards, and the teacher can award points independently.
- Space or Right Arrow advances the game when keyboard focus is not in another control. The main button always works by mouse/touch. Full screen is available when the browser allows it.

## Assets
Original AI-generated friendly educational illustrations for the reading-camp hero, individual bones, matching creature/skeleton pairs, excavation fossils, and the realistic pizza / ten topping cutouts, plus six colour-coded delivery scooters, a pizza shop and a house. They are simplified game illustrations, not anatomical reference plates. No book pages, branded cartoon characters, or published game assets are embedded.
Nunito and Noto Sans Korean subset are included for offline use under the SIL Open Font License.

## Development checks
Run `node tests/skeleton-games.test.cjs` from the project root to exercise the game states through a DOM stub. The test checks each complete question bank, missing-fossil states, answer reveals and restarting. Run `node tests/pizza-memory.test.cjs` to test both memory modes, timing, pause, repeated topping positions, game completion, and restart. Run `node tests/touch-topping.test.cjs` and `node tests/hub-theme.test.cjs` for the reaction game and saved navigation theme. Run `node tests/pizza-delivery.test.cjs` to check the question bank, simultaneous awards, multiple team counts, no-score rounds, restart, race completion and ties. A visual review on the classroom browser is recommended; the development environment did not allow opening the local page.
The order of the remaining Grade 3–4 books is provisional.

Stage 1 excavation revision: fossil placement changes between rounds but is held constant when a fossil is hidden and revealed. The stylesheet and shared game script use versioned URL parameters to refresh cached browser files.

Book theme revision: Skeleton Hiccups uses a playful moonlit purple-and-gold theme across its hub and games (with the realistic excavation scene retained). Pete’s a Pizza uses tomato-red, basil-green, and gingham patterns. The main and grade hubs keep the shared reading-camp design.

Classroom display revision: a shared viewport-aware stylesheet is loaded after the book themes. Landscape pages adapt to the current browser width and height, including when moving between differently scaled monitors. Game boards use the space available above their controls; narrow portrait pages retain scrolling. Themed backgrounds fill the entire viewport. Very short landscape windows can scroll instead of clipping the controls.
