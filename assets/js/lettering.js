// Typeset the word once. Temporary ink is positioned from the native text
// ranges so the font, selection, line length and accessible name stay intact.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    // The Labs pill has two independent springs: expanding ends and a
    // brief vertical pinch. Only the backdrop changes, never the hit area.
    function liquidPill(link) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        const path = document.createElementNS(svg.namespaceURI, "path");
        svg.classList.add("pill-fill");
        svg.setAttribute("aria-hidden", "true");
        svg.append(path);
        link.prepend(svg);

        let width, height, frame, last;
        let edge = 0, speed = 0, pinch = 0, pinchSpeed = 0, target = 0;
        function draw() {
            const radius = height / 2;
            const handle = radius * .5556;
            const corner = radius - handle;
            const right = width - radius;
            const end = width - edge;
            const bend = corner + .75 * edge + .12 * pinch;
            const dip = pinch / 2;
            path.setAttribute("d", `M${edge} ${radius}
                C${edge} ${bend} ${corner} ${dip} ${radius} 0
                C${radius + handle} ${-dip} ${right - handle} ${-dip} ${right} 0
                C${right + handle} ${dip} ${end} ${bend} ${end} ${radius}
                C${end} ${height - bend} ${right + handle} ${height - dip} ${right} ${height}
                C${right - handle} ${height + dip} ${radius + handle} ${height + dip} ${radius} ${height}
                C${corner} ${height - dip} ${edge} ${height - bend} ${edge} ${radius}Z`);
        }
        function tick(now) {
            const dt = Math.min((now - last) / 1000, 1 / 30);
            last = now;
            speed += (410 * (target - edge) - (target ? 9.28 : 27.21) * speed) * dt;
            pinchSpeed += (-350 * pinch - 9.15 * pinchSpeed) * dt;
            edge += speed * dt;
            pinch += pinchSpeed * dt;
            if (Math.abs(speed) + Math.abs(pinchSpeed) < .02 && Math.abs(target - edge) + Math.abs(pinch) < .002) {
                frame = null;
                edge = target;
                pinch = speed = pinchSpeed = 0;
            } else frame = requestAnimationFrame(tick);
            draw();
        }
        function update() {
            const next = !reduced.matches && link.matches(":hover, :focus-visible") ? -width / 82 : 0;
            if (next === target) return;
            pinchSpeed += 80 * Math.sign(next - target);
            target = next;
            if (!frame) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        }
        function measure() {
            width = link.offsetWidth;
            height = link.offsetHeight;
            draw();
            update();
        }
        measure();
        new ResizeObserver(measure).observe(link);
        for (const type of ["mouseenter", "mouseleave", "focus", "blur"]) link.addEventListener(type, update);
        reduced.addEventListener("change", update);
    }

    for (const link of document.querySelectorAll(".contact-actions a")) {
        const text = link.firstChild;
        const label = document.createElement("span");
        label.className = "contact-label";
        const word = document.createElement("span");
        word.className = "contact-word";
        label.setAttribute("aria-hidden", "true");
        for (const [index, char] of [...text.textContent].entries()) {
            const letter = document.createElement("span");
            const face = document.createElement("span");
            face.textContent = char;
            letter.append(face);
            letter.dataset.char = char;
            letter.style.setProperty("--i", index);
            label.append(letter);
        }
        text.replaceWith(word);
        const original = document.createElement("span");
        original.append(text);
        word.append(original, label);
        if ("ResizeObserver" in window && matchMedia("(hover: hover)").matches) liquidPill(link);
    }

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
        const caption = word.matches(".intro-caption strong");
        const gather = !!word.closest(".contact-section");
        const wordmark = word.closest(".footer-wordmark");
        let glyphs = [], frame, release, point, size, line, stacked;
        let amplitude = 0, lastTick;

        function reset() {
            cancelAnimationFrame(frame);
            clearTimeout(release);
            word.classList.remove("is-playing", "is-setting", "is-waving");
            glyphs.forEach(({ ink }) => ink.remove());
            glyphs = [];
            amplitude = 0;
            lastTick = null;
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

        // A crest travels one letter every 125 ms. Smooth the amplitude
        // rather than restarting the phase on each pointer crossing.
        function wave(time) {
            const active = word.classList.contains("is-waving");
            const elapsed = lastTick == null ? 16 : time - lastTick;
            lastTick = time;
            amplitude += (Number(active) - amplitude) * (1 - Math.exp(-elapsed / 98));
            if (!active && amplitude < .005) return reset();
            glyphs.forEach(({ ink }, i) => {
                const y = amplitude * Math.sin(time * .0064 + i * .8);
                ink.style.transform = "translateY(" + y.toFixed(4) + "em)";
            });
            frame = requestAnimationFrame(wave);
        }

        function respond() {
            frame = null;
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
            if (caption) {
                word.classList.add("is-waving");
                frame ??= requestAnimationFrame(wave);
                return;
            }
            point = event;
            frame ??= requestAnimationFrame(respond);
        }

        function settle() {
            if (!glyphs.length || word.classList.contains("is-setting")) return;
            if (caption) {
                word.classList.remove("is-waving");
                return;
            }
            cancelAnimationFrame(frame);
            frame = null;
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
        word.addEventListener(caption ? "pointerenter" : "pointermove", play);
        word.addEventListener("pointerdown", play);
        word.addEventListener("pointerup", event => {
            play(event);
            if (event.pointerType === "mouse" || !glyphs.length) return;
            const hold = cuts || wordmark ? 430 : 115;
            release = setTimeout(settle, caption ? 1000 : hold);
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

    // Paint a second ink only inside the moving shapes. The actual heading
    // remains the sole selectable, accessible text and controls layout.
    function setupTechInk() {
        const title = document.querySelector(".tech-section h2");
        const word = title.querySelector("[data-letters]");
        const clover = document.querySelector(".tech-left svg");
        const disc = document.querySelector(".tech-right .disc");
        const [leafMask, circleMask] = document.getElementById("tech-overlap").children;
        const ink = document.createElement("span");
        ink.className = "tech-overlap";
        ink.setAttribute("aria-hidden", "true");
        title.append(ink);

        // Mirror the existing hover/entrance letters without restarting them.
        function syncLetters() {
            ink.className = "tech-overlap " + word.className;
            ink.replaceChildren(...Array.from(word.childNodes, node => node.cloneNode(true)));
        }
        syncLetters();
        new MutationObserver(changes => {
            if (changes.some(change => change.target === word)) return syncLetters();
            for (const { target } of changes) {
                const copy = ink.children[target.style.getPropertyValue("--i")];
                if (copy) copy.style.cssText = target.style.cssText;
            }
        }).observe(word, { childList: true, attributes: true, subtree: true, attributeFilter: ["class", "style"] });

        let frame, visible;
        function align() {
            const origin = title.getBoundingClientRect();
            const matrix = clover.getScreenCTM();
            const box = disc.getBoundingClientRect();
            const scale = parseFloat(getComputedStyle(disc.parentElement).scale) || 1;
            const radius = disc.offsetWidth * scale / 2;
            leafMask.setAttribute("transform", `matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e - origin.x} ${matrix.f - origin.y})`);
            circleMask.setAttribute("cx", box.x + box.width / 2 - origin.x);
            circleMask.setAttribute("cy", box.y + box.height / 2 - origin.y);
            circleMask.setAttribute("r", radius);
            if (!reduced.matches) frame = requestAnimationFrame(align);
        }
        function refresh() {
            cancelAnimationFrame(frame);
            if (visible) align();
        }
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            refresh();
        }).observe(title);
        reduced.addEventListener("change", refresh);
        if ("ResizeObserver" in window) new ResizeObserver(refresh).observe(title);
    }
    if ("IntersectionObserver" in window) setupTechInk();

    document.querySelectorAll("[data-letters], .intro-caption strong").forEach(setup);
})();
