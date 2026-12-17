// Falling elements: the Labs physics and interaction model, with the site's
// static SVG fallback, keyboard activation and native vertical touch scrolling.
(() => {
    const row = document.querySelector(".shape-row");
    const fallback = [...row.children];
    const vendor = new URL("../vendor/", document.currentScript.src);
    const quiet = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const hover = matchMedia("(hover: hover)");
    if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;

    const smooth = t => t * t * (3 - 2 * t);

    // Both hexagons use the same outline at every viewport size. Sample it
    // once, in small idle batches, so scrolling into Contact needn't do it.
    const hexagon = document.getElementById("hexagon");
    const outline = [];
    let pathLength;
    function sampleOutline(deadline) {
        pathLength ??= hexagon.getTotalLength();
        while (outline.length < 48) {
            if (deadline && deadline.timeRemaining() < 1) {
                requestIdleCallback(sampleOutline);
                return;
            }
            outline.push(hexagon.getPointAtLength(pathLength * outline.length / 48));
        }
    }
    if (!quiet.matches && "requestIdleCallback" in window) requestIdleCallback(sampleOutline);

    function makeBody(index, x, y, size) {
        const { Bodies, Body } = Matter;
        const options = { friction: .618, frictionStatic: .986, frictionAir: .011, restitution: .34, density: .01 };
        if (index < 2) {
            return Bodies.rectangle(x, y, size, size, { ...options, chamfer: { radius: size * .19, quality: 8 } });
        }
        if (index < 4) {
            sampleOutline();
            const vertices = outline.map(({ x, y }) => ({ x: x * size / 100, y: y * size / 100 }));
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

    function spawn(width) {
        const { Body } = Matter;
        // Retain the portfolio's SVGs, width breakpoints and drop lanes.
        const large = width >= 1100;
        const size = width * (large ? .207 : width < 650 ? .283 : .182);
        const launch = [
            [.38, .25, -.10], [.13, .04, .14], [.87, .46, .24],
            [.45, 1.95, -.21], [.64, .03, .13], [.17, 1.56, -.1], [.72, 1.74, .16]
        ];
        const art = large ? [...fallback, fallback[5]] : fallback;
        return art.map((original, i) => {
            const svg = original.cloneNode(true);
            const [lane, delay, tilt] = launch[i];
            const span = size * [1, 1, 1.16, 1.16, 1.06, 1.1, 1.1][i];
            // Start near the shape row while keeping the original spacing between pieces.
            const body = makeBody(i, width * lane, (.35 - delay) * size, span);
            Body.setAngle(body, tilt);
            Body.setVelocity(body, { x: tilt * size * .026, y: 1 });
            Body.setAngularVelocity(body, -tilt * .042);
            svg.style.width = span + "px";
            svg.style.setProperty("--i", i);
            const type = ["square", "square", "hexagon", "hexagon", "clover", "circle", "circle"][i];
            return { body, svg, half: span / 2, type };
        });
    }

    function draw(pieces) {
        for (const { body, svg, half } of pieces) {
            const { x, y } = body.position;
            svg.style.transform = `translate(${x - half}px,${y - half}px) rotate(${body.angle}rad)`;
        }
    }

    function simulate(width, height) {
        const { Engine, Runner, Bodies, Body, Composite, Events, Vertices } = Matter;
        const engine = Engine.create({ positionIterations: 10, velocityIterations: 10 });
        const runner = Runner.create({ delta: 1000 / 180 });
        const pieces = spawn(width);
        const wall = { isStatic: true };
        const ceiling = row.offsetTop + width * 1.5;
        Composite.add(engine.world, [
            Bodies.rectangle(width / 2, height + 250, width + 1000, 500, { ...wall, friction: .95, frictionStatic: 1 }),
            Bodies.rectangle(width / 2, -ceiling - 250, width + 1000, 500, wall),
            Bodies.rectangle(-250, (height - ceiling) / 2, 500, height + ceiling + 500, wall),
            Bodies.rectangle(width + 250, (height - ceiling) / 2, 500, height + ceiling + 500, wall),
            ...pieces.map(piece => piece.body)
        ]);
        row.replaceChildren(...pieces.map(piece => piece.svg));
        row.disabled = false;
        for (const piece of pieces) piece.color = getComputedStyle(piece.svg).fill;
        draw(pieces);
        const controller = new AbortController();
        const listen = (target, event, fn) => target.addEventListener(event, fn, { signal: controller.signal });
        const timers = new Set();
        function later(fn, delay) {
            const id = setTimeout(() => { timers.delete(id); fn(); }, delay);
            timers.add(id);
            return id;
        }

        // Use Matter's drag joint, but feed it pointer events rather than
        // Matter.Mouse's wheel and touch handlers, which consume page gestures.
        const mouse = { position: { x: 0, y: 0 }, button: -1, sourceEvents: {} };
        const drag = Matter.MouseConstraint.create(engine, {
            mouse, constraint: { stiffness: .055, damping: .618, render: { visible: false } }
        });
        Composite.add(engine.world, drag);
        let inside = false, pressed, previous;
        function track(event) {
            if (!event.isPrimary) return;
            const box = row.getBoundingClientRect();
            mouse.position.x = event.clientX - box.left;
            mouse.position.y = event.clientY - box.top;
            inside = event.pointerType === "mouse" && hover.matches;
            if (pressed && Matter.Vector.magnitude(Matter.Vector.sub(pressed, mouse.position)) > 6) pressed.moved = true;
        }
        listen(row, "pointerenter", track);
        listen(row, "pointermove", track);
        listen(row, "pointerleave", () => { inside = false; });
        listen(row, "pointerdown", event => {
            if (!event.isPrimary || event.button !== 0) return;
            track(event);
            const piece = pieces.find(p => p.svg === event.target.closest("svg"));
            if (!piece) return;
            pressed = { ...mouse.position, piece, id: event.pointerId };
            mouse.button = 0;
            row.setPointerCapture(event.pointerId);
        });
        function release(event) {
            if (event.pointerId != null && event.pointerId !== pressed?.id) return;
            if (pressed && !pressed.moved && event.type === "pointerup") kick(pressed.piece.body, 6.5);
            pressed = null;
            mouse.button = -1;
        }
        for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) listen(row, type, release);
        listen(window, "blur", event => { inside = false; release(event); });
        listen(row, "click", event => {
            if (!event.detail) pieces.forEach(p => kick(p.body, 6.5));
        });

        function kick(body, strength) {
            const spread = Math.random() < .18 ? 1.2 : .15;
            const angle = (Math.random() * 2 - 1) * spread;
            const vx = Math.sin(angle) * strength;
            Body.setVelocity(body, {
                x: vx > 0 ? Math.max(body.velocity.x, vx) : Math.min(body.velocity.x, vx),
                y: Math.min(body.velocity.y, -Math.cos(angle) * strength)
            });
            const spin = (Math.random() < .5 ? -1 : 1) * .09 * strength / 9.75;
            Body.setAngularVelocity(body, spin);
            later(() => Body.setAngularVelocity(body, -spin * .6), 90);
            later(() => Body.setAngularVelocity(body, spin * .36), 180);
        }

        // The 80px proximity zone is measured from the centre, NOT from
        // the outline. Crossing a large shape's edge gives only 40% lift.
        Events.on(engine, "beforeUpdate", () => {
            const cursor = mouse.position;
            const speed = previous ? Math.hypot(cursor.x - previous.x, cursor.y - previous.y) : 0;
            previous = inside && !drag.body ? { ...cursor } : null;
            if (drag.body) {
                const body = drag.body;
                const delta = Math.hypot(cursor.x - lastDrag.x, cursor.y - lastDrag.y);
                if (delta < 1 && body.speed > .5) Body.setVelocity(body, Matter.Vector.mult(body.velocity, .6));
                else if (body.speed > 8) Body.setSpeed(body, 8);
            }
            Object.assign(lastDrag, cursor);
            for (const piece of pieces) {
                if (!previous || pendingGroups.has(piece.type)) {
                    piece.over = piece.near = false;
                    continue;
                }
                const { body, half } = piece;
                const radius = Math.hypot(cursor.x - body.position.x, cursor.y - body.position.y);
                const over = Vertices.contains(body.vertices, cursor);
                const near = !over && radius < 80;
                if (over && !piece.over) {
                    kick(body, 9.75 * (1 - .6 * smooth(Math.min(radius / half, 1))));
                } else if (near && !piece.near && speed >= 2.5) {
                    kick(body, 4.5 * smooth(1 - radius / 80) * Math.min(speed / 8, 1));
                }
                piece.over = over;
                piece.near = near;
            }
        });
        const lastDrag = { x: 0, y: 0 };

        // Each multicolour type in this deck occurs exactly twice. Once
        // every pair is touching, bounce and swap their colours in turn.
        const groups = new Map();
        for (const piece of pieces) {
            if (!groups.has(piece.type)) groups.set(piece.type, []);
            groups.get(piece.type).push(piece);
        }
        for (const [type, pair] of groups) {
            if (new Set(pair.map(p => p.color)).size < 2) groups.delete(type);
        }
        const pendingGroups = new Set();
        const together = () => [...groups.values()].every(pair => pair.touching);
        function armGroups() {
            if (drag.body || !together()) return;
            for (const [type, pair] of groups) {
                if (pendingGroups.has(type)) continue;
                pendingGroups.add(type);
                later(() => {
                    pendingGroups.delete(type);
                    if (drag.body || !together() || !running) return;
                    for (const { body } of pair) Body.setVelocity(body, { x: body.velocity.x, y: body.velocity.y - 6.5 });
                    later(() => {
                        const [a, b] = pair;
                        [a.color, b.color] = [b.color, a.color];
                        a.svg.style.fill = a.color;
                        b.svg.style.fill = b.color;
                    }, 180);
                    armGroups();
                }, 600 + Math.random() * 1200);
            }
        }
        Events.on(drag, "enddrag", armGroups);
        Events.on(engine, "collisionStart collisionEnd", event => {
            for (const { bodyA, bodyB } of event.pairs) {
                for (const pair of groups.values()) {
                    if (!pair.every(p => p.body === bodyA.parent || p.body === bodyB.parent)) continue;
                    if (pair.end) {
                        clearTimeout(pair.end);
                        timers.delete(pair.end);
                    }
                    if (event.name === "collisionStart") {
                        pair.touching = true;
                        armGroups();
                    } else pair.end = later(() => { pair.touching = false; }, 120);
                }
            }
        });

        // Motion of the window moves the pile; scrolling only nudges
        // bodies resting on the floor, and only during acceleration.
        function inertia(scroll) {
            let prev, dx = 0, dy = 0;
            const deadzone = scroll ? 1 : 3;
            const axis = (v, last) => {
                const a = v - last;
                if (scroll && Math.sign(a) !== Math.sign(v)) return 0;
                return -Math.sign(a) * Math.max(0, Math.abs(a) - deadzone) * (scroll ? .7 : .5);
            };
            return (x, y, active) => {
                const vx = prev ? x - prev.x : 0, vy = prev ? y - prev.y : 0;
                prev = { x, y };
                if (!active || Math.max(Math.abs(vx), Math.abs(vy)) > (scroll ? 1200 : 250)) {
                    dx = dy = 0;
                    return;
                }
                const ax = axis(vx, dx), ay = axis(vy, dy);
                dx = vx;
                dy = vy;
                if (!ax && !ay) return;
                const factor = Math.min(1, (scroll ? 20 : 9) / Math.hypot(ax, ay));
                for (const { body } of pieces) {
                    const resting = body.bounds.max.y >= height - 6 && Math.abs(body.velocity.y) < .8;
                    if (body === drag.body || (scroll && !resting)) continue;
                    let lift = ay * factor;
                    if (scroll) lift = Math.max(-10, Math.min(10, body.velocity.y + lift * (lift > 0 ? .25 : 1))) - body.velocity.y;
                    Body.setVelocity(body, { x: body.velocity.x + ax * factor * (resting ? .35 : 1), y: body.velocity.y + lift });
                }
            };
        }
        const windowMotion = inertia(false), scrollMotion = inertia(true);
        let running = false;
        Events.on(runner, "beforeTick", () => {
            if (!hover.matches) return;
            windowMotion(screenX, screenY, true);
            const rect = row.getBoundingClientRect();
            scrollMotion(scrollX, scrollY, rect.top <= innerHeight && rect.bottom >= 0);
        });
        Events.on(runner, "afterTick", () => draw(pieces));
        function run(active) {
            if (active === running) return;
            running = active;
            if (active) {
                Runner.run(runner, engine);
                armGroups();
            } else {
                inside = false;
                mouse.button = -1;
                Runner.stop(runner);
            }
        }
        return { run, dispose() {
            run(false);
            controller.abort();
            timers.forEach(clearTimeout);
            Composite.clear(engine.world, false);
            Engine.clear(engine);
            row.disabled = true;
            row.replaceChildren(...fallback);
        } };
    }

    let simulation, loading, nearby = false, width, height;
    function load(file) {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = new URL(file, vendor);
            script.onload = resolve;
            script.onerror = reject;
            document.head.append(script);
        });
    }
    function update() {
        if (simulation && (quiet.matches || width !== row.clientWidth || height !== row.clientHeight)) {
            simulation.dispose();
            simulation = null;
        }
        if (simulation) return simulation.run(nearby && !document.hidden);
        if (!nearby || quiet.matches || document.hidden || !row.clientWidth || !row.clientHeight) return;
        if (!window.Matter) {
            loading ??= load("matter-0.20.0.min.js")
                .then(update, () => { loading = null; });
            return;
        }
        width = row.clientWidth;
        height = row.clientHeight;
        simulation = simulate(width, height);
        simulation.run(true);
    }
    new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        update();
    }, { rootMargin: "0px 0px 50% 0px" }).observe(row);
    new ResizeObserver(update).observe(row);
    quiet.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
})();
