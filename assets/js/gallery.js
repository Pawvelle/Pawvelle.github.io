// The four real articles stay in reading order. Only their presentation loops;
// a chapter link, a keyboard action and a swipe all use the same position.
(() => {
    const gallery = document.querySelector(".project-gallery");
    const track = gallery.querySelector(".project-rail-track");
    const items = [...track.children];
    const controls = gallery.querySelector(".gallery-controls");
    const status = controls.querySelector(".gallery-status");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const count = items.length;
    const wrap = n => n - count * Math.round(n / count);
    let position = 0, target = 0, frame, drag, ignoreClick = false;

    function layout() {
        items.forEach((item, i) => {
            const slot = wrap(i - position);
            const distance = Math.abs(slot);
            // Fade only at the far edge, where a card swaps sides.
            item.style.setProperty("--slot", slot.toFixed(4));
            item.style.setProperty("--drop", (.073 * slot * slot).toFixed(4));
            item.style.opacity = Math.min(1, Math.max(0, (1.94 - distance) * 3));
            item.style.zIndex = Math.round((2 - distance) * 10);
            item.inert = distance > 1.5;
        });
    }

    function move(next, instant = false) {
        cancelAnimationFrame(frame);
        target = next;
        const start = position;
        const duration = parseFloat(getComputedStyle(gallery).getPropertyValue("--component"));
        const since = performance.now();
        function settle(now) {
            const t = instant || reduced.matches ? 1 : Math.min(1, Math.max(0, now - since) / duration);
            position = target + (start - target) * (1 - t) ** 4;
            layout();
            if (t < 1) frame = requestAnimationFrame(settle);
            else {
                const i = ((target % count) + count) % count;
                status.textContent = (i + 1) + " / " + count + " · " + items[i].querySelector("h3").textContent;
            }
        }
        settle(since);
    }

    const select = i => move(target + wrap(i - target));
    controls.querySelectorAll("button").forEach((button, i) => {
        button.addEventListener("click", () => move(target + (i ? 1 : -1)));
    });
    gallery.addEventListener("keydown", event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const step = event.key === "ArrowLeft" ? -1 : 1;
        controls.querySelectorAll("button")[step === 1 ? 1 : 0].focus({ preventScroll: true });
        move(target + step);
    });
    items.forEach((item, i) => {
        item.addEventListener("focusin", event => {
            if (event.target.matches(":focus-visible")) select(i);
        });
    });
    document.querySelectorAll("[data-project]").forEach(link => {
        link.addEventListener("click", () => select(Number(link.dataset.project)));
    });

    track.addEventListener("dragstart", event => event.preventDefault());
    track.addEventListener("pointerdown", event => {
        if (drag || !event.isPrimary || event.button !== 0) return;
        ignoreClick = false;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch: track.offsetWidth };
    });
    track.addEventListener("pointermove", event => {
        if (event.pointerId !== drag?.id) return;
        const dx = event.clientX - drag.x;
        if (!drag.moving) {
            if (Math.abs(dx) < 7) return;
            if (Math.abs(dx) < Math.abs(event.clientY - drag.y)) {
                drag = null;
                return;
            }
            drag.moving = true;
            drag.start = position;
            ignoreClick = true;
            track.setPointerCapture(event.pointerId);
            gallery.classList.add("dragging");
        }
        cancelAnimationFrame(frame);
        position = drag.start - dx / drag.pitch;
        frame = requestAnimationFrame(layout);
    });
    function release(event) {
        if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
        if (drag.moving) {
            gallery.classList.remove("dragging");
            const offset = position - drag.start;
            move(Math.round(position + Math.sign(offset) * .28));
        }
        drag = null;
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    track.addEventListener("click", event => {
        if (ignoreClick && event.detail) {
            event.preventDefault();
            return;
        }
        const item = event.target.closest("article");
        if (item && !event.target.closest("a")) select(items.indexOf(item));
    });
    // WebKit defers images beyond the viewport even when the neighbouring
    // cards are visible. Warm the entire deck only as its chapter approaches.
    if ("IntersectionObserver" in window) {
        const preload = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            track.querySelectorAll("img").forEach(image => { image.loading = "eager"; });
            preload.disconnect();
        }, { rootMargin: "40% 0px" });
        preload.observe(gallery);
    }
    move(0, true);
    gallery.classList.add("ready");
    controls.hidden = false;
})();
