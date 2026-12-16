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
  [GitHub avatar](https://github.com/Pawvelle). The motto stays in its
  original English in both languages. Update its words and accessible label
  together if the profile bio changes; the prepared line breaks are visual.
  The short introduction uses the profile README and the portfolio's degree
  description. No GitHub requests are made on page load.

### Motion system

[Tokens and presets](./assets/css/motion.css) use two scales. The compact
values apply through 680 px. The menu and timeline change layout at 800 px.

| Level | Wide / compact | Use |
| --- | --- | --- |
| Micro | 190 / 190 ms | Button press, color and link feedback |
| Component | 460 / 380 ms | Menu, language, month reel and arrows |
| Section | 740 / 580 ms | Letter masks, technology marks and supporting copy |
| Cinematic | 820 / 690 ms | Motto, photo, posters, dial, link orbit and closing signature |

Use the glide curve for reveals, settle for controls, exchange for the arrow
and recoil for local letter and sticker feedback. A content beat is 68 / 54 ms,
a short step 44 / 28 ms, and chapter letters are staggered by 31 / 23 ms.

- **Motto → About.** Four words rise through masks in reading order. The star
  turns into position and the stroke under “drifting” draws on. These CSS
  keyframes run without a script. Headline lines are set by viewport shape,
  not horizontal stretching. The photo rotates with the scroll position of
  its untransformed wrapper. The original 1100 ms signature wipe now starts
  three beats after the caption itself enters the viewport, not when the top
  of the photo appears. Without observers it is already signed.
- **Field.** [Canvas 2D](./assets/js/field.js) samples a moving wave on a
  golden-angle spiral. The focus follows the pointer with inertia. A local
  displacement bends the strokes and a press sends them outwards. No bitmap,
  WebGL, random emitter or scroll library. Cap the backing store at 2× and
  3.8 MP, and target about 60 draws/s on wide screens, 30 on narrow ones.
  Drawing stops off screen, on a hidden tab or when
  paused. Reduced motion draws a still; forced colors omit the canvas.
- **Type.** [Lettering](./assets/js/lettering.js) measures the actual lines of
  Google Sans Flex, Google Sans or Noto Sans SC. Temporary, screen-reader-hidden ink follows those
  ranges. The original text stays selectable and sets the line length. Project
  letters rise through a mask, the stack stretches and the closing line comes
  together from its centre. A press opens space on the active line; a second
  row has a lower lift limit so it cannot hit the first. The flower, marker
  strokes and sparkles are inline SVGs, not part of the font or a bitmap.
- **Scroll.** [Motion](./assets/js/motion.js) samples real bounds in a single
  scheduled frame. The hero shrinks towards its lower edge while the yellow
  underline retracts. After About, the project title opens from its top left.
  These transforms only shrink their boxes. The project cover opens from
  a 16% inset while the project sentence inks in at reading height. Record,
  print and monitor artwork tilt inside the three existing project covers.
  Timeline progress follows a line 55% down the viewport; the desktop dial
  derives its dates from the articles' `time` elements. Rows of technology
  marks move in opposing directions. No pinned scroll path or wheel handling.
- **Replay and fallback.** Intersection observers start entrances and reset
  them 120 px beyond the viewport to avoid flicker at the edge. The page
  defaults to fully visible text. Reduced motion removes entrance, scroll
  and pointer effects, including if toggled during the opening. Large touch
  targets and native hash links remain available without the motion scripts.

The section palettes live on `data-plane` in [the layout](./assets/css/homepage.css).
The header picks up the surface under its bottom edge. The page has one
palette, independent of operating system preferences: paper → sky (About) → lilac (feature)
→ peach (project posters) → mint (timeline) → butter (tools) → rose (contact)
→ paper. Keep the featured artwork in its original 2:1 ratio.

### Layout invariants

Keep the project title, artwork and metadata in normal flow. The space below
the title is a grid gap, not a guessed offset. The English heading wraps at the
space; the Chinese version stays on one line. The date moves below the project
name on small screens. The technology title gets a real row between the two
groups of five; at 680 px and below it precedes the two-column list. Check the
rotated labels during the entrance, not just after the animation settles.

### Quick verification

1. Open the root without a hash. The only identity mark in the header is
   the avatar. Test the GitHub destination, About chevron, skip link and
   avatar home link. Verify the mobile menu closes on Escape.
2. Move across the motto, press on the field, pause it and switch languages.
   Check that the play label changes too. Scroll away and return.
3. Follow each navigation link, then scroll through the projects and timeline
   slowly in both directions. Verify the dates, image edges and header color.
4. Hold a letter on each row of Selected Projects, then on Tech Stack. Check
   the separation from the cover, date, arrow and tool labels at 320, 390,
   680/681, 800/801, 1024 and 1440 px. Repeat after a language change.
5. Test the OS dark preference (same colors), reduced motion and disabled
   scripts. Check there is no horizontal overflow.

### Local assets

The [fonts](./assets/fonts/) are local WOFF2 subsets licensed under the
adjacent SIL OFL licenses. [Google Sans Flex](https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@144,500..800&display=swap)
uses the Latin display cut at optical size 144. [Google Sans](https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap)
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
