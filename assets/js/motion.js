// Enhancements only. Static HTML, native anchors and controls do not depend on this file.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const cover = document.querySelector(".project-feature-media");
    const rail = document.querySelector(".timeline-list");
    const nodes = [...rail.children];
    const field = document.querySelector(".orbit-field");
    const markerDot = document.createElement("span");
    markerDot.className = "reading-point";
    markerDot.setAttribute("aria-hidden", "true");
    rail.append(markerDot);
    const clamp = (t) => Math.max(0, Math.min(1, t));
    let frame, observer, previousRead, previousCrop, previousRetreat;

    // Opposite arcs of the open orbit in the favicon. Short pen strokes follow
    // the same curves; batch them by ink density rather than animate individual marks.
    function drawOrbit() {
        const paths = new Map();
        for (const side of [-1, 1]) {
            for (let ring = 0; ring < 11; ring++) {
                const radius = 380 + ring * 39;
                for (let step = -13; step <= 13; step++) {
                    const angle = step * .086 + ring * .037 + .035 * Math.sin(step + ring);
                    const x = 720 + side * radius * Math.cos(angle);
                    const y = 334 + side * (.61 * radius * Math.sin(angle) - 58);
                    const edge = clamp((Math.abs(x - 720) - 280) / 130);
                    const fade = clamp(Math.min(y, 660 - y) / 136);
                    const light = .5 + .5 * Math.cos(angle * 4 - ring * .64);
                    const depth = Math.round(5 * edge * fade * (.26 + .74 * light));
                    if (!depth || x < -10 || x > 1450) continue;
                    const ink = (ring + step) % 3 ? "graphite" : side < 0 ? "blue" : step < 0 ? "ochre" : "rose";
                    const key = ink + ":" + depth;
                    const tilt = angle + .36;
                    const length = .18 * depth ** 2;
                    const dx = length * Math.cos(tilt);
                    const dy = length * Math.sin(tilt);
                    const stroke = 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + dx.toFixed(1) + ' ' + dy.toFixed(1);
                    paths.set(key, (paths.get(key) || "") + stroke);
                }
            }
        }
        for (const [key, strokes] of paths) {
            const [ink, depth] = key.split(":");
            const path = document.createElementNS(field.namespaceURI, "path");
            path.setAttribute("class", ink);
            path.setAttribute("stroke-width", .75 + .15 * depth);
            path.setAttribute("opacity", depth * (ink === "graphite" ? .09 : .15));
            path.setAttribute("d", strokes);
            field.append(path);
        }
    }
    drawOrbit();

    for (const group of document.querySelectorAll(".primary-nav, .project-rail-track, .technology-grid")) {
        [...group.children].forEach((child, i) => child.style.setProperty("--i", i % 5));
    }

    function update() {
        frame = null;
        if (reduced.matches) return;

        // Read layout before writing styles. Use actual section bounds, not a virtual scroll distance.
        const height = innerHeight;
        const project = cover.getBoundingClientRect();
        const line = rail.getBoundingClientRect();
        const marker = height * .58;
        const read = clamp((marker - line.top - 12) / (line.height - 12));
        const updateLine = read !== previousRead || (read > 0 && read < 1);
        const ahead = updateLine && nodes.map((node) => read === 0 || (read < 1 && node.getBoundingClientRect().top + 13 > marker));
        const opening = clamp((height - project.top) / Math.min(project.height, height * .78));
        const crop = (1 - opening) ** 2;
        const retreat = clamp(scrollY / (height * .65));

        if (retreat !== previousRetreat) {
            field.style.transform = 'scale(' + (1 + retreat * .17) + ')';
            field.style.opacity = 1 - retreat ** 2;
            previousRetreat = retreat;
        }
        if (crop !== previousCrop) {
            cover.style.setProperty("--crop", (crop * 5.5).toFixed(3) + "%");
            cover.style.setProperty("--zoom", (1 + crop * .055).toFixed(4));
            previousCrop = crop;
        }
        if (updateLine) {
            rail.style.setProperty("--read", read.toFixed(4));
            markerDot.style.setProperty("--point", read > 0 && read < 1 ? 1 : 0);
            markerDot.style.setProperty("--cursor", (marker - line.top) + "px");
            nodes.forEach((node, i) => node.classList.toggle("ahead", ahead[i]));
            previousRead = read;
        }
    }

    function schedule() {
        if (!reduced.matches) frame ??= requestAnimationFrame(update);
    }

    function configure() {
        observer?.disconnect();
        if (reduced.matches) {
            field.style.removeProperty("transform");
            field.style.removeProperty("opacity");
            previousRetreat = undefined;
            return;
        }
        if ("IntersectionObserver" in window) {
            observer = new IntersectionObserver((entries) => {
                for (const { target, isIntersecting } of entries) {
                    if (!isIntersecting) continue;
                    observer.unobserve(target);
                    target.classList.add("arrived");
                }
            }, { rootMargin: "0px 0px -3% 0px" });
            document.querySelectorAll("[data-reveal]:not(.arrived)").forEach((node) => observer.observe(node));
        }
        schedule();
    }

    window.addEventListener("pawvelle:language", () => {
        schedule();
        if (reduced.matches) return;
        // Animate only visible labels, never the entire document or sticky header.
        const visible = [...document.querySelectorAll("[data-i18n], [data-lang-label]")].filter((label) => {
            const rect = label.getBoundingClientRect();
            return rect.bottom > 0 && rect.top < innerHeight && rect.height > 0;
        });
        visible.forEach((label) => label.classList.add("language-change"));
    });
    document.addEventListener("animationend", ({ target, animationName }) => {
        if (animationName === "typeset") target.classList.remove("language-change");
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    document.fonts?.ready.then(schedule);
    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.querySelector("main"));
    reduced.addEventListener("change", configure);
    configure();
})();
