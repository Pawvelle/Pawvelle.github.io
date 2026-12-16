// The artwork is also the hit surface. The static SVG row remains usable
// without a network, the engine, or a running animation loop.
(() => {
    const row = document.querySelector(".shape-row");
    const contact = row.closest("section");
    const art = [...row.children];
    const script = new URL("../vendor/matter-0.20.0.min.js", document.currentScript.src);
    const quiet = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;

    const step = 1000 / 120;
    let engine, pieces, grip, frame, last, elapsed, width, height;
    let nearby = false, visible = false, inReach = false, loading = false;

    function prepare() {
        if (!nearby || quiet.matches || document.hidden) return;
        if (!window.Matter) {
            if (loading) return;
            loading = true;
            const library = document.createElement("script");
            library.src = script;
            library.onload = prepare;
            document.head.append(library);
        } else if (visible && (inReach || engine)) {
            if (!engine) build();
            play();
        }
    }

    function makeBody(index, x, y, size) {
        const { Bodies, Body } = Matter;
        const options = { friction: .46, restitution: .36, frictionAir: .008, sleepThreshold: 52 };
        if (index < 2) {
            return Bodies.rectangle(x, y, size, size, { ...options, chamfer: { radius: size * .19, quality: 8 } });
        }
        if (index < 4) {
            // Sample the same rounded corners used in the gallery backdrop.
            const path = document.getElementById("hexagon");
            const length = path.getTotalLength();
            const vertices = Array.from({ length: 48 }, (_, n) => {
                const point = path.getPointAtLength(length * n / 48);
                return { x: point.x * size / 100, y: point.y * size / 100 };
            });
            return Body.create({ ...options, position: { x, y }, vertices: Matter.Vertices.hull(vertices) });
        }
        if (index === 4) {
            const d = size * .21;
            const parts = [[-d, -d], [d, -d], [d, d], [-d, d]].map(([dx, dy]) =>
                Bodies.circle(x + dx, y + dy, size * .29, {}, 32));
            return Body.create({ ...options, parts });
        }
        return Bodies.circle(x, y, size / 2, options, 48);
    }

    function build() {
        const { Engine, Bodies, Body, Composite } = Matter;
        width = row.clientWidth;
        height = row.clientHeight;
        const large = width >= 1100;
        const size = width * (large ? .215 : width < 650 ? .283 : .182);
        engine = Engine.create({ enableSleeping: true, positionIterations: 8 });
        engine.gravity.scale = Math.max(.0013, size * .0000078);

        // Stagger the heights at release. There are no slots, springs to a
        // home position or preset angles once a piece has left the chute.
        const launch = [
            [.38, .25, -.10], [.13, .04, .14], [.87, .46, .24],
            [.45, 1.95, -.21], [.64, .03, .13], [.17, 1.56, -.1], [.72, 1.74, .16]
        ];
        const extra = large ? art[5].cloneNode(true) : null;
        if (extra) row.append(extra);
        pieces = [...row.children].map((svg, i) => {
            const [lane, delay, tilt] = launch[i];
            const span = size * [1, 1, 1.07, 1.07, 1.02, 1.08, 1.08][i];
            const body = makeBody(i, width * lane, -row.offsetTop - (delay + .6) * size, span);
            Body.setAngle(body, tilt);
            Body.setVelocity(body, { x: tilt * size * .026, y: 1 });
            Body.setAngularVelocity(body, -tilt * .042);
            svg.style.width = span + "px";
            return { body, svg, span, terminal: Math.max(18, Math.sqrt(span) * 1.7) };
        });
        const wall = { isStatic: true, friction: .62, restitution: .22 };
        const depth = height + row.offsetTop + size * 6;
        Composite.add(engine.world, [
            Bodies.rectangle(width / 2, height + size, width + size * 4, size * 2, wall),
            Bodies.rectangle(width / 2, height - depth + size, width + size * 4, size * 2, wall),
            Bodies.rectangle(-size, height - depth / 2, size * 2, depth, wall),
            Bodies.rectangle(width + size, height - depth / 2, size * 2, depth, wall),
            ...pieces.map(piece => piece.body)
        ]);
        draw();
        row.disabled = false;
    }

    function draw() {
        for (const { body, svg, span } of pieces) {
            const x = body.position.x - span / 2;
            const y = body.position.y - span / 2;
            svg.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${body.angle.toFixed(4)}rad)`;
        }
    }

    function advance(now) {
        frame = null;
        elapsed += Math.min(now - last, 50);
        last = now;
        while (elapsed >= step) {
            if (grip) {
                Matter.Sleeping.set(grip.body, false);
                // Pointer events can arrive in a batch. Feed the joint a
                // bounded displacement instead of storing a screenful of force.
                const { pointA } = grip.joint;
                const dx = grip.to.x - pointA.x;
                const dy = grip.to.y - pointA.y;
                const portion = Math.min(1, grip.piece.terminal / Math.hypot(dx, dy));
                pointA.x += dx * portion;
                pointA.y += dy * portion;
            }
            Matter.Engine.update(engine, step);
            // Collisions can transfer a fling to a different piece. Bound
            // that impulse too, so no piece can tunnel through a wall.
            for (const { body, terminal } of pieces) {
                if (body.speed > terminal) Matter.Body.setSpeed(body, terminal);
                if (body.angularSpeed > .16) Matter.Body.setAngularSpeed(body, .16);
            }
            elapsed -= step;
        }
        draw();
        if (grip || pieces.some(piece => !piece.body.isSleeping)) frame = requestAnimationFrame(advance);
    }

    function play() {
        if (frame || !engine || !visible || document.hidden) return;
        last = performance.now();
        elapsed = 0;
        frame = requestAnimationFrame(advance);
    }

    function pause() {
        release();
        cancelAnimationFrame(frame);
        frame = null;
    }

    function reset() {
        pause();
        if (!engine) return;
        row.disabled = true;
        for (const { svg } of pieces) {
            if (!art.includes(svg)) svg.remove();
            else svg.removeAttribute("style");
        }
        Matter.Engine.clear(engine);
        engine = pieces = null;
    }

    function point(event) {
        const rect = row.getBoundingClientRect();
        return {
            x: Math.min(width, Math.max(0, event.clientX - rect.left)),
            y: Math.min(height, Math.max(-row.offsetTop, event.clientY - rect.top))
        };
    }

    function toss({ body, span }, direction) {
        const impulse = Math.sqrt(span) * 1.28;
        Matter.Sleeping.set(body, false);
        Matter.Body.setVelocity(body, { x: direction * impulse * .34, y: -impulse });
        Matter.Body.setAngularVelocity(body, direction * .069);
        play();
    }

    row.addEventListener("pointerdown", event => {
        if (!engine || grip || event.button !== 0 || !event.isPrimary) return;
        const piece = pieces.find(item => item.svg === event.target.closest("svg"));
        if (!piece) return;
        const start = point(event);
        const body = piece.body;
        // Grabbing off centre transfers torque; never teleport a collider
        // through the rest of the pile or override native vertical scrolling.
        const joint = Matter.Constraint.create({
            pointA: { ...start }, bodyB: body, pointB: Matter.Vector.sub(start, body.position),
            length: 0, stiffness: .045, damping: .2
        });
        grip = { piece, body, joint, start, to: start, id: event.pointerId, moved: false };
        Matter.Composite.add(engine.world, joint);
        row.setPointerCapture(event.pointerId);
        play();
    });
    row.addEventListener("pointermove", event => {
        if (event.pointerId !== grip?.id) return;
        const to = point(event);
        grip.moved ||= Math.hypot(to.x - grip.start.x, to.y - grip.start.y) > 6;
        grip.to = to;
    });
    function release(event) {
        if (!grip || (event?.pointerId != null && grip.id !== event.pointerId)) return;
        const { piece, joint, moved, start } = grip;
        grip = null;
        Matter.Composite.remove(engine.world, joint);
        if (!moved && event?.type === "pointerup") toss(piece, start.x < width / 2 ? 1 : -1);
    }
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) row.addEventListener(type, release);
    window.addEventListener("blur", release);
    row.addEventListener("click", event => {
        if (engine && !event.detail) pieces.forEach((piece, i) => toss(piece, i % 2 ? 1 : -1));
    });

    new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        if (nearby) prepare();
        else reset();
    }, { rootMargin: "100% 0px" }).observe(contact);
    // A slow reader should see the drop, not just find a finished pile by
    // the time the links scroll into view. Once started, let it finish even
    // if the reader reverses slightly and the floor leaves the viewport.
    const stage = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.target === row) inReach = entry.isIntersecting;
            else visible = entry.isIntersecting;
        }
        if (visible) prepare();
        else pause();
    }, { rootMargin: "0px 0px 48px" });
    stage.observe(contact);
    stage.observe(row);
    new ResizeObserver(() => {
        if (engine && (width !== row.clientWidth || height !== row.clientHeight)) {
            reset();
            prepare();
        }
    }).observe(row);
    quiet.addEventListener("change", () => quiet.matches ? reset() : prepare());
    document.addEventListener("visibilitychange", () => document.hidden ? pause() : prepare());
})();
