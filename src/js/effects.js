import { initializeSearch } from "./search.js";

document.addEventListener("DOMContentLoaded", () => {
    initializeAmbientMotion();
    const header = document.querySelector("header > div");
    header?.classList.add("site-nav");
    const navigation = header?.querySelector("nav");
    navigation?.classList.add("nav-links");
    header?.querySelector("a")?.classList.add("brand");
    initializeSearch(header);
    document.querySelectorAll("header nav").forEach((nav, index) => {
        nav.classList.add("responsive-nav");
        const headerContent = nav.parentElement;
        if (!headerContent || headerContent.querySelector(".mobile-menu-toggle")) return;

        const toggle = document.createElement("button");
        toggle.className = "mobile-menu-toggle";
        toggle.type = "button";
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation menu");
        toggle.innerHTML = '<span></span><span></span><span></span>';
        nav.id = nav.id || `main-navigation-${index}`;
        toggle.setAttribute("aria-controls", nav.id);
        headerContent.insertBefore(toggle, nav);

        toggle.addEventListener("click", () => {
            const isOpen = nav.classList.toggle("mobile-nav-open");
            toggle.classList.toggle("is-open", isOpen);
            toggle.setAttribute("aria-expanded", String(isOpen));
            toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        });

        nav.addEventListener("click", event => {
            if (event.target.closest("a")) {
                nav.classList.remove("mobile-nav-open");
                toggle.classList.remove("is-open");
                toggle.setAttribute("aria-expanded", "false");
            }
        });
    });
});

function initializeAmbientMotion() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let enabled = true;
    try { enabled = localStorage.getItem("mstream-ambient-motion") !== "off"; } catch { /* Storage is optional. */ }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ambient-toggle";
    button.setAttribute("aria-label", "Animate background");
    const icon = document.createElement("span");
    icon.className = "ambient-indicator";
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    button.append(icon, label);
    function update() {
        const active = enabled && !reducedMotion.matches;
        document.body.classList.toggle("ambient-paused", !active);
        document.body.classList.toggle("ambient-idle", document.hidden);
        button.setAttribute("aria-pressed", String(active));
        button.disabled = reducedMotion.matches;
        label.textContent = active ? "Ambient on" : "Ambient off";
        button.title = reducedMotion.matches ? "Motion is off in your device settings" : active ? "Pause background animation" : "Play background animation";
    }
    button.addEventListener("click", () => {
        enabled = !enabled;
        try { localStorage.setItem("mstream-ambient-motion", enabled ? "on" : "off"); } catch { /* Keep the control usable without storage. */ }
        update();
    });
    reducedMotion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    document.body.append(button);
    update();
}
