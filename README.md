# psyxo-site

The public website for **Psyanctuary**, the butterfly-collecting Twitch extension for psy_xo's channel, served by GitHub Pages at <https://psyxo.co.uk>.

- `index.html`, `site.css`, `site.js`: one page with Overview, Privacy and Terms tabs (`#privacy`, `#terms`).
- `privacy.html`, `terms.html` (styled by `legal.css`): the privacy notice and terms. They are copies of the game server's `/privacy.html` and `/terms.html`, which the Twitch panel links to: when one changes, change the other to match.
- `img/`: the Psy XO butterfly and screenshots of the panel (made-up viewer).
- `CNAME`: the custom domain. `.nojekyll`: serve the files as they are.

DNS at GoDaddy: four `A` records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a `www` CNAME to `quasislogic.github.io`. The game itself lives at <https://psyanctuary.psyxo.co.uk>.
