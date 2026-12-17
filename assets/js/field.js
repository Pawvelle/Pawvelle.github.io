// The three arrows move at display refresh rate. The particle field
// paints at up to 60 fps; neither layer intercepts input.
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
    let width, height, compact, home, margin, floor, captionZone;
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

    // A low-discrepancy field keeps the spacing even without visible rows.
    // Each point has a fixed resting place; a moving focus displaces the
    // whole field, so a fast sweep stretches it instead of spawning a trail.
    const points = Array.from({ length: 2200 }, (_, i) => ({
        x: (.5 + i * .754877666) % 1,
        y: (.5 + i * .569840291) % 1
    }));
    const stops = [[94, 145, 227], [149, 103, 246], [235, 119, 150], [255, 139, 79]];
    const palette = Array.from({ length: 101 }, (_, n) => {
        const t = n / 100 * (stops.length - 1);
        const k = Math.min(Math.floor(t), stops.length - 2);
        const rgb = stops[k].map((v, j) => Math.round(v + (stops[k + 1][j] - v) * (t - k)));
        return "rgb(" + rgb.join(",") + ")";
    });
    let count, radius, focus, copyTop, copyBottom;

    function draw() {
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = "round";
        const time = reduced.matches ? 0 : clock * .78;
        const pulse = press ? clock - press.time : Infinity;
        const range = radius * (1 + .07 * Math.sin(time * .94)) + focus.sweep;
        // Accentuate fast pointer sweeps without brightening the idle field.
        const scale = (compact ? .85 : 1) * (1 + .28 * focus.sweep / radius);
        for (let i = 0; i < count; i++) {
            const point = points[i];
            const x = point.x * (width + 160) - 80;
            const y = point.y * (height + 160) - 80;
            const u = x + 8 * Math.sin(y * .012 + time * .54 + i) - focus.x;
            const v = y + 8 * Math.cos(x * .011 - time * .48 + i * 3) - focus.y;
            const d = Math.sqrt(u * u + v * v) || 1;
            const t = d / range;
            const angle = Math.atan2(v, u);
            // Offset the crest around the circumference so it never reads
            // as a hard circle. The outer particles settle back to pinpoints.
            const crest = t + .09 * Math.sin(3 * angle + time * .85) + .06 * Math.sin(5 * angle - time * .63);
            const band = Math.exp(-((crest - .74) ** 2) * 9);
            const push = .24 * Math.exp(-t * t * 1.6);
            const twist = .032 * Math.sin(time * .8 + t * 5) * band;
            let px = focus.x + u * (1 + push) - v * twist;
            let py = focus.y + v * (1 + push) + u * twist;
            let wave = 0;
            if (pulse < 1) {
                const dx = px - press.x, dy = py - press.y;
                const distance = Math.hypot(dx, dy);
                wave = Math.max(0, 1 - Math.abs(distance / radius - pulse * 1.5) * 6) * (1 - pulse);
                px += dx * wave * 27 / (distance + 1);
                py += dy * wave * 27 / (distance + 1);
            }
            if (px < -6 || px > width + 6 || py < -6 || py > height + 6) continue;

            const light = Math.min(1, band * (.8 + .2 * Math.sin(i * 71 + time)) + wave);
            const hue = .38 + .36 * Math.sin(x / radius * 3 + time * .64)
                + .23 * Math.cos(y / radius * 3.7 - time * .51 + x / radius);
            const half = scale * (.08 + 1.42 * light) / d;
            ctx.strokeStyle = palette[clamp(Math.round(hue * 100), 0, 100)];
            // Feather the field behind the type, without a visible cutout.
            const edge = Math.max(Math.abs(px - width / 2) / (width * .42),
                (copyTop - py) / 90, (py - copyBottom) / 90);
            const quiet = clamp(1 - edge, 0, 1);
            ctx.globalAlpha = (.4 + .43 * light) * (1 - .52 * quiet);
            ctx.lineWidth = scale * (.82 + 1.44 * light);
            ctx.beginPath();
            ctx.moveTo(px - u * half, py - v * half);
            ctx.lineTo(px + u * half, py + v * half);
            ctx.stroke();
        }
    }

    function follow(dt) {
        const time = reduced.matches ? 0 : clock;
        // After a pause in input, drift away smoothly instead of leaving
        // the glow parked over the last control the visitor used.
        const idleX = width * (.5 + .17 * Math.sin(time * .23));
        const idleY = height * (.48 + .15 * Math.sin(time * .32 + .5));
        const influence = pointer ? clamp((5 - (time - pointer.time)) / 3, 0, 1) : 0;
        const x = pointer ? idleX + (pointer.x - idleX) * influence : idleX;
        const y = pointer ? idleY + (pointer.y - idleY) * influence : idleY;
        if (!focus || reduced.matches) focus = { x, y, sweep: 0 };
        const dx = x - focus.x, dy = y - focus.y;
        const ease = 1 - Math.exp(-4 * dt);
        focus.x += dx * ease;
        focus.y += dy * ease;
        focus.sweep += (Math.min(radius * .55, Math.hypot(dx, dy) * .72) - focus.sweep) * (1 - Math.exp(-3 * dt));
    }

    function tick(now) {
        frame = null;
        const dt = last ? Math.min(.064, (now - last) / 1000) : 0;
        last = now;
        clock += dt;
        if (!reduced.matches) {
            for (const cursor of cursors) move(cursor, dt);
        }
        follow(dt);
        if (!painted || now - painted >= 15) {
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
        copyTop = copy.offsetTop;
        copyBottom = copyTop + copy.offsetHeight;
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
            y: beside ? Math.max(floor - 72, (floor + top) / 2) : floor - clamp((floor - copyBottom) / 2, 16, 56),
            right: beside ? room : width - margin,
            top
        };
        for (const cursor of cursors) {
            // Do not strand the group over the text after rotating a phone.
            if (!pointer) cursor.placed = false;
            move(cursor, 0);
        }
        radius = clamp(Math.min(width, height) * .59, 210, 610);
        count = Math.min(points.length, Math.round((width + 160) * (height + 160) / (compact ? 920 : 1500)));
        focus = null;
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
