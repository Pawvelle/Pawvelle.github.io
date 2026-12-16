# Pawvelle

**A quiet personal index for code, AI, and learning.**

Static bilingual portfolio. No build step or runtime dependencies.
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
  map together when changing the words. The bilingual line beneath describes
  what the agents do: plan tasks and use tools. Personal interests live in About.
  The short introduction uses the profile README and the portfolio's degree
  description. No GitHub requests are made on page load.

### Motion system

[Tokens and presets](./assets/css/motion.css) use two scales. The compact
values apply through 680 px. The timeline changes layout at 800 px.
The sticky header keeps the avatar, motto and Contact link in view. The four
chapter links are centred from 760 px up. Below that, they move into a menu;
Contact and the language switch stay directly accessible. The small Portfolio
label only appears from 960 px. Without JavaScript the links are exposed and
the language and menu buttons are hidden.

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
  measure the caption and button to keep the cluster clear. Touch makes a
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
  make room without changing the pointer hit areas. The highlighted phrase
  scatters as a group. Project letters rise through a mask, the stack stretches and the closing line comes
  together from its centre. A press opens space on the active line; a second
  row has a lower lift limit so it cannot hit the first. The flower, marker
  strokes and sparkles are inline SVGs, not part of the font or a bitmap.
  Hovering or tapping the project stars turns them in opposite directions
  and exchanges their colors a beat apart. Touch releases after 740 ms.
- **Scroll.** [Motion](./assets/js/motion.js) samples real bounds in a single
  scheduled frame. The hero shrinks towards its lower edge while the mint
  highlight retracts. After About, the project title opens from its top left.
  These transforms only shrink their boxes. The project cover opens from
  a 16% inset while the project sentence inks in at reading height. Record,
  print and monitor artwork tilt inside the three existing project covers.
  Timeline progress follows a line 55% down the viewport; the desktop dial
  derives its dates from the articles' `time` elements. Rows of technology
  marks move in opposing directions. No pinned scroll path or wheel handling.
- **Contact → footer.** The [six shapes](./assets/js/shapes.js) are SVGs in
  real grid cells. Their transforms use cell widths and elapsed seconds. The
  middle pair drops only through the space below the social links. At 680 px
  and below, the lower row falls first. Tap a piece to lift it, or drag and
  release it. Gravity, a lossy bounce and a damped horizontal spring return it
  to its slot. Vertical touch scrolling stays native. Enter or Space on the
  group starts a wave. No frame loop runs at rest, offscreen or on hidden tabs.
  Reduced motion and forced colors leave a static row. The Pawvelle wordmark
  uses the width of the footer, not the viewport, and lifts each letter
  vertically so the outer letters don't cross the margins.
- **Replay and fallback.** Intersection observers start entrances and reset
  them 120 px beyond the viewport to avoid flicker at the edge. The page
  defaults to fully visible text. Reduced motion removes entrance, scroll
  and pointer effects, including if toggled during the opening. Large touch
  targets and native hash links remain available without the motion scripts.

The section palettes live on `data-plane` in [the layout](./assets/css/homepage.css).
The header picks up the surface under its bottom edge. The page has one
palette, independent of operating system preferences: paper → sky (About) → lilac (feature)
→ peach (project posters) → mint (timeline) → butter (tools) → linen
(contact and footer). Keep the featured artwork in its original 2:1 ratio.

### Layout invariants

Keep the project title, artwork and metadata in normal flow. The space below
the title is a grid gap, not a guessed offset. The English heading wraps at the
space; the Chinese version stays on one line. The date moves below the project
name on small screens. The technology title gets a real row between the two
groups of five; at 680 px and below it precedes the two-column list. Check the
rotated labels during the entrance, not just after the animation settles.

### Quick verification

1. Open the root without a hash. Test the GitHub destination, About chevron,
   skip link and avatar home link. Check navigation at 759 and 760 px.
   Verify the menu closes on Escape and returns focus.
2. Compare the two Ds, reverse the pointer quickly, then hold it still.
   Press on the field, pause it and switch languages.
   Check that the play label changes too. Scroll away and return. Move across
   the signed photo, leave it, then tap it on a phone: it should settle back.
3. Follow each navigation link, then scroll through the projects and timeline
   slowly in both directions. Verify the dates, image edges and header color.
4. Hover and tap the pair of stars, then check that both settle. Hold a
   letter on each row of Selected Projects, then on Tech Stack. Check
   the separation from the cover, date, arrow and tool labels at 320, 390,
   680/681, 800/801, 1024 and 1440 px. Repeat after a language change.
5. Follow [Contact](http://127.0.0.1:4175/#contact). Check the email, GitHub,
   five social links and the shape interactions. Change languages at the end
   of the page, then use Back to top.
6. Test the OS dark preference (same colors), reduced motion (also switch it
   on mid-bounce) and disabled scripts. Check there is no horizontal overflow.

### Local assets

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
