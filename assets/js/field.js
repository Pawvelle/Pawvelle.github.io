// A wave travels across an open spiral of short strokes. Their positions,
// direction, length and pigment are sampled independently, in CSS pixels.
(() => {
    const canvas = document.querySelector(".orbit-field");
    const hero = canvas.parentElement;
    const toggle = hero.querySelector(".field-toggle");
    const splash = document.getElementById("splash");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const contrast = matchMedia("(forced-colors: active)");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width, height, unit, spacing, points, palette;
    let frame, last, phase = 0, retreat = 0;
    let entered = !splash.open, visible = false, paused = false;
    const focus = { x: .5, y: .48, vx: 0, vy: 0 };
    let pointer, pressure = 0, pulse = 0;
    const clamp = n => Math.max(0, Math.min(1, n));
    const ease = n => n * n * (3 - 2 * n);
    const staticMode = () => reduced.matches || contrast.matches;

    // A small lookup table makes the blue → violet → rose → apricot wash
    // continuous without allocating color strings for each stroke on every frame.
    function mixInk() {
        const stops = document.documentElement.dataset.theme === "dark"
            ? [[97, 172, 255], [117, 143, 255], [192, 135, 255], [255, 113, 158], [255, 191, 100]]
            : [[44, 113, 255], [82, 98, 252], [164, 86, 191], [255, 73, 73], [255, 169, 24]];
        palette = Array.from({ length: 65 }, (_, i) => {
            const index = Math.min(3, i >> 4);
            const t = i / 16 - index;
            return "rgb(" + stops[index].map((c, j) => Math.round(c + t * (stops[index + 1][j] - c))).join(",") + ")";
        });
    }

    function sizeField() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        // Bound both the backing store and the number of points on large displays.
        const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3800000 / (width * height)));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = "round";
        unit = Math.min(Math.max(width, height * .73), height * 1.4);
        spacing = Math.max(26, Math.sqrt(width * height / 770));
        // Golden-angle sampling keeps the dashes evenly spaced without rows or
        // random clumps. A small deterministic jitter breaks the visible spokes.
        points = [];
        const radius = Math.hypot(width / 2, height / 2) + spacing * 2;
        const count = Math.PI * (radius / spacing) ** 2;
        for (let i = 0; i < count; i++) {
            const angle = i * 2.399963;
            const r = Math.sqrt(i / Math.PI) * spacing;
            const x = width / 2 + r * Math.cos(angle) + .23 * spacing * Math.sin(i * 37);
            const y = height / 2 + r * Math.sin(angle) + .23 * spacing * Math.cos(i * 23);
            if (x < -3 * spacing || x > width + 3 * spacing || y < -3 * spacing || y > height + 3 * spacing) continue;
            points.push({ x, y, depth: .84 + .16 * Math.sin(7 * i) });
        }
        invalidate();
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        const t = phase;
        const fx = focus.x * width, fy = focus.y * height;
        const size = Math.min(1.14, Math.max(.68, spacing / 36));
        const wave = .355 + .054 * Math.sin(t * 1.43);
        const twist = .11 * Math.cos(.72 * t);
        const clearWidth = Math.min(.31 * width, 405);
        const clearHeight = Math.min(height * .31, 233);
        const action = pointer && pressure > .01;
        for (const point of points) {
            const dx = point.x - fx, dy = point.y - fy;
            const distance = Math.sqrt(dx * dx + dy * dy) + .01;
            const u = dx / distance, v = dy / distance;
            const radius = distance / unit;
            const fold = Math.sin(11 * radius - t * 2.2 + 2 * v + .8 * u);
            const offset = radius - wave - .07 * fold - .045 * (u * u - v * v);
            const swell = Math.exp(-offset * offset * 24);
            const pigment = Math.sin(2.4 * u + 2.9 * v + 3.8 * radius + .86 * t + .49 * fold);
            const flow = spacing * (fold * .62 + .89 * swell + retreat * 1.6) * point.depth;
            const cross = spacing * (.5 * Math.sin(t * 1.3 + dy / unit * 9) + .49 * v * fold);
            let x = point.x + flow * u - cross * v;
            let y = point.y + flow * v + cross * u;
            let bend = twist + .15 * fold;
            let wake = 0;
            if (action) {
                const a = x - pointer.x * width, b = y - pointer.y * height;
                const d = Math.sqrt(a * a + b * b) / spacing;
                wake = pressure * Math.exp(-d * d / 22);
                const push = wake * (1.25 + pulse * 1.8);
                x += a * push - b * wake * .46;
                y += b * push + a * wake * .46;
                bend += wake * 1.4;
            }
            if (x < -8 || x > width + 8 || y < -8 || y > height + 8) continue;

            // A soft quiet zone protects the type. The waves continue through
            // it rather than stopping at a visible rectangular mask.
            const edgeX = Math.abs(x - width / 2) / clearWidth;
            const edgeY = Math.abs(y - height * .48) / clearHeight;
            const clearance = ease(clamp((Math.sqrt(edgeX * edgeX + edgeY * edgeY) - .58) * 1.62));
            const power = (.075 + .85 * swell + .14 * fold + .50 * wake) * point.depth;
            const weight = clamp(power * (.34 + .66 * clearance));
            if (weight < .08) continue;
            const len = size * (weight * weight * 1.76 + .11);
            const ax = (u - v * bend) * len, ay = (v + u * bend) * len;
            ctx.globalAlpha = Math.min(1, weight * 1.64);
            ctx.strokeStyle = palette[Math.round(32 + 32 * pigment)];
            ctx.lineWidth = size * (.16 + 2.54 * weight);
            ctx.beginPath();
            ctx.moveTo(x - ax, y - ay);
            ctx.lineTo(x + ax, y + ay);
            ctx.stroke();
        }
    }

    function tick(now) {
        frame = null;
        const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
        const running = !paused && !staticMode();
        if (running && last && dt < 1 / (width < 700 ? 33 : 65)) {
            frame = requestAnimationFrame(tick);
            return;
        }
        last = now;
        if (running) {
            phase += dt;
            // Let a touch decay after release. A mouse can hold the lens in place.
            pressure += ((pointer?.down ? 1 : 0) - pressure) * (1 - Math.exp(-dt * 5));
            pulse *= Math.exp(-dt * 3.3);
            const targetX = .5 + Math.sin(phase * 1.06) * .22 * (1 - pressure) + (pointer ? (pointer.x - .5) * pressure * .85 : 0);
            const targetY = .48 + Math.cos(phase * .87) * .14 * (1 - pressure) + (pointer ? (pointer.y - .48) * pressure * .86 : 0);
            const drag = Math.exp(-dt * 9);
            focus.vx = (focus.vx + (targetX - focus.x) * 57 * dt) * drag;
            focus.vy = (focus.vy + (targetY - focus.y) * 57 * dt) * drag;
            focus.x += focus.vx * dt;
            focus.y += focus.vy * dt;
            retreat = Math.min(1, window.scrollY / height);
        }
        draw();
        if (running) frame = requestAnimationFrame(tick);
    }

    function invalidate() {
        if (!entered || !visible || document.hidden || contrast.matches || !points) return;
        frame ??= requestAnimationFrame(tick);
    }

    function sync() {
        cancelAnimationFrame(frame);
        frame = last = null;
        toggle.hidden = staticMode();
        if (staticMode()) {
            pointer = null;
            pressure = pulse = retreat = 0;
        }
        invalidate();
    }

    function aim(event) {
        if (paused || staticMode() || event.target.closest("button")) return;
        const box = canvas.getBoundingClientRect();
        pointer = { x: (event.clientX - box.left) / width, y: (event.clientY - box.top) / height, down: true };
        if (event.type === "pointerdown") pulse = 1;
    }
    function release() { if (pointer) pointer.down = false; }
    hero.addEventListener("pointermove", aim, { passive: true });
    hero.addEventListener("pointerdown", aim, { passive: true });
    hero.addEventListener("pointerleave", release);
    hero.addEventListener("pointercancel", release);
    hero.addEventListener("pointerup", event => { if (event.pointerType !== "mouse") release(); });
    toggle.addEventListener("click", () => {
        paused = !paused;
        toggle.classList.toggle("is-paused", paused);
        toggle.dataset.i18nAria = paused ? "motion.play" : "motion.pause";
        toggle.setAttribute("aria-label", I18N[currentLang][toggle.dataset.i18nAria]);
        release();
        sync();
    });
    function enter() { entered = true; invalidate(); }
    splash.addEventListener("animationstart", event => { if (event.animationName === "leave-sheet") enter(); });
    splash.addEventListener("close", enter);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    contrast.addEventListener("change", sync);
    new MutationObserver(() => { mixInk(); invalidate(); }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
        }).observe(hero);
    } else {
        visible = true;
        window.addEventListener("scroll", () => {
            if (visible !== (scrollY < height)) { visible = !visible; sync(); }
        }, { passive: true });
    }
    mixInk();
    sizeField();
    if ("ResizeObserver" in window) new ResizeObserver(sizeField).observe(canvas);
    else window.addEventListener("resize", sizeField);
    sync();
})();
