# Website design requirements

- All Twitch panel previews must be frameless. Preserve the shared `.device` styling in `site.css`: no outer padding, purple bezel, background or extra border. A subtle shadow on the image itself is fine.
- When refreshing panel screenshots, capture only the panel, tightly cropped, without a baked-in phone or device frame. Check all previews on desktop and mobile before publishing.
- Nothing on the site can be highlighted, and pictures cannot be dragged (`user-select: none` on `body` in `site.css` and `legal.css`); links and the email address keep their right-click and long-press menu.
- The big button in the first screen has the same height as the Live button that replaces it, so nothing moves when she goes live; keep it that way.
- `business/index.html` copies the sprite, header and footer of `index.html`: change both together. Do not put channel numbers, brand names or quotes on it that the owner has not given.
- The top bar has three tabs and a button: check it from 320 to 1280 px wide, offline and live (`/?preview=live`).
- Display the streamer name as Psy_XO; preserve technical identifiers and URLs.

- Match the screenshot's native corner curve with proportional CSS rounding (currently 5.5% / 3.5%); hide black corner pixels without clipping the outline. Verify visually after asset replacements.
- Never rename, move or delete anything in `img/email/`: emails already sent load their signature pictures from there. Replacing a file changes it in old emails too. Give a changed picture a new file name as well: mail programs hold on to the old one. Keep them JPG or PNG (Outlook shows no WebP) and small.
