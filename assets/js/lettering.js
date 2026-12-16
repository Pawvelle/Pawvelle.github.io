// Typeset the word once. Temporary ink is positioned from the native text
// ranges so the font, selection, line length and accessible name stay intact.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    // Art direction belongs to each position, not just the character: the D
    // in DREAM is a selection, the one in CODE changes to an italic cut.
    // [treatment, ink, tilt in degrees, width, height]
    const faces = {
        DREAM: [
            ["selection", "#35d782", 11, 1.19, 1.22],
            ["italic", "#ff6868", -12, 1.07, 1.25],
            ["echo", "#579eff", 9, 1.14, 1.20],
            ["solid", "#fa6bb1", -13, 1.12, 1.30],
            ["italic", "#ffbc0d", 8, .99, 1.22]
        ],
        IN: [
            ["solid", "#9065f6", -16, 1.45, 1.30],
            ["selection", "#ff7853", 12, 1.15, 1.18]
        ],
        CODE: [
            ["outline", "#9065f6", -14, 1.24, 1.20],
            ["selection", "#ff76b7", 9, 1.13, 1.13],
            ["italic", "#579eff", -9, 1.11, 1.22],
            ["echo", "#32cf87", 11, 1.09, 1.16]
        ]
    };

    function setup(word) {
        const cuts = word.closest(".intro-motto") && faces[word.textContent];
        const scatter = word.matches(".intro-caption strong");
        const gather = !!word.closest(".contact-section");
        const wordmark = word.closest(".footer-wordmark");
        let glyphs = [], frame, release, point, size, line, stacked;

        function reset() {
            cancelAnimationFrame(frame);
            clearTimeout(release);
            word.classList.remove("is-playing", "is-setting", "scatter");
            glyphs.forEach(({ ink }) => ink.remove());
            glyphs = [];
            frame = null;
        }

        function measure() {
            const text = word.firstChild;
            if (!text?.length || text.nodeType !== Node.TEXT_NODE || word.getClientRects().length !== 1) return;
            const range = document.createRange();
            const bounds = word.getBoundingClientRect();
            // The cover shrinks as it recedes. Position the ink in local units.
            const style = getComputedStyle(word);
            const scale = bounds.width / parseFloat(style.width);
            size = parseFloat(style.fontSize);
            line = parseFloat(style.lineHeight);
            stacked = bounds.height > line * scale * 1.5;
            const count = [...text.data.trim().replace(/\s/g, "")].length;
            let offset = 0;
            for (const character of text.data) {
                range.setStart(text, offset);
                offset += character.length;
                if (!character.trim()) continue;
                range.setEnd(text, offset);
                const rect = range.getBoundingClientRect();
                const ink = document.createElement("span");
                ink.className = "glyph";
                ink.setAttribute("aria-hidden", "true");
                ink.dataset.glyph = character;
                // Contact closes from the centre out; other titles read left to right.
                const order = gather ? Math.abs(2 * glyphs.length - count + 1) : glyphs.length;
                const row = Math.round((rect.top - bounds.top) / (line * scale));
                ink.style.setProperty("--i", order);
                ink.style.top = (row * line) + "px";
                const left = (rect.left - bounds.left) / scale;
                ink.style.left = left + "px";
                const right = left + rect.width / scale;
                if (cuts) {
                    const [face, color, tilt, wide, tall] = cuts[glyphs.length];
                    ink.dataset.face = face;
                    ink.style.setProperty("--pigment", color);
                    ink.style.setProperty("--tilt", tilt + "deg");
                    ink.style.setProperty("--wide", wide);
                    ink.style.setProperty("--tall", tall);
                }
                glyphs.push({ ink, row, right, x: (left + right) / 2 });
            }
            word.append(...glyphs.map(({ ink }) => ink));
            word.classList.add("is-playing");
        }

        function respond() {
            frame = null;
            if (scatter) {
                word.classList.add("scatter");
                return;
            }
            const bounds = word.getBoundingClientRect();
            const scale = bounds.width / parseFloat(getComputedStyle(word).width);
            const px = (point.clientX - bounds.left) / scale;
            const py = (point.clientY - bounds.top) / scale;
            if (cuts) {
                // Hit the original advances, not the moving outlines. Crossing
                // a serif or a rotated corner must not retrigger the effect.
                const index = glyphs.findIndex(glyph => px < glyph.right);
                const selected = index < 0 ? glyphs.length - 1 : index;
                glyphs.forEach(({ ink }, i) => {
                    ink.classList.toggle("picked", i === selected);
                    ink.classList.toggle("pressed", i === selected && !!point.buttons);
                    ink.style.setProperty("--shift", (Math.sign(i - selected) * .15) + "em");
                });
                return;
            }
            const activeRow = Math.floor(py / line);
            // Give the whole line some room on either side of the lifted ink.
            // A local push alone would just squeeze the next pair of letters.
            const close = stacked && activeRow > 0;
            const lift = close ? .05 : point.buttons ? .21 : .135;
            const expansion = close ? .055 : .15;
            for (const { ink, x, row } of glyphs) {
                const dx = (px - x) / size;
                const dy = (py - (row + .5) * line) / size;
                const pressure = row === activeRow ? Math.exp(-10 * dx * dx - 3 * dy * dy) : 0;
                // The colophon is set to the edges of the sheet. Lift its
                // letters vertically rather than pushing the line outwards.
                if (wordmark) {
                    ink.style.transform = "translateY(" + (-pressure * .075) + "em)";
                    ink.style.setProperty("--pressure", (pressure * 95) + "%");
                    continue;
                }
                const space = row === activeRow ? -Math.tanh(4 * dx) * (close ? .045 : .105) : 0;
                const y = pressure * (dy * (close ? .035 : .15) - lift);
                const angle = pressure * (dx * 42 - 7) * (close ? .48 : 1);
                ink.style.transform = 'translate(' + space + 'em, ' + y + 'em) rotate(' + angle + 'deg) scale(' + (1 + pressure * expansion) + ')';
                ink.style.setProperty("--pressure", (pressure * 100) + "%");
            }
        }

        function play(event) {
            if (reduced.matches) return;
            if (word.classList.contains("is-setting")) reset();
            clearTimeout(release);
            if (!glyphs.length) measure();
            if (!glyphs.length) return;
            point = event;
            frame ??= requestAnimationFrame(respond);
        }

        function settle() {
            if (!glyphs.length || word.classList.contains("is-setting")) return;
            cancelAnimationFrame(frame);
            frame = null;
            word.classList.remove("scatter");
            for (const { ink } of glyphs) {
                ink.style.transform = "";
                ink.style.removeProperty("--pressure");
                ink.style.removeProperty("--shift");
                ink.classList.remove("picked", "pressed");
            }
            clearTimeout(release);
            release = setTimeout(reset, 520);
        }

        function enter() {
            if (reduced.matches) return;
            reset();
            measure();
            if (!glyphs.length) return;
            word.classList.add("is-setting");
            glyphs.at(-1).ink.addEventListener("animationend", reset, { once: true });
            // Restore the native line even if a stylesheet or animation is interrupted.
            release = setTimeout(reset, 2000);
        }
        word.addEventListener("typeset", enter);
        word.addEventListener("untypeset", reset);
        word.addEventListener("pointermove", play);
        word.addEventListener("pointerdown", play);
        word.addEventListener("pointerup", event => {
            play(event);
            if (event.pointerType !== "mouse") release = setTimeout(settle, cuts || scatter || wordmark ? 430 : 115);
        });
        word.addEventListener("pointerleave", event => {
            if (event.pointerType === "mouse") settle();
        });
        word.addEventListener("pointercancel", reset);
        window.addEventListener("resize", reset);
        window.addEventListener("pawvelle:language", reset);
        window.addEventListener("blur", reset);
        reduced.addEventListener("change", reset);
        document.fonts?.addEventListener("loadingdone", reset);
    }

    document.querySelectorAll("[data-letters], .intro-caption strong").forEach(setup);
})();
