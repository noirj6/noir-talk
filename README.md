# NOIR Talk

The second house in the NOIR family: a standalone, static language-learning app.

## NOIR family

- NOIR — House One: anime and manhwa streaming (linked relatively as `../`)
- NOIR Manhwa — the manhwa part of House One (linked relatively as `../#manhwa`)
- NOIR Talk — House Two: this language-learning app

Learn Spanish, French, Japanese, Korean, Arabic and Mandarin Chinese with beginner vocabulary and translation exercises. Each lesson begins with a phrasebook so learners can study before they practice. Sentence-building is included in selected lessons. After an answer, listen to the phrase and practice saying it aloud; no speech recognition or pronunciation scoring is used. The Spanish path is longer; the other courses begin with four lessons each. Earn XP, track levels, set a daily goal and maintain a streak. Use the language selector to switch courses.

All progress is stored locally in the browser on this device. Clearing site data removes it; it does not sync between devices. Speech uses the browser/device voice and availability varies.

## Run

No build step or sign-in. Serve this directory with `python3 -m http.server 8000` or publish as a GitHub Pages project. Publish it as a sibling project next to the main NOIR site so the relative family links (`../` and `../#manhwa`) keep working.
