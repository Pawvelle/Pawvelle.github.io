// Enhancements only. Static HTML, native anchors and controls do not depend on this file.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const cover = document.querySelector(".project-feature-media");
    const rail = document.querySelector(".timeline-list");
    const nodes = [...rail.children];
    const clamp = (t) => Math.max(0, Math.min(1, t));
    let frame, observer, previousRead, previousCrop;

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
        const read = clamp((marker - line.top) / line.height);
        const updateLine = read !== previousRead || (read > 0 && read < 1);
        const ahead = updateLine && nodes.map((node) => read === 0 || (read < 1 && node.getBoundingClientRect().top + 13 > marker));
        const opening = clamp((height - project.top) / Math.min(project.height, height * .78));
        const crop = (1 - opening) ** 2;

        if (crop !== previousCrop) {
            cover.style.setProperty("--crop", (crop * 14).toFixed(3) + "%");
            cover.style.setProperty("--zoom", (1 + crop * .055).toFixed(4));
            previousCrop = crop;
        }
        if (updateLine) {
            rail.style.setProperty("--read", read.toFixed(4));
            nodes.forEach((node, i) => node.classList.toggle("ahead", ahead[i]));
            previousRead = read;
        }
    }

    function schedule() {
        if (!reduced.matches) frame ??= requestAnimationFrame(update);
    }

    function configure() {
        observer?.disconnect();
        if (reduced.matches) return;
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
