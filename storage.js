// ANANTI interactions: hearts are visual-only; no favorites are stored.
const getResortData = (card) => ({
    id: card.querySelector("h3")?.textContent.trim() || "",
    title: card.querySelector("h3")?.textContent.trim() || "Resort"
});

const dialog = document.getElementById("booking-dialog");
const resortSelect = document.getElementById("booking-resort");
const checkInInput = document.getElementById("check-in");
const checkOutInput = document.getElementById("check-out");

// Keep the calendar dates valid and prevent selecting past dates.
const today = new Date().toISOString().split("T")[0];
checkInInput.min = today;
checkOutInput.min = today;
checkInInput.addEventListener("change", () => {
    checkOutInput.min = checkInInput.value || today;
    if (checkOutInput.value && checkOutInput.value <= checkInInput.value)
        checkOutInput.value = "";
});

function openBooking(resortTitle = "") {
    const resorts = [...document.querySelectorAll(".resort-card")].map(getResortData);
    resortSelect.innerHTML = resorts.map(resort =>
        `<option value="${resort.title}">${resort.title}</option>`
    ).join("");
    if (resortTitle) resortSelect.value = resortTitle;
    dialog.showModal();
}

// Heart changes color only. It does not add, save, or list a favorite.
document.querySelectorAll(".resort-card").forEach(card => {
    const favoriteButton = card.querySelector(".favorite-btn");
    if (favoriteButton) {
        favoriteButton.addEventListener("click", () => {
            const active = favoriteButton.classList.toggle("is-favorite");
            favoriteButton.textContent = active ? "♥" : "♡";
            favoriteButton.setAttribute("aria-pressed", String(active));
            favoriteButton.setAttribute("aria-label", active ? "Marked visually" : "Mark as favorite");
        });
    }

    const bookButton = card.querySelector(".book-btn");
    if (bookButton) bookButton.addEventListener("click", () => {
        openBooking(getResortData(card).title);
    });
});

document.getElementById("booking-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("guest-name").value.trim();
    const phone = document.getElementById("guest-phone").value.trim();
    const checkIn = document.getElementById("check-in").value;
    const checkOut = document.getElementById("check-out").value;

    if (!name || !phone || !checkIn || !checkOut || checkOut <= checkIn) {
        alert("Please enter your name and phone, and choose valid check-in and check-out dates.");
        return;
    }

    dialog.close();
    event.target.reset();
    alert("Thank you! This is a demo website, so your booking request was not stored or sent.");
});

document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
});

// Home always returns to the top.
document.querySelectorAll(".home-link, .brand[href=\"#home\"]").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        history.replaceState(null, "", "#home");
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});

// Destination filtering: Resorts shows all; a destination shows only its resorts.
const destinationResortIds = ["maldives-resorts", "bali-resorts", "santorini-resorts", "bora-resorts"];
const getResortSections = () => [...document.querySelectorAll("#all-resorts .destination-resorts")];

function applyDestinationView(hash) {
    const selectedId = (hash || "").replace(/^#/, "");
    const isDestination = destinationResortIds.includes(selectedId);
    getResortSections().forEach(section => {
        section.hidden = isDestination && section.id !== selectedId;
    });
    const toolbar = document.getElementById("destination-filter-toolbar");
    if (toolbar) toolbar.hidden = !isDestination;
}

function scrollToHashTarget(hash, smooth = true) {
    const target = document.getElementById((hash || "").replace(/^#/, ""));
    if (!target) return;
    const isDestination = destinationResortIds.includes(target.id);
    const scrollTarget = target.id === "all-resorts"
        ? (target.querySelector(".resort-grid") || target)
        : (isDestination ? (target.querySelector(".resort-grid") || target) : target);
    const header = document.querySelector(".site-header");
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const top = Math.max(0, scrollTarget.getBoundingClientRect().top + window.scrollY - headerHeight - 3);
    window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
}

document.querySelectorAll('a[href^="#"]:not(.home-link):not(.brand[href="#home"])').forEach(link => {
    link.addEventListener("click", event => {
        const hash = link.getAttribute("href");
        if (!hash || hash === "#" || !document.getElementById(hash.slice(1))) return;
        event.preventDefault();
        history.pushState(null, "", hash);
        applyDestinationView(hash);
        requestAnimationFrame(() => scrollToHashTarget(hash));
    });
});

window.addEventListener("popstate", () => {
    const hash = window.location.hash || "#home";
    applyDestinationView(hash);
    requestAnimationFrame(() => scrollToHashTarget(hash, false));
});
window.addEventListener("hashchange", () => applyDestinationView(window.location.hash));

document.getElementById("show-all-destinations")?.addEventListener("click", () => {
    history.pushState(null, "", "#destinations");
    applyDestinationView("#destinations");
    requestAnimationFrame(() => scrollToHashTarget("#destinations"));
});

if (window.location.hash) applyDestinationView(window.location.hash);
