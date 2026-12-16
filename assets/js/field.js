// The three arrows move at display refresh rate. The much quieter paper grid
// is a separate, lower-frequency paint; neither layer intercepts input.
(() => {
    const canvas = document.querySelector(".orbit-field");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const hero = canvas.parentElement;
    const copy = hero.querySelector(".intro-copy");
    const motto = copy.querySelector(".intro-motto");
    const caption = copy.querySelector(".intro-caption");
    const github = copy.querySelector(".github-button");
    const layer = hero.querySelector(".pointer-field");
    const toggle = hero.querySelector(".field-toggle");
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const cursors = [...layer.children].map((node, i) => {
        node.addEventListener("animationend", event => {
            if (event.animationName === "press") node.classList.remove("tapping");
        });
        return {
            node, phase: i * 2 * Math.PI / 3, spring: [1.05, 1.38, 1.65][i],
            x: 0, y: 0, vx: 0, vy: 0
        };
    });
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
    let width, height, gap, compact, home, margin, floor, captionZone;
    let frame, last, painted, clock = 0, visible = false, paused = false;
    let pointer, press;

    // Each arrow aims a little off the pointer, in a slowly turning cluster.
    // The target keeps moving when the hand stops. It never times out or
    // jumps back to a predetermined corner.
    function move(cursor, dt) {
        const target = pointer || home;
        const angle = cursor.phase + clock * .64 + .23 * Math.sin(clock * .81 + cursor.phase);
        const radius = (compact ? 41 : 66) * (1 + .14 * Math.sin(clock + cursor.phase));
        const x = clamp(target.x + Math.cos(angle) * radius, 12, pointer ? width - margin : home.right);
        const y = clamp(target.y + Math.sin(angle) * radius * .8, pointer ? 8 : home.top, floor);

        // Damped second-order motion in seconds. Preserve velocity through
        // reversals; a new pointer event only updates the destination.
        if (!cursor.placed) {
            cursor.x = x;
            cursor.y = y;
            cursor.placed = true;
        }
        cursor.vx += ((x - cursor.x) * cursor.spring - 1.78 * cursor.vx) * dt;
        cursor.vy += ((y - cursor.y) * cursor.spring - 1.78 * cursor.vy) * dt;
        cursor.x = clamp(cursor.x + cursor.vx * dt, 12, width - margin);
        cursor.y = clamp(cursor.y + cursor.vy * dt, 8, floor);
        // Let labels pass behind the small type without steering their orbit.
        const behind = !!pointer && cursor.x > captionZone.left && cursor.x < captionZone.right
            && cursor.y > captionZone.top && cursor.y < captionZone.bottom;
        if (behind !== cursor.behind) {
            cursor.behind = behind;
            cursor.node.classList.toggle("behind-caption", behind);
        }
        cursor.node.style.transform = "translate3d(" + cursor.x.toFixed(2) + "px," + cursor.y.toFixed(2) + "px,0)";
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        const radius = compact ? 1.08 : 1.4;
        const pulse = press ? clock - press.time : Infinity;
        const range = gap * gap * 2;
        ctx.fillStyle = "#17151b";
        ctx.globalAlpha = .15;
        ctx.beginPath();
        for (let y = (height / 2) % gap; y < height; y += gap) {
            for (let x = (width / 2) % gap; x < width; x += gap) {
                let dx = 0, dy = 0;
                if (!reduced.matches) {
                    for (const cursor of cursors) {
                        const u = x - cursor.x, v = y - cursor.y;
                        const influence = 1 - (u * u + v * v) / range;
                        if (influence <= 0) continue;
                        const push = influence * influence * .14;
                        dx += u * push;
                        dy += v * push;
                    }
                    if (pulse < 1) {
                        const u = x - press.x, v = y - press.y;
                        const d = Math.hypot(u, v);
                        const wave = Math.max(0, 1 - Math.abs(d / gap - pulse * 4)) * (1 - pulse);
                        const push = wave * 14 / (d + 1);
                        dx += u * push;
                        dy += v * push;
                    }
                }
                ctx.moveTo(x + dx + radius, y + dy);
                ctx.arc(x + dx, y + dy, radius, 0, Math.PI * 2);
            }
        }
        ctx.fill();
    }

    function tick(now) {
        frame = null;
        const dt = last ? Math.min(.064, (now - last) / 1000) : 0;
        last = now;
        clock += dt;
        if (!reduced.matches) {
            for (const cursor of cursors) move(cursor, dt);
        }
        if (!painted || now - painted >= 32) {
            draw();
            painted = now;
        }
        if (!paused && !reduced.matches) frame = requestAnimationFrame(tick);
    }

    function sync() {
        cancelAnimationFrame(frame);
        frame = last = painted = null;
        toggle.hidden = layer.hidden = reduced.matches;
        if (reduced.matches) pointer = press = null;
        if (visible && !document.hidden && width) frame = requestAnimationFrame(tick);
    }

    function layout() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        compact = width <= 680;
        margin = compact ? 87 : 105;
        const arc = parseFloat(getComputedStyle(hero, "::after").height);
        floor = height - arc - (compact ? 50 : 64);
        const below = copy.offsetTop + copy.offsetHeight;
        // Include the arrow, name tag and the wave's travel in the bounds.
        const captionTop = copy.offsetTop + caption.offsetTop;
        captionZone = {
            left: caption.offsetLeft - margin,
            right: caption.offsetLeft + caption.offsetWidth + 8,
            top: captionTop - (compact ? 50 : 64) - caption.offsetHeight / 2,
            bottom: captionTop + 1.5 * caption.offsetHeight
        };
        // Short captions leave more horizontal room than the title does.
        // Keep the idle orbit below the title, or below the CTA on portrait phones.
        const beside = !compact || height < 400;
        const above = beside ? motto : github;
        const top = copy.offsetTop + above.offsetTop + above.offsetHeight + 8;
        const room = Math.max(12, Math.min(caption.offsetLeft, github.offsetLeft) - margin);
        home = {
            x: beside ? Math.min(width * .145, room * .56) : width * .22,
            y: beside ? Math.max(floor - 72, (floor + top) / 2) : floor - clamp((floor - below) / 2, 16, 56),
            right: beside ? room : width - margin,
            top
        };
        for (const cursor of cursors) {
            // Do not strand the group over the text after rotating a phone.
            if (!pointer) cursor.placed = false;
            move(cursor, 0);
        }
        gap = clamp(Math.round(width / 16), compact ? 42 : 56, 80);
        const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3800000 / (width * height)));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sync();
    }

    function aim(event) {
        if (paused || reduced.matches) return;
        const box = canvas.getBoundingClientRect();
        const point = { x: event.clientX - box.left, y: event.clientY - box.top, time: clock };
        // A finger has no hover position. Give taps a wave, not a persistent
        // destination that would obscure the next line of text.
        if (event.pointerType !== "touch") pointer = point;
        if (event.type === "pointerdown" && !event.target.closest("a, button")) {
            press = point;
            cursors.forEach(({ node }) => node.classList.add("tapping"));
        }
    }
    hero.addEventListener("pointermove", aim, { passive: true });
    hero.addEventListener("pointerdown", aim, { passive: true });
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
        observer.observe(caption);
        observer.observe(github);
    } else window.addEventListener("resize", layout);
})();
