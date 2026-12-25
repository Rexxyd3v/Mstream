import { recordMovieInterest } from "./recommendations.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export function renderSpotlight(items, container, type = "movie") {
    if (!container) return;
    const movies = items.filter(item => item.backdrop_path && item.id).slice(0, 6);
    if (!movies.length) return;
    container.replaceChildren();
    container.className = "movie-spotlight";
    container.setAttribute("aria-roledescription", "carousel");
    container.setAttribute("aria-label", type === "tv" ? "Featured series" : "Featured movies");
    const track = document.createElement("div");
    track.className = "spotlight-track";
    const dots = document.createElement("div");
    dots.className = "spotlight-dots";
    dots.setAttribute("aria-label", "Choose featured title");
    const slides = [];
    const dotButtons = [];
    const status = document.createElement("span");
    status.className = "slides-sr-only";
    status.setAttribute("aria-live", "polite");
    movies.forEach((movie, index) => {
        const title = movie.title || movie.name || "Untitled";
        const slide = document.createElement("article");
        slide.className = "spotlight-slide";
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", `${index + 1} of ${movies.length}: ${title}`);
        const image = document.createElement("img");
        image.className = "spotlight-backdrop";
        image.src = `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`;
        image.alt = "";
        image.loading = index === 0 ? "eager" : "lazy";
        if (index === 0) image.fetchPriority = "high";
        const copy = document.createElement("div");
        copy.className = "spotlight-copy";
        const eyebrow = document.createElement("p");
        eyebrow.className = "spotlight-eyebrow";
        const year = (movie.release_date || movie.first_air_date || "").slice(0, 4);
        const typeLabel = type === "tv" ? "TV SERIES" : "MOVIE";
        eyebrow.textContent = [`#${index + 1} FEATURED`, typeLabel, year].filter(Boolean).join("  •  ");
        const heading = document.createElement(index === 0 ? "h1" : "h2");
        heading.textContent = title;
        const meta = document.createElement("div");
        meta.className = "spotlight-meta";
        if (movie.vote_average) {
            const ratingChip = document.createElement("span");
            ratingChip.className = "spotlight-chip spotlight-chip-rating";
            ratingChip.textContent = `★ ${movie.vote_average.toFixed(1)}`;
            meta.append(ratingChip);
        }
        const kindChip = document.createElement("span");
        kindChip.className = "spotlight-chip";
        kindChip.textContent = type === "tv" ? "Series" : "Film";
        meta.append(kindChip);
        if (year) {
            const yearChip = document.createElement("span");
            yearChip.className = "spotlight-chip";
            yearChip.textContent = year;
            meta.append(yearChip);
        }
        const overview = document.createElement("p");
        overview.className = "spotlight-overview";
        overview.textContent = movie.overview || "Discover your next favorite story.";
        const actions = document.createElement("div");
        actions.className = "spotlight-actions";
        const link = document.createElement("a");
        link.className = "spotlight-watch";
        link.href = `./details.html?id=${movie.id}&type=${type}`;
        link.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>Watch now</span>`;
        link.addEventListener("click", () => recordMovieInterest(movie));
        const infoLink = document.createElement("a");
        infoLink.className = "spotlight-info";
        infoLink.href = `./details.html?id=${movie.id}&type=${type}`;
        infoLink.textContent = "More info";
        infoLink.addEventListener("click", () => recordMovieInterest(movie));
        actions.append(link, infoLink);
        copy.append(eyebrow, heading, meta, overview, actions);
        slide.append(image, copy);
        track.append(slide);
        slides.push(slide);
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Show ${title}`);
        dot.addEventListener("click", () => go(index, true));
        dots.append(dot);
        dotButtons.push(dot);
    });
    let active = 0;
    let timer;
    let paused = false;
    let hovering = false;
    let focused = false;
    const controls = document.createElement("div");
    controls.className = "spotlight-controls";
    function button(label, text, handler) {
        const element = document.createElement("button");
        element.type = "button";
        element.setAttribute("aria-label", label);
        element.textContent = text;
        element.addEventListener("click", handler);
        return element;
    }
    const previous = button("Previous featured title", "←", () => go(active - 1, true));
    const next = button("Next featured title", "→", () => go(active + 1, true));
    const pause = button("Pause slideshow", "Pause", () => {
        paused = !paused;
        updatePause();
        schedule();
    });
    function updatePause() {
        pause.disabled = false;
        pause.textContent = paused ? "Play" : "Pause";
        pause.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    }
    function schedule() {
        window.clearTimeout(timer);
        const shouldRun = !paused && !hovering && !focused && !document.hidden && movies.length > 1;
        container.classList.toggle("is-paused", !shouldRun);
        if (shouldRun) {
            timer = window.setTimeout(() => go(active + 1), 6500);
        }
    }
    const upNext = document.createElement("aside");
    upNext.className = "spotlight-upnext";
    upNext.setAttribute("aria-label", "Up next");
    const upNextHeading = document.createElement("p");
    upNextHeading.className = "upnext-label";
    upNextHeading.textContent = "UP NEXT";
    const upNextList = document.createElement("div");
    upNextList.className = "upnext-list";
    upNext.append(upNextHeading, upNextList);

    function renderUpNext(currentIndex) {
        upNextList.replaceChildren();
        if (movies.length < 2) {
            upNext.hidden = true;
            return;
        }
        upNext.hidden = false;
        const count = Math.min(3, movies.length - 1);
        for (let offset = 1; offset <= count; offset += 1) {
            const targetIndex = (currentIndex + offset) % movies.length;
            const nextMovie = movies[targetIndex];
            const nextTitle = nextMovie.title || nextMovie.name || "Untitled";
            const item = document.createElement("button");
            item.type = "button";
            item.className = "upnext-card";
            item.setAttribute("aria-label", `Jump to ${nextTitle}`);
            const thumb = document.createElement("img");
            thumb.src = `https://image.tmdb.org/t/p/w500${nextMovie.backdrop_path}`;
            thumb.alt = "";
            thumb.loading = "lazy";
            const caption = document.createElement("span");
            caption.className = "upnext-title";
            caption.textContent = nextTitle;
            item.append(thumb, caption);
            item.addEventListener("click", () => go(targetIndex, true));
            upNextList.append(item);
        }
    }

    function go(index, manual = false) {
        const previousActive = active;
        const direction = index < active ? -1 : 1;
        active = (index + movies.length) % movies.length;
        container.style.setProperty("--reveal-from", direction < 0 ? "0 0 0 100%" : "0 100% 0 0");
        container.style.setProperty("--reveal-drift", direction < 0 ? "-3%" : "3%");
        slides.forEach(slide => slide.classList.remove("is-departing"));
        if (active !== previousActive) slides[previousActive].classList.add("is-departing");
        slides.forEach((slide, i) => {
            slide.inert = i !== active;
            slide.setAttribute("aria-hidden", String(i !== active));
            slide.classList.toggle("is-active", i === active);
            dotButtons[i].setAttribute("aria-current", String(i === active));
        });
        renderUpNext(active);
        if (manual) status.textContent = slides[active].getAttribute("aria-label");
        schedule();
    }
    controls.append(dots, pause, previous, next);
    if (movies.length < 2) controls.hidden = true;
    container.append(track, upNext, controls, status);
    // Only pause auto-advance when hovering the interactive controls or Up Next tray (not the full backdrop).
    [upNext, controls].forEach(el => {
        el.addEventListener("mouseenter", () => { hovering = true; schedule(); });
        el.addEventListener("mouseleave", () => { hovering = false; schedule(); });
    });
    container.addEventListener("focusin", event => {
        focused = event.target instanceof Element && event.target.matches(":focus-visible");
        schedule();
    });
    container.addEventListener("focusout", event => {
        focused = container.contains(event.relatedTarget) && event.relatedTarget instanceof Element && event.relatedTarget.matches(":focus-visible");
        schedule();
    });
    container.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            go(active + (event.key === "ArrowRight" ? 1 : -1), true);
        }
    });
    let touch;
    container.addEventListener("touchstart", event => {
        touch = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        window.clearTimeout(timer);
    }, { passive: true });
    container.addEventListener("touchend", event => {
        if (!touch) return;
        const dx = event.changedTouches[0].clientX - touch.x;
        const dy = event.changedTouches[0].clientY - touch.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1), true);
        touch = null;
        schedule();
    }, { passive: true });
    container.addEventListener("touchcancel", () => { touch = null; schedule(); }, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    reducedMotion.addEventListener("change", () => { if (reducedMotion.matches) paused = true; updatePause(); schedule(); });
    updatePause();
    go(0);
}

export function initializeMovieRail(track) {
    if (!track) return;
    if (track._refreshRail) { track._refreshRail(); return; }
    track.classList.add("movie-rail");
    track.tabIndex = 0;
    track.setAttribute("aria-label", track.getAttribute("aria-label") || "Browse titles. Use arrow keys or swipe to slide.");
    const shell = document.createElement("div");
    shell.className = "movie-rail-shell";
    track.before(shell);
    shell.append(track);
    const controls = document.createElement("div");
    controls.className = "rail-controls";
    const buttons = [-1, 1].map(direction => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = direction < 0 ? "←" : "→";
        button.setAttribute("aria-label", direction < 0 ? "Previous titles" : "Next titles");
        button.setAttribute("aria-controls", track.id);
        button.addEventListener("click", () => move(direction));
        controls.append(button);
        return button;
    });
    shell.prepend(controls);
    function move(direction) {
        track.scrollBy({ left: direction * track.clientWidth * .85, behavior: reducedMotion.matches ? "instant" : "smooth" });
    }
    function refresh() {
        const max = track.scrollWidth - track.clientWidth;
        controls.hidden = max < 2;
        buttons[0].disabled = track.scrollLeft < 2;
        buttons[1].disabled = track.scrollLeft >= max - 2;
    }
    track.addEventListener("scroll", refresh, { passive: true });
    track.addEventListener("keydown", event => {
        if (event.target !== track || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
    });
    new ResizeObserver(refresh).observe(track);
    track._refreshRail = () => { track.scrollLeft = 0; requestAnimationFrame(refresh); };
    track._refreshRail();
}
