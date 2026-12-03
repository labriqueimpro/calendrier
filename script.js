"use strict";

const CALENDAR_YEAR = 2026;
const TOTAL_DAYS = 24;

const messages = {
    1: "Un dîner aux chandelles ❤️",
    2: "Un énorme câlin sans limite 🤗",
    3: "Une soirée cinéma 🎬",
    4: "Un massage rien que pour toi 💆‍♀️",
    5: "Des pâtisseries de ton choix 🍰",
    6: "Tes chocolats préférés 🍫",
    7: "Un bouquet surprise 💐",
    8: "Petit-déjeuner au lit 🥐",
    9: "Soirée cocooning sous un plaid ✨",
    10: "Une soirée où je m'occupe de tout ❤️",
    11: "Un bain relaxant 🛁",
    12: "Le restaurant de ton choix 🍽️",
    13: "Une dégustation à deux 🍷",
    14: "Une promenade romantique 🌹",
    15: "Un week-end ensemble ❤️",
    16: "Une gourmandise au choix 🍰",
    17: "Apéro coucher de soleil 🌅",
    18: "Plateau sushi 🍣",
    19: "Séance photo 📸",
    20: "Brunch en amoureux 🥞",
    21: "Repas préféré 🍔",
    22: "Lettre d'amour écrite à la main 💌",
    23: "Création de notre Bingo 2027 ✨",
    24: "Regarder les étoiles ensemble 🌌"
};

const calendar = document.getElementById("calendar");
const modal = document.getElementById("modal");

let renderedDay = -1;
let lastFocused = null;

// =====================================
// DATE : dernier jour ouvrable
// =====================================
// Utilise la date de l'appareil (heure locale).

// Chaque case N s'ouvre le N décembre 2026 à 00h00 (heure locale).
// Case N ouvrable  <=>  maintenant >= N décembre 2026 00:00

function getUnlockDate(day) {
    return new Date(CALENDAR_YEAR, 12, day, 0, 0, 0, 0); // mois 12 = décembre
}

function isUnlocked(day) {
    return (
        Number.isInteger(day) &&
        day >= 1 &&
        day <= TOTAL_DAYS &&
        Date.now() >= getUnlockDate(day).getTime()
    );
}

// Nombre de cases ouvrables aujourd'hui (sert à détecter le changement de jour)
function getCurrentAdventDay() {
    let count = 0;
    for (let day = 1; day <= TOTAL_DAYS; day++) {
        if (isUnlocked(day)) count++;
    }
    return count;
}

// Aide au diagnostic : visible dans la console du navigateur (F12)
console.log(
    "[Calendrier] Date de l'appareil :", new Date().toString(),
    "| Cases ouvrables :", getCurrentAdventDay()
);

// =====================================
// STOCKAGE
// =====================================

function isOpened(day) {
    try {
        return localStorage.getItem("gift-" + day) === "true";
    } catch {
        return false;
    }
}

function saveGift(day) {
    try {
        localStorage.setItem("gift-" + day, "true");
    } catch (error) {
        console.error(error);
    }
}

// =====================================
// MESSAGE « PATIENCE »
// =====================================

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("visible");

    clearTimeout(window.toastTimeout);
    window.toastTimeout = setTimeout(() => {
        toast.classList.remove("visible");
    }, 3000);
}

// =====================================
// CALENDRIER
// =====================================

function renderDay(box, day) {
    box.className = "day";
    box.removeAttribute("aria-disabled");

    if (!isUnlocked(day)) {
        // Pas de "disabled" : le clic doit pouvoir afficher le message
        box.classList.add("locked");
        box.setAttribute("aria-disabled", "true");
        box.setAttribute("aria-label", `Jour ${day}, verrouillé`);
        box.innerHTML = `
            <span class="day-number">${day}</span>
            <span class="day-icon" aria-hidden="true">🔒</span>
        `;
        return;
    }

    const opened = isOpened(day);

    box.classList.add(opened ? "opened" : "available");
    box.setAttribute(
        "aria-label",
        opened ? `Jour ${day}, déjà ouvert` : `Jour ${day}, à ouvrir`
    );
    box.innerHTML = `
        <span class="day-number">${day}</span>
        <span class="day-icon" aria-hidden="true">${opened ? "🎄" : "🎁"}</span>
    `;
}

function createCalendar() {
    renderedDay = getCurrentAdventDay();
    calendar.innerHTML = "";

    for (let day = 1; day <= TOTAL_DAYS; day++) {
        const box = document.createElement("button");
        box.type = "button";
        box.dataset.day = day;
        box.style.animationDelay = (day * 0.03) + "s";

        renderDay(box, day);

        box.addEventListener("click", () => openGift(day, box));
        calendar.appendChild(box);
    }

    updateProgress();
}

// Recrée le calendrier si le jour a changé (minuit, retour sur l'onglet...)
function refreshIfDayChanged() {
    if (getCurrentAdventDay() !== renderedDay) {
        createCalendar();
    }
}

// =====================================
// OUVERTURE / FERMETURE
// =====================================

function openGift(day, box) {

    // Vérification faite à chaque clic, avec l'heure actuelle
    if (!isUnlocked(day)) {
        showToast(
            `Patience mon amour ❤️ Le cadeau ${day} sera disponible le ${day} décembre !`
        );
        return;
    }

    if (!messages[day]) return;

    saveGift(day);
    renderDay(box, day);

    document.getElementById("modalTitle").textContent = "Jour " + day + " ❤️";
    document.getElementById("modalMessage").textContent = messages[day];

    lastFocused = box;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    document.getElementById("closeModal").focus();

    updateProgress();
    explode(box);

    if (day === TOTAL_DAYS) {
        launchFireworks();
    }
}

function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    if (lastFocused) lastFocused.focus();
}

document.getElementById("closeModal").addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("open")) {
        closeModal();
    }
});

// =====================================
// PROGRESSION
// =====================================

function getProgressMessage(count) {
    if (count === 0) return "L'aventure commence... ✨";
    if (count < 6) return "Un joli début ❤️";
    if (count < 12) return "Quelle belle aventure ! 🎄";
    if (count < 18) return "Plus de la moitié, continue ! ✨";
    if (count < 24) return "Presque arrivés au bout... 🎁";
    return "Tous les cadeaux sont ouverts. Je t'aime ! ❤️";
}

function updateProgress() {
    let count = 0;

    for (let day = 1; day <= TOTAL_DAYS; day++) {
        if (isUnlocked(day) && isOpened(day)) count++;
    }

    document.getElementById("openedCount").textContent = count;
    document.getElementById("progressFill").style.width = (count / TOTAL_DAYS * 100) + "%";
    document.getElementById("progressBar").setAttribute("aria-valuenow", count);
    document.getElementById("progressMessage").textContent = getProgressMessage(count);
}

// =====================================
// ÉTINCELLES
// =====================================

function burst(x, y, particles, minDistance, spread) {
    for (let i = 0; i < particles; i++) {
        const spark = document.createElement("div");
        spark.className = "spark";
        spark.style.left = x + "px";
        spark.style.top = y + "px";

        const angle = Math.random() * Math.PI * 2;
        const distance = minDistance + Math.random() * spread;

        spark.style.setProperty("--x", Math.cos(angle) * distance + "px");
        spark.style.setProperty("--y", Math.sin(angle) * distance + "px");

        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 1500);
    }
}

function explode(element) {
    const rect = element.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 30, 50, 100);
}

function launchFireworks() {
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            burst(
                Math.random() * window.innerWidth,
                Math.random() * window.innerHeight,
                35, 80, 120
            );
        }, i * 250);
    }
}

// =====================================
// NEIGE
// =====================================

function createSnow() {
    if (document.hidden) return;

    const snow = document.createElement("div");
    snow.className = "snowflake";
    snow.textContent = ["❄", "✧", "•"][Math.floor(Math.random() * 3)];
    snow.style.left = Math.random() * 100 + "vw";
    snow.style.fontSize = 10 + Math.random() * 20 + "px";
    snow.style.animationDuration = 5 + Math.random() * 10 + "s";

    document.body.appendChild(snow);
    setTimeout(() => snow.remove(), 15000);
}

// =====================================
// INITIALISATION
// =====================================

createCalendar();

setInterval(refreshIfDayChanged, 60 * 1000);

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshIfDayChanged();
});

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(createSnow, 350);
}
