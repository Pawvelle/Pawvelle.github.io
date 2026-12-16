// Typeset the word once. Temporary ink is positioned from the native text
// ranges so the font, selection, line length and accessible name stay intact.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    function setup(word) {
        const gather = !!word.closest(".contact-section");
        let glyphs = [], frame, release, point, size, line, stacked;

        function reset() {
            cancelAnimationFrame(frame);
            clearTimeout(release);
            word.classList.remove("is-playing", "is-setting");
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
                glyphs.push({ ink, row, x: left + rect.width / (2 * scale) });
            }
            word.append(...glyphs.map(({ ink }) => ink));
            word.classList.add("is-playing");
        }

        function respond() {
            frame = null;
            const bounds = word.getBoundingClientRect();
            const scale = bounds.width / parseFloat(getComputedStyle(word).width);
            const px = (point.clientX - bounds.left) / scale;
            const py = (point.clientY - bounds.top) / scale;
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
            for (const { ink } of glyphs) {
                ink.style.transform = "";
                ink.style.removeProperty("--pressure");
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
        if (word.closest(".intro-name")) {
            document.getElementById("splash").addEventListener("animationstart", event => {
                if (event.animationName === "leave-sheet") enter();
            });
        } else {
            word.addEventListener("typeset", enter);
            word.addEventListener("untypeset", reset);
        }
        word.addEventListener("pointermove", play);
        word.addEventListener("pointerdown", play);
        word.addEventListener("pointerup", event => {
            if (event.pointerType === "touch") release = setTimeout(settle, 115);
            else play(event);
        });
        word.addEventListener("pointerleave", event => {
            if (event.pointerType !== "touch") settle();
        });
        word.addEventListener("pointercancel", reset);
        window.addEventListener("resize", reset);
        window.addEventListener("pawvelle:language", reset);
        window.addEventListener("blur", reset);
        reduced.addEventListener("change", reset);
        document.fonts?.addEventListener("loadingdone", reset);
    }

    document.querySelectorAll("[data-letters]").forEach(setup);
})();
