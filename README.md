# Pawvelle

**A quiet personal index for code, AI, and learning.**

Static bilingual portfolio. No build step or runtime dependencies.
From the repository root, run:

```sh
python3 -m http.server 4175 --bind 127.0.0.1
```

Open [the signature entrance](http://127.0.0.1:4175/) and choose **See Portfolio**
or press Enter. Escape skips the transition. [Direct links](http://127.0.0.1:4175/#intro)
start at their destination, without the entrance. Keep relative asset URLs so
the same files work on GitHub Pages. The [archive](./legacy/) is independent.

### Editing the page

- [HTML](./index.html) contains real links, dimensions for all images and the
  English fallback. Edit both dictionaries in [main.js](./assets/js/main.js)
  when changing copy. That script also manages language preferences, navigation
  and the reading position when the language changes.
- [Layout and chapter colors](./assets/css/homepage.css) are independent of animation.
  The original [profile image](./assets/images/avatar.webp) is served locally;
  refresh it manually if the GitHub avatar changes. The signature appears on
  the entrance and in the footer; the avatar is the navigation home link.

### Motion system

[Tokens and presets](./assets/css/motion.css) use two scales. The compact
values apply through 680 px. The menu and timeline change layout at 800 px.

| Level | Wide / compact | Use |
| --- | --- | --- |
| Micro | 190 / 190 ms | Button press, color and link feedback |
| Component | 460 / 380 ms | Menu, language, month reel and arrows |
| Section | 740 / 580 ms | Letter masks, technology marks and supporting copy |
| Cinematic | 820 / 690 ms | Poster entrances, dial, link orbit and closing signature |

Use the glide curve for reveals, settle for controls, exchange for the arrow
and recoil for local letter and sticker feedback. A content beat is 68 / 54 ms,
a short step 44 / 28 ms, and chapter letters are staggered by 31 / 23 ms.

- **Signature.** Preserve the original 1100 ms wipe after 100 ms. The role
  and button start at 760 / 930 ms. A single 1000 ms page turn moves both
  surfaces together. A native dialog form still works if the motion scripts
  fail. Without JavaScript the markup starts directly at the portfolio.
- **Field.** [Canvas 2D](./assets/js/field.js) samples a moving wave on a
  golden-angle spiral. The focus follows the pointer with inertia. A local
  displacement bends the strokes and a press sends them outwards. No bitmap,
  WebGL, random emitter or scroll library. Cap the backing store at 2× and
  3.8 MP, and target about 60 draws/s on wide screens, 30 on narrow ones.
  Drawing stops behind the signature, off screen, on a hidden tab or when
  paused. Reduced motion draws a still; forced colors omit the canvas.
- **Type.** [Lettering](./assets/js/lettering.js) measures the actual lines of
  Syne or Noto Sans SC. Temporary, screen-reader-hidden ink follows those
  ranges. The original text stays selectable and sets the line length. Project
  letters rise through a mask, the stack stretches and the closing line comes
  together from its centre. A press opens space on the active line; a second
  row has a lower lift limit so it cannot hit the first. The flower, marker
  strokes and sparkles are inline SVGs, not part of the font or a bitmap.
- **Scroll.** [Motion](./assets/js/motion.js) samples real bounds in a single
  scheduled frame. The hero shrinks towards its lower edge while the yellow
  underline retracts and the project title opens from its top-left corner.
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
palette, independent of operating system preferences: paper → lilac (feature)
→ peach (project posters) → mint (timeline) → butter (tools) → rose (contact)
→ paper. Keep the featured artwork in its original 2:1 ratio. The signature
dialog retains the original neutral background.

### Layout invariants

Keep the project title, artwork and metadata in normal flow. The space below
the title is a grid gap, not a guessed offset. The English heading wraps at the
space; the Chinese version stays on one line. The date moves below the project
name on small screens. The technology title gets a real row between the two
groups of five; at 680 px and below it precedes the two-column list. Check the
rotated labels during the entrance, not just after the animation settles.

### Quick verification

1. Open the root without a hash. Test Enter, Escape and the avatar home link.
2. Move across the name, press on the field, pause it and switch languages.
   Check that the play label changes too. Scroll away and return.
3. Follow each navigation link, then scroll through the projects and timeline
   slowly in both directions. Verify the dates, image edges and header color.
4. Hold a letter on each row of Selected Projects, then on Tech Stack. Check
   the separation from the cover, date, arrow and tool labels at 320, 390,
   680/681, 800/801, 1024 and 1440 px. Repeat after a language change.
5. Test the OS dark preference (same colors), reduced motion and disabled
   scripts. Check there is no horizontal overflow.

### Local assets

The [fonts](./assets/fonts/) are variable WOFF2 subsets of
[Syne](https://github.com/google/fonts/tree/main/ofl/syne) and
[Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc)
under the adjacent SIL OFL licenses. The Latin file is the original site's
[Google Fonts Syne v24](https://fonts.gstatic.com/s/syne/v24/8vIH7w4qzmVxm2BL9G78HEY.woff2)
rather than a second subset of that font. When adding Chinese copy, regenerate
the subset from the source variable font with FontTools and Brotli:

```sh
pyftsubset /path/to/NotoSansSC.ttf --text-file=index.html --text-file=assets/js/main.js --flavor=woff2 --output-file=assets/fonts/noto-sans-sc.woff2
```

[Technology and social marks](./assets/icons/marks/) are local SVGs from
[Simple Icons](https://simpleicons.org/) and [Devicon](https://github.com/devicons/devicon/tree/v2.17.0/icons/java)
(Java). License files are included alongside the SVGs. Project images are
from the existing portfolio; the optimized MineSymphony cover is a derivative
of the [original artwork](./assets/images/projects/minesymphony-cover.png).
