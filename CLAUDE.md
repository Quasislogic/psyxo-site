# Website design requirements

- All Twitch panel previews must be frameless. Preserve the shared `.device` styling in `site.css`: no outer padding, purple bezel, background or extra border. A subtle shadow on the image itself is fine.
- When refreshing panel screenshots, capture only the panel, tightly cropped, without a baked-in phone or device frame. Check all previews on desktop and mobile before publishing.
- Nothing on the site can be highlighted, and pictures cannot be dragged (`user-select: none` on `body` in `site.css` and `legal.css`); links and the email address keep their right-click and long-press menu.
- Display the streamer name as Psy_XO; preserve technical identifiers and URLs.

- Match the screenshot's native corner curve with proportional CSS rounding (currently 5.5% / 3.5%); hide black corner pixels without clipping the outline. Verify visually after asset replacements.
