// Keep a single typeset text node. Only the entrance and interaction need separate glyphs;
// measuring the live text preserves the original Syne kerning and Chinese metrics.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    function setup(word) {
        let glyphs = [], frame, release, point;
        let bounds, em, pageTop;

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
            pageTop = bounds.top + window.scrollY;
            em = parseFloat(getComputedStyle(word).fontSize);
            let offset = 0;
            // Read the whole line before appending any of the decorative ink.
            for (const character of text.data) {
                range.setStart(text, offset);
                offset += character.length;
                if (!character.trim()) continue;
                range.setEnd(text, offset);
                const rect = range.getBoundingClientRect();
                const ink = document.createElement("span");
                ink.className = "glyph";
                ink.ariaHidden = "true";
                ink.dataset.glyph = character;
                ink.style.setProperty("--i", glyphs.length);
                ink.style.left = (rect.left - bounds.left) + "px";
                glyphs.push({ ink, x: rect.left + rect.width / 2 });
            }
            word.append(...glyphs.map(({ ink }) => ink));
            word.classList.add("is-playing");
        }

        function respond() {
            frame = null;
            // Only the closest letters lift. Neighbours move aside just enough
            // to make room, without changing the layout or the hit area.
            const height = Math.min(1, Math.max(0, (point.pageY - pageTop) / bounds.height));
            const lift = point.buttons ? .23 : .16;
            for (const { ink, x } of glyphs) {
                const dx = (point.clientX - x) / em;
                const pressure = Math.exp(-10 * dx * dx);
                const space = -dx * .19 * Math.exp(-2 * dx * dx);
                const y = pressure * ((height - .5) * .16 - lift);
                const angle = pressure * (dx * 32 - 6);
                ink.style.transform = 'translate(' + space + 'em, ' + y + 'em) rotate(' + angle + 'deg) scale(' + (1 + pressure * .17) + ')';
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

        // Begin on the actual page turn, not on load or on direct chapter visits.
        if (word.closest(".intro-name")) {
            document.getElementById("splash").addEventListener("animationstart", (event) => {
                if (event.animationName !== "leave-sheet" || reduced.matches) return;
                measure();
                if (!glyphs.length) return;
                word.classList.add("is-setting");
                glyphs.at(-1).ink.addEventListener("animationend", reset, { once: true });
            });
        }
        word.addEventListener("pointermove", play);
        word.addEventListener("pointerdown", play);
        word.addEventListener("pointerup", (event) => {
            if (event.pointerType === "touch") release = setTimeout(settle, 115);
            else play(event);
        });
        word.addEventListener("pointerleave", (event) => {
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
