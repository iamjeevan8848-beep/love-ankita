"use strict";


/* =========================================================
   ELEMENTS
========================================================= */

const questionPage = document.getElementById("questionPage");
const lovePage = document.getElementById("lovePage");

const yesButton = document.getElementById("yesButton");
const noButton = document.getElementById("noButton");
const restartButton = document.getElementById("restartButton");
const heartButton = document.getElementById("heartButton");

const buttonPlayground =
    document.getElementById("buttonPlayground");

const funnyMessage =
    document.getElementById("funnyMessage");

const celebrationLayer =
    document.getElementById("celebrationLayer");

const backgroundMusic =
    document.getElementById("backgroundMusic");

const musicButton =
    document.getElementById("musicButton");

const musicButtonText =
    document.getElementById("musicButtonText");


/* =========================================================
   AUTOMATIC PHOTO LOADING

   This tries several file extensions for every image.
========================================================= */

const imageExtensions = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".JPG",
    ".JPEG",
    ".PNG",
    ".WEBP"
];


function loadImageWithFallback(imageElement) {
    const imageName = imageElement.dataset.name;

    let extensionIndex = 0;


    function tryNextExtension() {
        if (extensionIndex >= imageExtensions.length) {
            showImageError(imageElement, imageName);
            return;
        }

        const extension = imageExtensions[extensionIndex];

        imageElement.src =
            `images/${imageName}${extension}`;

        extensionIndex++;
    }


    imageElement.addEventListener("load", function () {
        imageElement.classList.add("image-loaded");
        imageElement.classList.remove("image-error");
    });


    imageElement.addEventListener("error", function () {
        tryNextExtension();
    });


    tryNextExtension();
}


function showImageError(imageElement, imageName) {
    const placeholder = createPlaceholderImage(imageName);

    imageElement.src = placeholder;
    imageElement.classList.add(
        "image-loaded",
        "image-error"
    );

    console.warn(
        `Could not load ${imageName}. ` +
        `Check its filename and location inside the images folder.`
    );
}


function createPlaceholderImage(imageName) {
    const svg = `
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="900"
            height="700"
            viewBox="0 0 900 700"
        >
            <defs>
                <linearGradient
                    id="background"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop offset="0%" stop-color="#ffffff"/>
                    <stop offset="100%" stop-color="#e9e9ee"/>
                </linearGradient>
            </defs>

            <rect
                width="900"
                height="700"
                rx="45"
                fill="url(#background)"
            />

            <circle
                cx="450"
                cy="270"
                r="66"
                fill="#ff375f"
                opacity="0.12"
            />

            <text
                x="450"
                y="292"
                text-anchor="middle"
                font-size="65"
                fill="#ff375f"
            >
                ♥
            </text>

            <text
                x="450"
                y="400"
                text-anchor="middle"
                font-family="Arial, sans-serif"
                font-size="34"
                font-weight="700"
                fill="#1d1d1f"
            >
                ${imageName}
            </text>

            <text
                x="450"
                y="450"
                text-anchor="middle"
                font-family="Arial, sans-serif"
                font-size="22"
                fill="#6e6e73"
            >
                Photo could not be found
            </text>
        </svg>
    `;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}


const allMemoryImages =
    document.querySelectorAll(".memory-image");

allMemoryImages.forEach(loadImageWithFallback);


/* =========================================================
   ESCAPING NO BUTTON
========================================================= */

const noMessages = [
    "Are you sure?",
    "That did not look like a yes.",
    "Nice try.",
    "The button has other plans.",
    "Maybe choose the prettier button.",
    "No seems to be unavailable.",
    "You almost caught it.",
    "There is only one correct answer.",
    "Just press Yes already.",
    "The Yes button is waiting."
];


let noAttempts = 0;
let noButtonHasMoved = false;


function moveNoButton() {
    noAttempts++;
    noButtonHasMoved = true;

    const playgroundRect =
        buttonPlayground.getBoundingClientRect();

    const buttonRect =
        noButton.getBoundingClientRect();

    const padding = 8;

    const maximumX =
        playgroundRect.width -
        buttonRect.width -
        padding * 2;

    const maximumY =
        playgroundRect.height -
        buttonRect.height -
        padding * 2;

    let randomX =
        padding + Math.random() * Math.max(0, maximumX);

    let randomY =
        padding + Math.random() * Math.max(0, maximumY);


    /*
        Keep the No button away from the centre,
        where the Yes button is located.
    */

    const centreX = playgroundRect.width / 2;
    const centreY = playgroundRect.height / 2;

    const distanceFromCentreX =
        Math.abs(randomX + buttonRect.width / 2 - centreX);

    const distanceFromCentreY =
        Math.abs(randomY + buttonRect.height / 2 - centreY);

    if (
        distanceFromCentreX < 120 &&
        distanceFromCentreY < 65
    ) {
        randomX =
            randomX < centreX
                ? padding
                : Math.max(padding, maximumX);
    }


    noButton.style.position = "absolute";
    noButton.style.left = `${randomX}px`;
    noButton.style.top = `${randomY}px`;

    noButton.style.transform =
        `rotate(${Math.random() * 10 - 5}deg)`;


    const messageIndex =
        (noAttempts - 1) % noMessages.length;

    funnyMessage.textContent =
        noMessages[messageIndex];


    const yesScale =
        Math.min(1 + noAttempts * 0.035, 1.28);

    yesButton.style.transform =
        `scale(${yesScale})`;
}


/*
    Desktop mouse events
*/

noButton.addEventListener(
    "mouseenter",
    moveNoButton
);


noButton.addEventListener(
    "pointerdown",
    function (event) {
        event.preventDefault();
        moveNoButton();
    }
);


/*
    Move the button when the cursor gets close,
    rather than waiting until it touches it.
*/

buttonPlayground.addEventListener(
    "pointermove",
    function (event) {
        const noRect =
            noButton.getBoundingClientRect();

        const buttonCentreX =
            noRect.left + noRect.width / 2;

        const buttonCentreY =
            noRect.top + noRect.height / 2;

        const distanceX =
            event.clientX - buttonCentreX;

        const distanceY =
            event.clientY - buttonCentreY;

        const distance =
            Math.sqrt(
                distanceX * distanceX +
                distanceY * distanceY
            );

        if (distance < 85) {
            moveNoButton();
        }
    }
);


/* =========================================================
   MUSIC LOADING

   The script automatically tries different music formats.
========================================================= */

const musicFiles = [
    "music/music1.mp3",
    "music/music1.m4a",
    "music/music1.wav",
    "music/music1.ogg",
    "music1.mp3",
    "music1.m4a",
    "music1.wav",
    "music1.ogg"
];


let musicFileIndex = 0;
let musicFound = false;
let musicEnabled = true;


function setNextMusicSource() {
    if (musicFileIndex >= musicFiles.length) {
        musicFound = false;

        musicButtonText.textContent =
            "Music unavailable";

        musicButton.classList.add("music-paused");

        console.warn(
            "Music could not be found. " +
            "Place music1.mp3 inside the music folder."
        );

        return;
    }

    backgroundMusic.src =
        musicFiles[musicFileIndex];

    musicFileIndex++;

    backgroundMusic.load();
}


backgroundMusic.addEventListener(
    "canplaythrough",
    function () {
        musicFound = true;
    },
    { once: true }
);


backgroundMusic.addEventListener(
    "error",
    function () {
        setNextMusicSource();
    }
);


setNextMusicSource();


async function startMusic() {
    musicEnabled = true;

    try {
        backgroundMusic.volume = 0;

        await backgroundMusic.play();

        musicFound = true;

        fadeMusicIn();

        musicButton.classList.remove("music-paused");
        musicButtonText.textContent = "Music playing";
        musicButton.setAttribute(
            "aria-label",
            "Pause music"
        );
    } catch (error) {
        console.warn(
            "The music did not begin:",
            error
        );

        musicButtonText.textContent =
            "Tap for music";

        musicButton.classList.add("music-paused");
    }
}


function fadeMusicIn() {
    const targetVolume = 0.55;
    const step = 0.025;

    const fadeInterval = window.setInterval(
        function () {
            if (
                backgroundMusic.volume <
                targetVolume - step
            ) {
                backgroundMusic.volume += step;
            } else {
                backgroundMusic.volume =
                    targetVolume;

                window.clearInterval(fadeInterval);
            }
        },
        70
    );
}


function pauseMusic() {
    backgroundMusic.pause();
    musicEnabled = false;

    musicButton.classList.add("music-paused");
    musicButtonText.textContent = "Music paused";
    musicButton.setAttribute(
        "aria-label",
        "Play music"
    );
}


musicButton.addEventListener(
    "click",
    async function () {
        if (backgroundMusic.paused) {
            await startMusic();
        } else {
            pauseMusic();
        }
    }
);


/* =========================================================
   PAGE TRANSITION
========================================================= */

yesButton.addEventListener(
    "click",
    async function () {
        /*
            Music begins here because this click counts
            as direct user interaction.
        */

        await startMusic();

        createCelebration(52);

        questionPage.classList.add("page-leaving");

        window.setTimeout(function () {
            questionPage.classList.remove(
                "page-visible",
                "page-leaving"
            );

            questionPage.classList.add("page-hidden");

            lovePage.classList.remove("page-hidden");

            /*
                Force the browser to recognise the starting
                state before applying the visible class.
            */
            void lovePage.offsetWidth;

            lovePage.classList.add("page-visible");

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }, 620);
    }
);


/* =========================================================
   RESTART
========================================================= */

restartButton.addEventListener(
    "click",
    function () {
        lovePage.classList.add("page-leaving");

        window.setTimeout(function () {
            lovePage.classList.remove(
                "page-visible",
                "page-leaving"
            );

            lovePage.classList.add("page-hidden");

            questionPage.classList.remove("page-hidden");

            void questionPage.offsetWidth;

            questionPage.classList.add("page-visible");

            resetNoButton();

            backgroundMusic.pause();
            backgroundMusic.currentTime = 0;

            musicButton.classList.add("music-paused");
            musicButtonText.textContent = "Music paused";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }, 620);
    }
);


function resetNoButton() {
    noAttempts = 0;
    noButtonHasMoved = false;

    noButton.style.position = "relative";
    noButton.style.left = "auto";
    noButton.style.top = "auto";
    noButton.style.transform = "none";

    yesButton.style.transform = "scale(1)";

    funnyMessage.textContent = "";
}


/* =========================================================
   CELEBRATION EFFECT
========================================================= */

function createCelebration(amount = 35) {
    const symbols = [
        "♥",
        "♡",
        "✦",
        "✧",
        "●"
    ];


    for (let index = 0; index < amount; index++) {
        const particle =
            document.createElement("span");

        particle.className =
            "celebration-particle";

        particle.textContent =
            symbols[
                Math.floor(
                    Math.random() * symbols.length
                )
            ];


        const isHeart =
            particle.textContent === "♥" ||
            particle.textContent === "♡";


        particle.style.left =
            `${Math.random() * 100}%`;

        particle.style.fontSize =
            `${14 + Math.random() * 25}px`;

        particle.style.color =
            isHeart
                ? `rgba(255, 55, 95, ${0.55 + Math.random() * 0.4})`
                : `rgba(255, 180, 70, ${0.45 + Math.random() * 0.4})`;

        particle.style.setProperty(
            "--duration",
            `${4.5 + Math.random() * 4}s`
        );

        particle.style.setProperty(
            "--drift",
            `${Math.random() * 240 - 120}px`
        );

        particle.style.setProperty(
            "--rotation",
            `${Math.random() * 600 - 300}deg`
        );

        particle.style.animationDelay =
            `${Math.random() * 0.8}s`;

        celebrationLayer.appendChild(particle);


        window.setTimeout(
            function () {
                particle.remove();
            },
            9500
        );
    }
}


heartButton.addEventListener(
    "click",
    function () {
        createCelebration(30);
    }
);


/* =========================================================
   KEEP NO BUTTON INSIDE AFTER SCREEN RESIZE
========================================================= */

window.addEventListener(
    "resize",
    function () {
        if (noButtonHasMoved) {
            moveNoButton();
        }
    }
);