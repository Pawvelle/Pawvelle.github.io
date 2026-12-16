// The six shapes occupy real grid cells. Animation offsets are measured in
// cell widths, so the same trajectory works on a phone and a wide display.
(() => {
    const row = document.querySelector(".shape-row");
    const socials = document.querySelector(".contact-socials");
    const quiet = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const pieces = [...row.children].map((node, i) => ({
        node, i, x: 0, y: 0, vx: 0, vy: 0, delay: 0
    }));
    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
    let frame, previous, hand, visible = false;

    function paint(p) {
        const angle = (p.i % 2 ? -1 : 1) * Math.min(-p.y, 1) * 21 - p.x * 12;
        p.node.style.transform = 'translate(' + p.x * 100 + '%, ' + p.y * 100 + '%) rotate(' + angle + 'deg)';
    }

    // Gravity and a lossy bounce against the baseline. A damped horizontal
    // spring brings a thrown shape back to its own slot without changing order.
    function advance(p, dt) {
        if (p.delay > 0) {
            p.delay -= dt;
            return true;
        }
        p.vx += (-64 * p.x - 14 * p.vx) * dt;
        p.x += p.vx * dt;
        p.vy += 12 * dt;
        p.y += p.vy * dt;
        if (p.y >= 0 && p.vy > 0) {
            p.y = 0;
            p.vy = p.vy > .65 ? -p.vy * .32 : 0;
        }
        if (p.y || p.vy || Math.abs(p.x) > .001 || Math.abs(p.vx) > .01) return true;
        p.x = p.vx = 0;
        return false;
    }

    function tick(now) {
        const dt = previous ? Math.min(.04, (now - previous) / 1000) : 0;
        previous = now;
        frame = null;
        let moving = false;
        for (const p of pieces) {
            if (p === hand?.piece) {
                paint(p);
            } else if (p.x || p.y || p.vx || p.vy || p.delay > 0) {
                const active = advance(p, dt);
                if (!active) p.node.removeAttribute("style");
                else paint(p);
                moving ||= active;
            }
        }
        if (moving) wake();
        else previous = null;
    }
    function wake() {
        if (visible && !document.hidden && !row.disabled) frame ??= requestAnimationFrame(tick);
    }
    function reset() {
        cancelAnimationFrame(frame);
        frame = previous = hand = null;
        for (const p of pieces) {
            p.x = p.y = p.vx = p.vy = p.delay = 0;
            p.node.removeAttribute("style");
        }
        row.disabled = quiet.matches;
    }

    function enter() {
        if (row.disabled) return;
        // Keep the centre clear while the contact links are being revealed.
        // On the two-row layout the bottom row lands first.
        const size = pieces[0].node.clientWidth;
        const stacked = row.clientHeight > 1.5 * size;
        const gap = row.getBoundingClientRect().top - socials.getBoundingClientRect().bottom;
        const rise = Math.min(.76, gap / size * .72);
        const heights = stacked
            ? [rise, rise * .68, rise * .92, .55, .42, .62]
            : [1.56, .85, rise * .78, rise, 1.06, 1.68];
        for (const p of pieces) {
            p.y = -heights[p.i];
            p.delay = stacked ? .045 * (5 - p.i) : .042 * ((p.i * 5 + 2) % pieces.length);
            paint(p);
        }
        wake();
    }

    row.addEventListener("pointerdown", event => {
        if (row.disabled || hand || event.button !== 0 || !event.isPrimary) return;
        const piece = pieces.find(p => p.node === event.target.closest("svg"));
        if (!piece) return;
        const width = row.clientWidth;
        const columns = Math.round(width / piece.node.clientWidth);
        const size = width / columns;
        hand = {
            piece, id: event.pointerId, size, columns, slot: piece.i % columns,
            originX: event.clientX, originY: event.clientY, startX: piece.x, startY: piece.y,
            lift: Math.min(2, row.offsetTop / size), time: event.timeStamp, moved: false
        };
        piece.vx = piece.vy = piece.delay = 0;
        piece.node.style.zIndex = 1;
        row.setPointerCapture(hand.id);
    });
    row.addEventListener("pointermove", event => {
        if (event.pointerId !== hand?.id) return;
        const { piece, slot, columns, size } = hand;
        const dx = event.clientX - hand.originX, dy = event.clientY - hand.originY;
        if (!hand.moved && Math.hypot(dx, dy) < 5) return;
        hand.moved = true;
        const x = clamp(hand.startX + dx / size, -slot, columns - 1 - slot);
        const y = clamp(hand.startY + dy / size, -hand.lift, 0);
        const dt = Math.max(.008, (event.timeStamp - hand.time) / 1000);
        piece.vx = clamp((x - piece.x) / dt, -4, 4);
        piece.vy = clamp((y - piece.y) / dt, -4, 4);
        piece.x = x;
        piece.y = y;
        hand.time = event.timeStamp;
        wake();
    });
    function release(event) {
        if (event.pointerId !== hand?.id) return;
        const { piece, moved, time } = hand;
        if (event.timeStamp - time > 70 || event.type !== "pointerup") piece.vx = piece.vy = 0;
        if (event.type === "pointerup" && !moved) piece.vy = -3.6;
        piece.node.style.zIndex = "";
        hand = null;
        wake();
    }
    row.addEventListener("pointerup", release);
    row.addEventListener("pointercancel", release);
    row.addEventListener("lostpointercapture", release);
    row.addEventListener("click", event => {
        if (event.detail || row.disabled) return; // Keyboard or assistive technology
        for (const p of pieces) {
            p.delay = .055 * p.i;
            p.vy = -3;
        }
        wake();
    });
    quiet.addEventListener("change", reset);
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) reset();
    });
    window.addEventListener("blur", reset);
    reset();
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) enter();
            else reset();
        }).observe(row);
    } else visible = true;
})();
