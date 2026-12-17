# Pawvelle

**A quiet personal index for code, AI, and learning.**

Static bilingual portfolio. No build step, package install, external fonts or CDN requests.
From the repository root, run:

```sh
python3 -m http.server 4175 --bind 127.0.0.1
```

Open [the home page](http://127.0.0.1:4175/). The GitHub link opens the profile
in a new tab. The chevron and navigation lead to [About Me](http://127.0.0.1:4175/#about).
There is no modal or extra step before scrolling. Keep relative asset URLs so
the same files work on GitHub Pages. The [archive](./legacy/) is independent.

### Editing the page

- [HTML](./index.html) contains real links, dimensions for all images and the
  English fallback. Edit both dictionaries in [main.js](./assets/js/main.js)
  when changing copy. That script also manages language preferences, navigation
  and the reading position when the language changes.
- [Layout and chapter colors](./assets/css/homepage.css) are independent of animation.
  The [navigation avatar](./assets/images/avatar.webp) and
  [larger portrait](./assets/images/portrait.jpg) are local copies of the same
  [GitHub avatar](https://github.com/Pawvelle). **DREAM IN / CODE** is an
  adaptation, not a quote from the GitHub bio. Keep its two lines in English
  in both locales. Update the heading's accessible name and the lettering
  map together when changing the words. The bilingual line beneath highlights
  “curiosity” / “好奇心”. The optional tail after the highlight keeps the
  Chinese line in natural reading order: 关于代码与好奇心的小世界.
  The technical introduction lives in About.
  The short introduction uses the profile README and the portfolio's degree
  description. No GitHub requests are made on page load.

### Motion system

[Tokens and presets](./assets/css/motion.css) use two scales. The compact
values apply through 680 px. The timeline changes layout at 800 px.
The header, signed photo and footer share [one vector signature](./assets/images/signature.svg)
traced from the [original handwriting](./assets/images/pawvelle-signature.png).
Its outlines preserve pen pressure at each size. The print keeps its original
caption space and writing angle; the two links return to that angle on hover.
The four chapter links are centred. Below 760 px they move into a
menu. Contact and the language switch stay directly accessible. At the bottom,
a six-link footer menu takes over, including a return link. The header comes
back on keyboard focus. Without JavaScript the links remain exposed.

| Level | Wide / compact | Use |
| --- | --- | --- |
| Micro | 190 / 190 ms | Button press, color and link feedback |
| Component | 460 / 380 ms | Menu, language, month reel and arrows |
| Section | 740 / 580 ms | Letter masks, technology marks and supporting copy |
| Cinematic | 820 / 690 ms | Motto, photo, posters, dial and closing wordmark |

Use the glide curve for reveals, settle for controls, exchange for the arrow
and recoil for local letter and sticker feedback. A content beat is 68 / 54 ms,
a short step 44 / 28 ms, and chapter letters are staggered by 31 / 23 ms.

- **Motto → About.** Three words rise through masks, followed by the star,
  a highlighted phrase, the GitHub link and the chevron. The entrance uses
  CSS only. Two real lines keep the same break in portrait and landscape.
  The font's width axis keeps the capitals tall. The star takes no line width.
- **Pointers.** [One clock](./assets/js/field.js) moves three decorative DOM
  cursors behind the text at display refresh rate. Dream, Code and Drift
  have different spring strengths (1.05, 1.38, 1.65) and shared damping
  (1.78). Integrate in seconds; a pointer event changes the centre of their
  orbit, never their positions or velocities. Before the first movement,
  measure the caption and button to keep the cluster clear. Moving labels
  dim behind the caption without changing their trajectory. Touch makes a
  ripple without setting a persistent hover target. Paint the Canvas 2D dots
  at most every 32 ms; cap backing resolution at 2× and 3.8 MP.
  Drawing stops off screen, on hidden tabs or when paused. Reduced
  motion keeps static dots and no cursors. Forced colors omit both.
- **Signed photo.** Scrolling sets the print's resting angle. Hover tilts it
  around two other axes, moves the reflection and zooms the photograph within
  its frame. Read coordinates from the stationary wrapper, not the tilting
  image. A tap holds the effect for 780 ms. The 1100 ms signature wipe starts
  three beats after the signature itself enters the viewport. Without
  observers it is already signed.
- **Type.** [Lettering](./assets/js/lettering.js) measures the actual lines of
  Google Sans Flex, Google Sans or Noto Sans SC. Temporary, screen-reader-hidden ink follows those
  ranges. The original text stays selectable and sets the line length.
  The eleven motto positions combine dashed selection, italic serif, echo,
  solid and outlined treatments with their own tilt, size and ink. Neighbours
  make room without changing the pointer hit areas. Hovering the highlighted
  word fades the mint mark and sends a five-color wave through the letters
  (one em high, 125 ms between letters). A tap plays one cycle. The wave
  decays on exit before the temporary letters are removed.
  Project letters rise through a mask, the stack stretches and the closing line comes
  together from its centre. A press opens space on the active line; a second
  row has a lower lift limit so it cannot hit the first. The flower, marker
  strokes and sparkles are inline SVGs, not part of the font or a bitmap.
  Hovering or tapping the project stars turns them in opposite directions
  and exchanges their colors a beat apart. Touch releases after 740 ms.
- **Scroll.** [Motion](./assets/js/motion.js) samples real bounds in a single
  scheduled frame. The hero shrinks towards its lower edge while the mint
  highlight retracts. Large geometric forms drift and turn behind the type,
  measured from stationary anchors. The gallery title opens from its centre.
  Timeline progress follows a line 55% down the viewport; the desktop dial
  derives its dates from the articles’ `time` elements. Technology marks move
  in opposing directions. No pinned scroll path or wheel handling.
- **Selected Projects.** The [gallery](./assets/js/gallery.js) arranges the
  original articles along a shallow arc: a 6° tilt per card, with vertical
  displacement proportional to the square of the distance from the centre.
  The shared grid cell reserves the tallest card in either language. Drag
  horizontally, tap a chevron or use the left/right arrow keys. The browser
  still handles vertical pans and pinch zoom. The card images are warmed as
  the gallery approaches so the reverse side of the loop is ready in WebKit.
  Without the script, all projects remain in a plain grid. MineCompanion
  appears **once**, with its original date, description and GitHub link.
- **Contact → footer.** The [closing scene](./assets/js/shapes.js) loads
  its local physics engine near Contact and starts when the floor approaches.
  The line above the copyright credit is the floor. Six bodies (seven on stages
  at least 1100 px wide) fall behind the contact controls. The rounded hexagon
  follows the SVG outline, and four circles form the clover. An off-centre
  drag transfers rotation through a temporary joint. Pieces may rest anywhere:
  no spring pulls them back into slots. Tap one, or use Enter/Space on the
  group. Hover strength falls off from the centre to the edge. Matching
  pairs can pop and exchange colours. Fixed 1/180 s steps and bounded drag
  speed keep the simulation stable. It pauses offscreen and on hidden tabs.
  When reduced motion is requested or the engine fails, a static SVG row
  remains. Forced colors omit this decoration. The wordmark reacts vertically
  so that its first and last letters never move beyond the margins.
- **Replay and fallback.** Intersection observers start entrances and reset
  them 120 px beyond the viewport to avoid flicker at the edge. The page
  defaults to fully visible text. Reduced motion removes entrance, scroll
  and pointer effects, including if toggled during the opening. Large touch
  targets and native hash links remain available without the motion scripts.

### Layout invariants

[The layout](./assets/css/homepage.css) uses one warm paper color
(`#f3efea`) from the first screen through the colophon. The circle, tile,
hexagon and clover use the same pigments in the margins and on the floor.
Headings over the forms use difference blending, not a second text layer.
The dark text is the baseline when blend modes are unavailable.

Keep the gallery title, stars, cards and arrow controls in normal flow. Only
the cards rotate; the controls stay level. There is no separate project panel
between the gallery and the timeline. The technology title has its own row
between two groups of five; up to 680 px it precedes the two-column list.
Check the rotated elements during their entrance as well as after settling.

### Quick verification

1. Open the root without a hash. Test the GitHub destination, About chevron,
   skip link and avatar home link. Check navigation at 759 and 760 px.
   Verify the menu closes on Escape and returns focus.
2. Compare the two Ds, reverse the pointer quickly, then hold it still.
   Press on the field, pause it and switch languages.
   Check that the play label changes too. Scroll away and return. Move across
   the signed photo, leave it, then tap it on a phone: it should settle back.
3. Open [Projects](http://127.0.0.1:4175/#selected-work), drag left and
   right, and cycle through the wrap with the chevrons. A swipe begun on a
   link should not open it. A click on the MineCompanion card should open
   its repository. Verify the next section is Timeline in both languages.
4. Hover and tap the stars. Hold a heading letter, then check the gaps
   between the title, cards, controls and tool labels at 320, 390, 680/681,
   800/801, 1024 and 1440 px. Repeat after a language change.
5. Follow [Contact](http://127.0.0.1:4175/#contact). Check the email, GitHub
   and five social links. Pull out a lower tile, let the pile settle, then
   use the footer menu to return to Selected Projects. Compare all three
   signatures at phone and desktop widths and check both links return to the top.
6. Test the OS dark preference (same colors), reduced motion (also switch it
   on mid-bounce) and disabled scripts. Check there is no horizontal overflow.

### Local assets

The [favicon](./favicon.ico) uses the same [portrait](./assets/images/portrait.jpg)
as the navigation avatar. Export the 16, 32 and 48 px ICO entries and the
[32 px PNG](./assets/icons/favicon-32.png) with the navigation's circular mask.
Keep the 180 px Apple touch icon and 192/512 px manifest icons full-bleed
so the operating system can apply its own mask.

The optional [Matter.js 0.20.0 build](./assets/vendor/matter-0.20.0.min.js)
is vendored unmodified from [matter-js](https://www.npmjs.com/package/matter-js/v/0.20.0)
under the [MIT license](./assets/vendor/matter.LICENSE.txt). It is requested
only by the closing scene, never from a third-party host. To update it, take
`build/matter.min.js` and `LICENSE` from the release archive, update the
version in the loader and retest collisions, drag cancellation and pausing.

The [fonts](./assets/fonts/) are local WOFF2 subsets licensed under the
adjacent SIL OFL licenses. [Google Sans Flex](https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wdth,wght@144,70..110,660&display=swap&text=ABCDEFGHIJKLMNOPQRSTUVWXYZ%2C.%20!%3F)
uses the uppercase Latin display cut at optical size 144. [Google Sans](https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap)
covers Latin interface text and the remaining headings at weights 400–700.
[Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc)
covers Chinese. When adding Chinese copy, regenerate
the subset from the source variable font with FontTools and Brotli:

```sh
cat index.html assets/js/main.js | python3 -c "import sys;print(''.join(sorted(set(c for c in sys.stdin.read() if ord(c)>127))))" > /tmp/pawvelle-characters.txt
pyftsubset /path/to/NotoSansSC.ttf --text-file=/tmp/pawvelle-characters.txt --flavor=woff2 --output-file=assets/fonts/noto-sans-sc.woff2
```

[Technology and social marks](./assets/icons/marks/) are local SVGs from
[Simple Icons](https://simpleicons.org/) and [Devicon](https://github.com/devicons/devicon/tree/v2.17.0/icons/java)
(Java). License files are included alongside the SVGs. Project images are
from the existing portfolio; the optimized MineSymphony cover is a derivative
of the [original artwork](./assets/images/projects/minesymphony-cover.png).
