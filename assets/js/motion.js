// Real section bounds drive the transitions. There is no virtual scroll distance
// or hidden initial state: without this script, the page is already composed.
(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 680px)");
    const intro = document.querySelector(".intro-section");
    const portrait = document.querySelector(".about-portrait");
    const feature = document.querySelector(".feature-stage");
    const cover = document.querySelector(".project-feature-media");
    const statement = document.querySelector(".feature-statement");
    const posters = [...document.querySelectorAll(".project-rail-media")];
    const tools = document.querySelector(".tech-section");
    const rail = document.querySelector(".timeline-list");
    const nodes = [...rail.querySelectorAll(".timeline-item")];
    const dial = document.querySelector(".month-dial");
    const year = dial.querySelector(".dial-year");
    const dates = nodes.map(node => node.querySelector("time").dateTime.split("-"));
    const marker = document.createElement("span");
    marker.className = "reading-point";
    marker.setAttribute("aria-hidden", "true");
    rail.append(marker);
    dial.querySelector(".dial-reel").append(...dates.map(([, month]) => {
        const label = document.createElement("span");
        label.textContent = month;
        return label;
    }));

    for (const group of document.querySelectorAll(".primary-nav, .project-rail-track, .technology-grid, .contact-socials")) {
        [...group.children].forEach((child, i) => child.style.setProperty("--i", i % 5));
    }

    const clamp = t => Math.max(0, Math.min(1, t));
    let frame, entrance, departure, words, active;
    // Keep whitespace in the text flow. The same node remains the accessible
    // project description, including after a language switch.
    function typeset() {
        // Safari can drop spaces at visual line breaks between inline spans.
        // Build the link name from the intact, translated text before splitting.
        const card = statement.closest("a");
        const labels = [card.querySelector("h3"), card.querySelector("time"), statement];
        card.setAttribute("aria-label", labels.map(label => label.textContent).join(" · "));
        const tokens = statement.textContent.match(/\p{Script=Han}|\s+|[^\s\p{Script=Han}]+/gu);
        const pieces = tokens.map(token => {
            if (!token.trim()) return token;
            const span = document.createElement("span");
            span.textContent = token;
            return span;
        });
        statement.replaceChildren(...pieces);
        words = [...statement.children];
    }

    function set(element, key, value) {
        if (element.style.getPropertyValue(key) !== value) element.style.setProperty(key, value);
    }

    function update() {
        frame = null;
        if (reduced.matches) return;
        const h = innerHeight;
        const heroHeight = intro.offsetHeight;
        const retreat = clamp(scrollY / heroHeight);
        const photo = portrait.getBoundingClientRect();
        const nextSheet = feature.getBoundingClientRect().top;
        const image = cover.getBoundingClientRect();
        const copy = statement.getBoundingClientRect();
        const media = posters.map(node => node.getBoundingClientRect());
        const stack = tools.getBoundingClientRect();
        const line = rail.getBoundingClientRect();
        const eye = h * .55;
        const read = clamp((eye - line.top - 16) / (line.height - 16));
        const index = read === 0 ? -1 : read === 1 ? nodes.length - 1 :
            nodes.filter(node => node.getBoundingClientRect().top + 16 <= eye).length - 1;

        // Keep the shrinking copy inside its own sheet. The bottom edge must
        // never travel down into the next heading, even on short screens.
        set(intro, "--shrink", (1 - .32 * retreat).toFixed(4));
        set(intro, "--dissolve", (1 - clamp(retreat / .81) ** 2).toFixed(3));
        set(intro, "--highlight", (1 - clamp(retreat * 2)).toFixed(3));

        // Read the stable frame, not its rotating child.
        const tilt = .5 - clamp((h - photo.top) / (h + photo.height));
        set(portrait, "--turn", (tilt * 16).toFixed(2) + "deg");

        // Expand from the top left without crossing the cover below.
        const unfold = clamp((h - nextSheet) / (h * .63));
        set(feature, "--unfold", (1 - .24 * (1 - unfold) ** 2).toFixed(4));
        const opening = clamp((h - image.top) / Math.min(h * .4, image.height * .9));
        const crop = (1 - opening) ** 3;
        set(cover, "--crop", (crop * 16).toFixed(2) + "%");
        set(cover, "--zoom", (1 + crop * .19).toFixed(4));
        const progress = clamp((h * .87 - copy.top) / (h * .28 + copy.height * .52));
        words.forEach((word, i) => {
            const ink = clamp((progress * (words.length + 1) - i) * .5);
            set(word, "--fill", Math.round(56 + ink * 44) + "%");
        });
        media.forEach(({ top, height }, i) => {
            const turn = .5 - clamp((h - top) / (h + height));
            set(posters[i], "--turn", (turn * (i === 1 ? -28 : 34)).toFixed(2) + "deg");
            set(posters[i], "--float", (turn * 25).toFixed(2) + "%");
        });
        const drift = .5 - clamp((h - stack.top) / (h + stack.height));
        set(tools, "--drift", (drift * (compact.matches ? 3 : 6)).toFixed(2) + "vw");

        set(rail, "--read", read.toFixed(4));
        set(dial, "--read", read.toFixed(4));
        set(marker, "--point", read > 0 && read < 1 ? "1" : "0");
        if (read > 0 && read < 1) set(marker, "--cursor", (eye - line.top).toFixed(1) + "px");
        if (active === index) return;
        active = index;
        set(dial, "--index", String(Math.max(0, index)));
        year.textContent = dates[Math.max(0, index)][0];
        nodes.forEach((node, i) => {
            node.classList.toggle("current", i === index);
            node.classList.toggle("ahead", i > index);
        });
    }

    function schedule() {
        if (!reduced.matches) frame ??= requestAnimationFrame(update);
    }

    // Track the stationary sleeve, never the moving edges of the print.
    // A tap gets the same lift and glint without hijacking touch scrolling.
    function setupPortrait() {
        const hover = matchMedia("(any-hover: hover)");
        let pending, point, release;
        function paint() {
            pending = null;
            const box = portrait.getBoundingClientRect();
            const x = clamp((point.clientX - box.left) / box.width) * 2 - 1;
            const y = clamp((point.clientY - box.top) / box.height) * 2 - 1;
            set(portrait, "--pitch", (-y * 8).toFixed(2) + "deg");
            set(portrait, "--yaw", (x * 10).toFixed(2) + "deg");
            set(portrait, "--gleam", (x * 48).toFixed(1) + "%");
            portrait.classList.add("is-held");
        }
        function follow(event) {
            if (reduced.matches) return;
            // A tap can leave a synthetic mouse over the photo while scrolling.
            if (event.pointerType === "mouse" && !hover.matches) return;
            clearTimeout(release);
            point = event;
            pending ??= requestAnimationFrame(paint);
        }
        function rest() {
            clearTimeout(release);
            cancelAnimationFrame(pending);
            pending = null;
            portrait.classList.remove("is-held");
        }
        portrait.addEventListener("pointerenter", follow);
        portrait.addEventListener("pointermove", follow);
        portrait.addEventListener("pointerdown", follow);
        portrait.addEventListener("pointerup", event => {
            if (event.pointerType !== "mouse") release = setTimeout(rest, 780);
        });
        portrait.addEventListener("pointerleave", event => {
            if (event.pointerType === "mouse") rest();
        });
        portrait.addEventListener("pointercancel", rest);
        reduced.addEventListener("change", rest);
        window.addEventListener("blur", rest);
    }

    function setupSparkles() {
        const stars = feature.querySelector(".sparkles");
        let release;
        const rest = () => {
            clearTimeout(release);
            stars.classList.remove("twinkle");
        };
        stars.addEventListener("pointerenter", event => {
            if (!reduced.matches && event.pointerType === "mouse") stars.classList.add("twinkle");
        });
        stars.addEventListener("pointerleave", event => {
            if (event.pointerType === "mouse") rest();
        });
        stars.addEventListener("pointerdown", event => {
            if (reduced.matches || event.pointerType === "mouse") return;
            clearTimeout(release);
            stars.classList.add("twinkle");
            release = setTimeout(rest, 740);
        });
        stars.addEventListener("pointercancel", rest);
        reduced.addEventListener("change", rest);
        window.addEventListener("blur", rest);
    }

    const reveals = document.querySelectorAll("[data-reveal], .project-rail-body, .contact-socials, .month-dial");
    function configure() {
        entrance?.disconnect();
        departure?.disconnect();
        dial.hidden = reduced.matches;
        if (reduced.matches) {
            // WebKit may finish an in-flight hover after the media query
            // changes. Stop it as well as preventing new transitions.
            const shell = document.querySelector(".site-shell");
            shell.getAnimations?.({ subtree: true }).forEach(animation => animation.cancel());
            shell.querySelectorAll(".language-change").forEach(node => node.classList.remove("language-change"));
            reveals.forEach(node => node.classList.remove("arrived", "current", "ahead"));
            words.forEach(word => word.style.removeProperty("--fill"));
            active = undefined;
            return;
        }
        if ("IntersectionObserver" in window) {
            // Reset off-screen, with room for a rotating sticker or a direction
            // change. A moving edge must never restart its own entrance.
            entrance = new IntersectionObserver(entries => {
                for (const { target, isIntersecting } of entries) {
                    if (!isIntersecting || target.classList.contains("arrived")) continue;
                    target.classList.add("arrived");
                    target.querySelector("[data-letters]")?.dispatchEvent(new Event("typeset"));
                }
            });
            departure = new IntersectionObserver(entries => {
                for (const entry of entries) {
                    if (entry.isIntersecting || !entry.target.classList.contains("arrived")) continue;
                    entry.target.classList.remove("arrived");
                    entry.target.querySelector("[data-letters]")?.dispatchEvent(new Event("untypeset"));
                }
            }, { rootMargin: "120px 0px" });
            reveals.forEach(node => {
                entrance.observe(node);
                departure.observe(node);
            });
        }
        schedule();
    }

    window.addEventListener("pawvelle:language", () => {
        typeset();
        schedule();
        if (reduced.matches) return;
        const visible = [...document.querySelectorAll("[data-i18n], [data-lang-label]")].filter(label => {
            const rect = label.getBoundingClientRect();
            return rect.bottom > 0 && rect.top < innerHeight && rect.height > 0;
        });
        visible.forEach(label => label.classList.add("language-change"));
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
    setupPortrait();
    setupSparkles();
    typeset();
    configure();
})();
