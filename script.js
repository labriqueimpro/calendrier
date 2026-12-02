
"use strict";

// ========================================
// CONFIGURATION
// ========================================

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

// ========================================
// ELEMENTS HTML
// ========================================

const calendar = document.getElementById("calendar");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");

const openedCount = document.getElementById("openedCount");
const progressFill = document.getElementById("progressFill");
const progressBar = document.getElementById("progressBar");
const progressMessage = document.getElementById("progressMessage");

const toast = document.getElementById("toast");
const closeButton = document.getElementById("closeModal");

let lastFocusedElement = null;
let toastTimeout = null;

// ========================================
// DATE ET VERROUILLAGE
// ========================================

function getToday() {
    const now = new Date();

    return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );
}

function isUnlocked(day) {

    const today = getToday();

    const giftDate = new Date(
        CALENDAR_YEAR,
        11,
        day
    );

    return today >= giftDate;
}

// ========================================
// MEMOIRE DES CADEAUX
// ========================================

function isOpened(day) {

    try {
        return localStorage.getItem("gift-" + day) === "true";
    } catch (error) {
        console.warn("Stockage indisponible :", error);
        return false;
    }
}

function saveGift(day) {

    try {
        localStorage.setItem("gift-" + day, "true");
    } catch (error) {
        console.warn("Impossible de sauvegarder :", error);
    }
}

// ========================================
// CREATION DU CALENDRIER
// ========================================

function createCalendar() {

    calendar.innerHTML = "";

    for (let i = 1; i <= TOTAL_DAYS; i++) {

        const box = document.createElement("button");

        box.type = "button";
        box.className = "day";

        box.dataset.day = i;

        const unlocked = isUnlocked(i);
        const opened = isOpened(i);

        if (!unlocked) {

            box.classList.add("locked");

            box.innerHTML = `
                <span class="day-number">${i}</span>
                <span class="day-icon">🔒</span>
            `;

            box.disabled = true;

            box.setAttribute(
                "aria-label",
                `Jour ${i}, cadeau verrouillé`
            );

        } else if (opened) {

            box.classList.add("opened");

            box.innerHTML = `
                <span class="day-number">${i}</span>
                <span class="day-icon">🎄</span>
            `;

            box.setAttribute(
                "aria-label",
                `Jour ${i}, cadeau déjà ouvert`
            );

        } else {

            box.classList.add("available");

            box.innerHTML = `
                <span class="day-number">${i}</span>
                <span class="day-icon">🎁</span>
            `;

            box.setAttribute(
                "aria-label",
                `Ouvrir le cadeau du jour ${i}`
            );
        }

        box.style.animationDelay = `${i * 45}ms`;

        box.addEventListener("click", () => {
            openGift(i, box);
        });

        calendar.appendChild(box);
    }

    updateProgress();
}

// ========================================
// OUVERTURE DES CADEAUX
// ========================================

function openGift(day, card) {

    // Sécurité : vérification de la date
    if (!isUnlocked(day)) {

        showToast(
            `Patience mon amour ! ❤️ Rendez-vous le ${day} décembre.`
        );

        return;
    }

    // Vérification du message
    if (!messages[day]) return;

    lastFocusedElement = card;

    // Enregistrement
    saveGift(day);

    // Mise à jour visuelle
    card.classList.remove("available");
    card.classList.add("opened");

    card.innerHTML = `
        <span class="day-number">${day}</span>
        <span class="day-icon">🎄</span>
    `;

    card.setAttribute(
        "aria-label",
        `Jour ${day}, cadeau ouvert`
    );

    // Affichage de la surprise
    modalTitle.textContent = `Jour ${day} ❤️`;

    modalMessage.textContent = messages[day];

    modal.style.display = "flex";

    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");

    closeButton.focus();

    // Progression
    updateProgress();

    // Animation
    explode(card);

    // Surprise finale
    if (day === 24) {
        launchFireworks();
    }
}

// ========================================
// FERMETURE DE LA FENETRE
// ========================================

function closeModal() {

    modal.style.display = "none";

    modal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-open");

    if (lastFocusedElement) {
        lastFocusedElement.focus();
    }
}

closeButton.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {

    if (event.target === modal) {
        closeModal();
    }
});

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape" &&
        modal.style.display === "flex") {

        closeModal();
    }
});

// ========================================
// PROGRESSION
// ========================================

function updateProgress() {

    let count = 0;

    for (let i = 1; i <= TOTAL_DAYS; i++) {

        if (isUnlocked(i) && isOpened(i)) {
            count++;
        }
    }

    const percentage = (count / TOTAL_DAYS) * 100;

    openedCount.textContent = count;

    progressFill.style.width = percentage + "%";

    progressBar.setAttribute(
        "aria-valuenow",
        count
    );

    if (count === 0) {

        progressMessage.textContent =
            "L'aventure commence... ✨";

    } else if (count === 24) {

        progressMessage.textContent =
            "Tous les cadeaux sont ouverts ! Joyeux Noël mon amour ❤️";

    } else {

        progressMessage.textContent =
            "Encore plein de surprises à découvrir ❤️";
    }
}

// ========================================
// MESSAGE CADEAU VERROUILLE
// ========================================

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("visible");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("visible");
    }, 3000);
}

// ========================================
// EXPLOSION DOREE
// ========================================

function explode(element) {

    const rect = element.getBoundingClientRect();

    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    for (let i = 0; i < 30; i++) {

        const spark = document.createElement("div");

        spark.className = "spark";

        spark.style.left = x + "px";
        spark.style.top = y + "px";

        const angle = Math.random() * Math.PI * 2;

        const distance = 50 + Math.random() * 100;

        spark.style.setProperty(
            "--x",
            Math.cos(angle) * distance + "px"
        );

        spark.style.setProperty(
            "--y",
            Math.sin(angle) * distance + "px"
        );

        document.body.appendChild(spark);

        setTimeout(() => spark.remove(), 1500);
    }
}

// ========================================
// NEIGE
// ========================================

const snowSymbols = ["❄", "✧", "•"];

function createSnow() {

    const snow = document.createElement("div");

    snow.className = "snowflake";

    snow.textContent =
        snowSymbols[
            Math.floor(Math.random() * snowSymbols.length)
        ];

    snow.style.left = Math.random() * 100 + "vw";

    snow.style.fontSize =
        10 + Math.random() * 20 + "px";

    snow.style.animationDuration =
        5 + Math.random() * 10 + "s";

    snow.addEventListener("animationend", () => {
        snow.remove();
    });

    document.body.appendChild(snow);
}

// ========================================
// FEUX D'ARTIFICE DU 24 DECEMBRE
// ========================================

function launchFireworks() {

    for (let i = 0; i < 20; i++) {

        setTimeout(() => {

            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight * 0.7;

            for (let j = 0; j < 35; j++) {

                const spark = document.createElement("div");

                spark.className = "spark";

                spark.style.left = x + "px";
                spark.style.top = y + "px";

                const angle = Math.random() * Math.PI * 2;

                const distance = 80 + Math.random() * 120;

                spark.style.setProperty(
                    "--x",
                    Math.cos(angle) * distance + "px"
                );

                spark.style.setProperty(
                    "--y",
                    Math.sin(angle) * distance + "px"
                );

                document.body.appendChild(spark);

                setTimeout(() => spark.remove(), 1500);
            }

        }, i * 250);
    }
}

// ========================================
// INITIALISATION
// ========================================

createCalendar();

// Ne pas créer de neige si l'utilisateur
// préfère réduire les animations.

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

if (!prefersReducedMotion.matches) {

    setInterval(createSnow, 250);
}
