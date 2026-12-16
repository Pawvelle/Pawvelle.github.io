// Three voices from the motto. The labels are real, non-interactive DOM; only
// the paper dots are painted. One clock drives the pointers and their wakes.
(() => {
    const canvas = document.querySelector(".orbit-field");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const hero = canvas.parentElement;
    const copy = hero.querySelector(".intro-copy");
    const motto = copy.querySelector("h1");
    const caption = copy.querySelector(".intro-caption");
    const button = copy.querySelector(".github-button");
    const layer = hero.querySelector(".pointer-field");
    const toggle = hero.querySelector(".field-toggle");
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const cursors = [...layer.children].map(node => {
        node.addEventListener("animationend", event => {
            if (event.animationName === "press") node.classList.remove("tapping");
        });
        return { node, color: getComputedStyle(node).getPropertyValue("--tag") };
    });
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
    const ease = n => n * n * (3 - 2 * n);
    let width, height, gap, compact, titleBottom;
    let frame, last, clock = 0, visible = false, paused = false;
    let pointer, press;

    // Keep resting positions in the margins, using the actual text and button
    // boxes. Offsets ignore entrance and scroll transforms, so routes are stable.
    function layout() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        compact = width <= 680;
        const top = copy.offsetTop;
        titleBottom = top + motto.offsetHeight;
        const action = top + button.offsetTop;
        const below = action + button.offsetHeight;
        const x = n => n * width;
        const upper = top - (compact ? 49 : 44);
        const lower = titleBottom + 46;
        const under = compact && height - below >= 130;
        const routes = [
            [[x(.13), upper], [x(.31), upper - 16], [x(.21), upper - 4]],
            [[x(.88), lower], [x(.77), action + 16], [x(.9), action + 44]],
            [[x(.16), action + 29], [x(.09), lower], [x(.25), below - 5]]
        ];
        if (under) {
            routes[0] = [[x(.19), upper], [x(.43), upper - 36], [x(.28), upper - 17]];
            routes[1] = [[x(.79), below + 39], [x(.72), below + 59], [x(.82), below + 38]];
            routes[2] = [[x(.19), below + 59], [x(.24), below + 36], [x(.13), below + 47]];
        }
        // In landscape, rest beside the wider of the two text blocks,
        // never on top of the caption, the button or the pause control.
        const pad = compact ? 35 : 51;
        const side = (width - Math.max(button.offsetWidth, caption.offsetWidth)) / 2 - pad - 6;
        const limit = height - (compact ? 90 : 112);
        cursors.forEach((cursor, i) => {
            const beside = i !== 0 && !under;
            cursor.node.hidden = i === 0 ? top < (compact ? 40 : 43) : beside && (side < pad || limit < titleBottom + 23);
            const minX = beside && i === 1 ? width - side : pad;
            const maxX = beside && i === 2 ? side : width - pad;
            cursor.path = routes[i].map(([x, y]) => [clamp(x, minX, maxX), clamp(y, 19, limit)]);
            [cursor.x, cursor.y] = cursor.path[0];
        });

        gap = clamp(Math.round(width / 16), compact ? 42 : 56, 80);
        const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3800000 / (width * height)));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        pointer = press = null;
        sync();
    }

    function move(cursor, i, dt, follow) {
        const { node, path } = cursor;
        if (node.hidden) return;
        // Glide, point, wait. Offset the three clocks rather than moving
        // every label along the same path or pointing all at once.
        const position = (clock + i * 1.13) / (3.7 + .22 * i);
        const step = Math.floor(position);
        const t = ease(clamp((position - step - .42) * 1.8, 0, 1));
        const from = path[step % path.length], to = path[(step + 1) % path.length];
        let x = from[0] + (to[0] - from[0]) * t;
        let y = from[1] + (to[1] - from[1]) * t;
        if (follow) {
            const center = clamp(pointer.x, 130, width - 130);
            const lead = clamp(pointer.y, 86, titleBottom - 42);
            x += (center + (i === 1 ? 82 : -74) - x) * follow;
            y += (lead + [-60, 26, 62][i] - y) * follow;
        }
        // Faster leader, two softer followers. Exponential damping is
        // independent of the frame rate; the cursor itself stays native.
        const catchUp = 1 - Math.exp(-dt * (10 - i * 2.25));
        cursor.x += (x - cursor.x) * catchUp;
        cursor.y += (y - cursor.y) * catchUp;
        node.style.transform = "translate3d(" + cursor.x.toFixed(1) + "px," + cursor.y.toFixed(1) + "px,0)";
        if (step !== cursor.step && step && !follow) node.classList.add("tapping");
        cursor.step = step;
        cursor.tipX = cursor.x + (i === 1 ? -1 : 1) * (compact ? 36 : 48);
        cursor.tipY = cursor.y + (i ? -1 : 1) * (compact ? 27 : 35);
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        const radius = compact ? 1.08 : 1.4;
        const range = gap * gap * 3;
        const age = pointer ? clock - pointer.time : Infinity;
        const pulse = press ? clock - press.time : Infinity;
        for (let y = (height / 2) % gap; y < height; y += gap) {
            for (let x = (width / 2) % gap; x < width; x += gap) {
                let dx = 0, dy = 0, strength = 0, color;
                if (!reduced.matches) {
                    for (const cursor of cursors) {
                        if (cursor.node.hidden) continue;
                        const u = x - cursor.tipX, v = y - cursor.tipY;
                        const influence = 1 - (u * u + v * v) / range;
                        if (influence <= 0) continue;
                        const push = influence * influence;
                        dx += u * push * .26;
                        dy += v * push * .26;
                        if (push > strength) { strength = push; color = cursor.color; }
                    }
                    if (age < 2) {
                        const u = x - pointer.x, v = y - pointer.y;
                        const d = Math.hypot(u, v);
                        const push = .43 * Math.max(0, 1 - d / (gap * 2)) ** 2 * (1 - age / 2);
                        dx += u * push;
                        dy += v * push;
                    }
                    if (pulse < 1) {
                        const u = x - press.x, v = y - press.y;
                        const d = Math.hypot(u, v);
                        const ripple = Math.max(0, 1 - Math.abs(d / gap - pulse * 4)) * Math.max(0, 1 - pulse);
                        const offset = ripple * 14 / (d + 1);
                        dx += u * offset;
                        dy += v * offset;
                    }
                }
                ctx.fillStyle = color || "#17151b";
                ctx.globalAlpha = .15 + .72 * strength;
                ctx.beginPath();
                ctx.arc(x + dx, y + dy, radius + strength * 1.15, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function tick(now) {
        frame = null;
        const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
        if (last && dt < 1 / (compact ? 33 : 65)) {
            frame = requestAnimationFrame(tick);
            return;
        }
        last = now;
        clock += dt;
        const follow = pointer && !compact && height > 480
            ? ease(clamp((2.25 - clock + pointer.time) / .95, 0, 1)) : 0;
        if (!reduced.matches) cursors.forEach((cursor, i) => move(cursor, i, dt, follow));
        draw();
        if (!paused && !reduced.matches) frame = requestAnimationFrame(tick);
    }

    function sync() {
        cancelAnimationFrame(frame);
        frame = last = null;
        toggle.hidden = layer.hidden = reduced.matches;
        if (reduced.matches) pointer = press = null;
        if (visible && !document.hidden && width) frame = requestAnimationFrame(tick);
    }

    function aim(event) {
        if (paused || reduced.matches || event.target.closest("a, button")) return;
        const box = canvas.getBoundingClientRect();
        pointer = { x: event.clientX - box.left, y: event.clientY - box.top, time: clock };
        if (event.type === "pointerdown") {
            press = pointer;
            cursors.forEach(({ node }) => node.classList.add("tapping"));
        }
    }
    hero.addEventListener("pointermove", aim, { passive: true });
    hero.addEventListener("pointerdown", aim, { passive: true });
    hero.addEventListener("pointerleave", () => { pointer = null; });
    toggle.addEventListener("click", () => {
        paused = !paused;
        layer.classList.toggle("paused", paused);
        toggle.classList.toggle("is-paused", paused);
        toggle.dataset.i18nAria = paused ? "motion.play" : "motion.pause";
        toggle.setAttribute("aria-label", I18N[currentLang][toggle.dataset.i18nAria]);
        sync();
    });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
        }).observe(hero);
    } else {
        visible = true;
    }
    layout();
    if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(layout);
        observer.observe(canvas);
        observer.observe(copy);
    } else window.addEventListener("resize", layout);
})();
