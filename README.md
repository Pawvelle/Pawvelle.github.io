# Pawvelle

**A quiet personal index for code, AI, and learning.**

Static bilingual portfolio. No build step or runtime dependencies.
From the repository root, run:

```sh
python3 -m http.server 4175 --bind 127.0.0.1
```

Open [localhost:4175](http://127.0.0.1:4175/). Keep relative asset URLs so the
same files work on GitHub Pages. The [archive](./legacy/) is independent.

### Editing the page

- [HTML](./index.html) contains real links, dimensions for all images and the
  English fallback. Edit both dictionaries in [main.js](./assets/js/main.js)
  when changing copy. That script also manages display preferences, navigation
  and the reading position when the language changes.
- [Layout and themes](./assets/css/homepage.css) are independent of animation.
  The original [profile image](./assets/images/avatar.webp) is served locally;
  refresh it manually if the GitHub avatar changes. The signature belongs in
  the footer, not in the navigation.
- [Motion tokens and presets](./assets/css/motion.css) define four durations
  (micro, component, section, cinematic), two stagger intervals and their
  compact variants. Hover transforms are limited to fine pointers.
- [Motion enhancement](./assets/js/motion.js) adds one-shot reveals to
  `data-reveal` elements, and updates the project crop and timeline progress
  using native document scroll. Do not hide content before intersection.
  Reduced motion leaves the full image, timeline and native links intact.

### Local assets

The [fonts](./assets/fonts/) are variable WOFF2 subsets of
[Syne](https://github.com/google/fonts/tree/main/ofl/syne) and
[Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc)
under the adjacent SIL OFL licenses. When adding Chinese copy, regenerate
the subset from the source variable font with FontTools and Brotli:

```sh
pyftsubset /path/to/NotoSansSC.ttf --text-file=index.html --text-file=assets/js/main.js --flavor=woff2 --output-file=assets/fonts/noto-sans-sc.woff2
```

[Technology and social marks](./assets/icons/marks/) are local SVGs from
[Simple Icons](https://simpleicons.org/) and [Devicon](https://github.com/devicons/devicon/tree/v2.17.0/icons/java)
(Java). License files are included alongside the SVGs. Project images are
from the existing portfolio; the optimized MineSymphony cover is a derivative
of the [original artwork](./assets/images/projects/minesymphony-cover.png).
