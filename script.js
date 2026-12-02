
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

// =====================================
// DATE ACTUELLE
// =====================================

// On utilise la date locale du navigateur.
function getCurrentAdventDay() {

    const now = new Date();

    // Pas encore décembre 2026
    if (now.getFullYear() < CALENDAR_YEAR) return 0;

    // Année précédente ou mois avant décembre
    if (
        now.getFullYear() > CALENDAR_YEAR ||
        now.getMonth() > 11
    ) return 24;

    if (now.getMonth() < 11) return 0;

    return Math.min(now.getDate(), 24);
}

// =====================================
// VERIFICATION OBLIGATOIRE
// =====================================

function isUnlocked(day) {
    return (
        Number.isInteger(day) &&
        day >= 1 &&
        day <= getCurrentAdventDay()
    );
}

// =====================================
// MESSAGES
// =====================================

function showToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) {
        alert(message);
        return;
    }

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

const calendar = document.getElementById("calendar");

function createCalendar() {

    calendar.innerHTML = "";

    for (let day = 1; day <= TOTAL_DAYS; day++) {

        const unlocked = isUnlocked(day);

        const box = document.createElement("button");

        box.type = "button";
        box.className = "day";

        box.dataset.day = day;

        if (unlocked) {

            box.disabled = false;

            box.classList.add("available");

            box.innerHTML = `
                <span class="day-number">${day}</span>
                <span class="day-icon">
                    ${isOpened(day) ? "🎄" : "🎁"}
                </span>
            `;

        } else {

            // VERROUILLAGE REEL
            box.disabled = true;

            box.classList.add("locked");

            box.innerHTML = `
                <span class="day-number">${day}</span>
                <span class="day-icon">🔒</span>
            `;
        }

        box.addEventListener("click", () => {
            openGift(day, box);
        });

        calendar.appendChild(box);
    }

    updateProgress();
}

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
// OUVERTURE
// =====================================

function openGift(day, card) {

    // Deuxième vérification indépendante
    // Même si quelqu'un tente de déclencher le clic manuellement.

    if (!isUnlocked(day)) {

        showToast(
            `Patience mon amour ❤️ Le cadeau ${day} sera disponible le ${day} décembre !`
        );

        return;
    }

    if (!messages[day]) return;

    saveGift(day);

    card.classList.remove("available");
    card.classList.add("opened");

    card.innerHTML = `
        <span class="day-number">${day}</span>
        <span class="day-icon">🎄</span>
    `;

    document.getElementById("modalTitle").textContent =
        "Jour " + day + " ❤️";

    document.getElementById("modalMessage").textContent =
        messages[day];

    const modal = document.getElementById("modal");

    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");

    updateProgress();

    explode(card);

    if (day === 24) {
        launchFireworks();
    }
}

// =====================================
// FERMETURE
// =====================================

function closeModal() {

    const modal = document.getElementById("modal");

    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-open");
}

document.getElementById("closeModal").addEventListener(
    "click",
    closeModal
);

document.getElementById("modal").addEventListener(
    "click",
    event => {
        if (event.target.id === "modal") {
            closeModal();
        }
    }
);

document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        document.getElementById("modal").style.display === "flex"
    ) {
        closeModal();
    }
});

// =====================================
// PROGRESSION
// =====================================

function updateProgress() {

    let count = 0;

    for (let day = 1; day <= 24; day++) {

        if (isUnlocked(day) && isOpened(day)) {
            count++;
        }
    }

    const percentage = count / 24 * 100;

    document.getElementById("openedCount").textContent = count;

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressBar").setAttribute(
        "aria-valuenow",
        count
    );
}

// =====================================
// EXPLOSION
// =====================================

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

// =====================================
// NEIGE
// =====================================

function createSnow() {

    const snow = document.createElement("div");

    snow.className = "snowflake";

    snow.textContent = ["❄", "✧", "•"][
        Math.floor(Math.random() * 3)
    ];

    snow.style.left = Math.random() * 100 + "vw";

    snow.style.fontSize = 10 + Math.random() * 20 + "px";

    snow.style.animationDuration = 5 + Math.random() * 10 + "s";

    document.body.appendChild(snow);

    setTimeout(() => snow.remove(), 15000);
}

// =====================================
// FEUX D'ARTIFICE
// =====================================

function launchFireworks() {

    for (let i = 0; i < 20; i++) {

        setTimeout(() => {

            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight;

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

// =====================================
// INITIALISATION
// =====================================

createCalendar();

if (!window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches) {

    setInterval(createSnow, 250);
}
