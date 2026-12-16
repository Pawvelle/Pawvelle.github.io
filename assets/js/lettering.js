// Typeset the word once. Temporary ink is positioned from the native text
// ranges so the font, selection, line length and accessible name stay intact.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    function setup(word) {
        const gather = !!word.closest(".contact-section");
        let glyphs = [], frame, release, point, em, bounds;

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
            bounds = word.getBoundingClientRect();
            // The cover shrinks as it recedes. Position the ink in local units.
            const style = getComputedStyle(word);
            const scale = bounds.width / parseFloat(style.width);
            em = parseFloat(style.fontSize) * scale;
            const line = parseFloat(style.lineHeight);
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
                const row = Math.round((rect.top - bounds.top) / line);
                ink.style.setProperty("--i", order);
                ink.style.top = (row * line) + "px";
                ink.style.left = (rect.left - bounds.left) / scale + "px";
                glyphs.push({ ink, x: rect.left + rect.width / 2, y: (row + .5) * line });
            }
            word.append(...glyphs.map(({ ink }) => ink));
            word.classList.add("is-playing");
        }

        function respond() {
            frame = null;
            const py = point.clientY - word.getBoundingClientRect().top;
            const lift = point.buttons ? .31 : .19;
            for (const { ink, x, y: center } of glyphs) {
                const dx = (point.clientX - x) / em;
                const dy = (py - center) / em;
                const pressure = Math.exp(-9 * dx * dx - 2.75 * dy * dy);
                const space = -dx * .28 * Math.exp(-2 * dx * dx - 3 * dy * dy);
                const y = pressure * (dy * .19 - lift);
                const angle = pressure * (dx * 42 - 7);
                ink.style.transform = 'translate(' + space + 'em, ' + y + 'em) rotate(' + angle + 'deg) scale(' + (1 + pressure * .22) + ')';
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
