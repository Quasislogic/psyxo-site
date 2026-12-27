# psyxo-site

The public creator website for **Psy_XO** and home of **Psyanctuary**, her butterfly-collecting Twitch extension, served by GitHub Pages at <https://psyxo.co.uk>.

- `index.html`, `site.css`, `site.js`: creator homepage (`#overview`, default), dedicated game page (`#psyanctuary`), and Privacy/Terms routes (`#privacy`, `#terms`). Keep creator-specific styling scoped to `.creator`; preserve frameless `.device` screenshots without extra bezels or padding.
- `privacy.html`, `terms.html` (styled by `legal.css`): the privacy notice and terms. They are copies of the game server's `/privacy.html` and `/terms.html`, which the Twitch panel links to: when one changes, change the other to match.
- Testing: while the extension is in testing, the Psyanctuary page has a "Still in testing" block with a sign-up button, the home page's Psyanctuary band has "Sign up to test", and the first question explains it. They lead to the sign-up page on the game server (`/join`, `/auth/join`); the names land on the admin page's Testers tab. Remove all three when Twitch approves the extension.
- Her channels: Twitch `psy_xo`, Kick `psy_xo`, TikTok `@xo_psy`, Instagram `@psy_xo.ttv`, Discord `discord.gg/psyxo`, always in that order. They are in the first screen, the "Find Psy" card, the header (not on phones, where there is only room for Twitch) and the footer. Every link to one of them carries its logo, from the sprite at the top of `index.html` (paths from Simple Icons, CC0): `<svg class="ico" aria-hidden="true"><use href="#i-kick"/></svg>`.
- Live button: while she is live on Twitch, the big red Live button takes the place of "Watch on Twitch", the header button says "Live now" and the Twitch tile gets a Live tag. `site.js` asks the game server (`https://psyanctuary.psyxo.co.uk/api/live`, which answers only this website) when the page opens and once a minute while the tab is in view; after five minutes without an answer the button goes away. In the HTML, `data-live` shows only while she is live and `data-offline` only while she is not. <https://psyxo.co.uk/?preview=live> shows it at any time. No cookies, and nothing is stored or sent along.
- `img/`: the Psy XO butterfly and screenshots of the panel (made-up viewer).
- `CNAME`: the custom domain. `.nojekyll`: serve the files as they are.

DNS at GoDaddy: four `A` records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a `www` CNAME to `quasislogic.github.io`. The game itself lives at <https://psyanctuary.psyxo.co.uk>.
