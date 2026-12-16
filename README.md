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
  when changing copy. That script also manages display preferences, navigation
  and the reading position when the language changes.
- [Layout and themes](./assets/css/homepage.css) are independent of animation.
  The original [profile image](./assets/images/avatar.webp) is served locally;
  refresh it manually if the GitHub avatar changes. The signature appears on
  the entrance and in the footer; the avatar is the navigation home link.

### Motion system

[Tokens and presets](./assets/css/motion.css) use two scales, with the compact
values active through 680 px. The navigation collapses independently at 800 px.

| Level | Wide / compact | Use |
| --- | --- | --- |
| Micro | 190 / 190 ms | Button press, color and link feedback |
| Component | 460 / 380 ms | Menu, language, timeline cards and arrows |
| Section | 740 / 580 ms | Masked titles and image reveals |
| Cinematic | 820 / 690 ms | Link orbit and closing signature |

- **Opening:** keep the original 1100 ms signature wipe after 100 ms. The
  role and button start at 760 / 930 ms. One 1000 ms page turn moves both
  surfaces together. A native dialog form still works if the motion scripts
  fail; without JavaScript the markup starts directly at the portfolio.
- **Typography:** [lettering](./assets/js/lettering.js) measures the original
  text, then overlays temporary, screen-reader-hidden glyphs for entry and
  pointer or touch feedback. Moving across the name or contact title affects
  the nearest glyphs only. The text node sets layout and retains kerning.
- **Choreography:** use the glide curve for reveals, settle for responses and
  exchange for the project arrow. Stagger content by 68 / 54 ms, letters and
  tool marks by 44 / 28 ms. [Motion enhancement](./assets/js/motion.js) groups
  the two arcs into SVG paths and reveals intersecting content once. Native
  scroll drives the arcs, 5.5% project crop and timeline at 58% viewport height.
  There is no render loop at rest or initial hidden state for page content.
- **Fallbacks:** reduced motion retains the signature, removes the page turn,
  and shows untransformed content, instant anchors and static text. Test this
  preference both on load and during a transition. Pointer-only hover effects
  do not intercept touch scrolling.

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
