
"use strict";

// =====================================
// MOVIE WATCHER - VIDEO PLAYER
// =====================================

const player = document.getElementById("videoPlayer");
const videoURL = document.getElementById("videoURL");

const playPauseBtn = document.getElementById("playPauseBtn");
const progressBar = document.getElementById("progressBar");
const timeDisplay = document.getElementById("timeDisplay");
const statusText = document.getElementById("status");

const loadBtn = document.getElementById("loadBtn");

if (loadBtn) {
    loadBtn.addEventListener("click", playVideo);
} else {
    console.error("LOAD VIDEO button not found!");
}

// =====================================
// LOAD VIDEO
// =====================================

function playVideo() {
 console.log("LOAD VIDEO button clicked!");
const url = videoURL.value.trim();

if (!url) {
    showStatus("Please paste a video URL.");
    return;
}

let parsedURL;

try {
    parsedURL = new URL(url);

    if (parsedURL.protocol !== "https:" &&
        parsedURL.protocol !== "http:") {
        showStatus("Only HTTP and HTTPS links are supported.");
        return;
    }

} catch (error) {
    showStatus("Please enter a complete URL starting with https://");
    console.error(error);
    return;
}
    // Stop previous video
    player.pause();
    player.removeAttribute("src");
    player.load();

    // Reset player interface
    progressBar.value = 0;
    timeDisplay.textContent = "00:00 / 00:00";

    showStatus("Connecting to video source...");

    console.log("Loading URL:", parsedURL.href);

    // Load new video
    player.src = parsedURL.href;
    player.load();

}


// =====================================
// PLAY / PAUSE
// =====================================

async function togglePlay() {

    if (!player.currentSrc) {
        showStatus("Load a video first.");
        return;
    }

    if (player.paused) {

        try {
            await player.play();
        } catch (error) {
            console.error("Playback error:", error);
            showStatus("Unable to start playback. Check video compatibility.");
        }

    } else {

        player.pause();

    }

}


// =====================================
// FORWARD / BACKWARD
// =====================================

function skip(seconds) {

    if (!Number.isFinite(player.duration)) {
        showStatus("Video is not ready for seeking.");
        return;
    }

    const newTime = player.currentTime + seconds;

    player.currentTime = Math.max(
        0,
        Math.min(player.duration, newTime)
    );

}


// =====================================
// PROGRESS BAR
// =====================================

player.addEventListener("timeupdate", () => {

    if (!Number.isFinite(player.duration)) return;

    const percentage =
        (player.currentTime / player.duration) * 100;

    progressBar.value = percentage;

    timeDisplay.textContent =
        formatTime(player.currentTime) +
        " / " +
        formatTime(player.duration);

});

progressBar.addEventListener("input", () => {

    if (!Number.isFinite(player.duration)) return;

    player.currentTime =
        (Number(progressBar.value) / 100) * player.duration;

});


// =====================================
// PLAY BUTTON UPDATE
// =====================================

player.addEventListener("play", () => {

    playPauseBtn.textContent = "⏸ Pause";

    showStatus("Playing video...");

});

player.addEventListener("pause", () => {

    playPauseBtn.textContent = "▶ Play";

});

player.addEventListener("ended", () => {

    playPauseBtn.textContent = "▶ Play";

    showStatus("Video finished.");

});


// =====================================
// VOLUME
// =====================================

function toggleMute() {

    player.muted = !player.muted;

    showStatus(
        player.muted ? "Sound muted." : "Sound enabled."
    );

}


// =====================================
// FULLSCREEN
// =====================================

async function toggleFullscreen() {

    const container =
        document.querySelector(".player-container");

    try {

        if (!document.fullscreenElement) {

            await container.requestFullscreen();

        } else {

            await document.exitFullscreen();

        }

    } catch (error) {

        console.error("Fullscreen error:", error);

    }

}


// =====================================
// TIME FORMAT
// =====================================

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) return "00:00";

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds =
        Math.floor(seconds % 60);

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );

}


// =====================================
// STATUS MESSAGE
// =====================================

function showStatus(message) {

    statusText.textContent = message;

}


// =====================================
// VIDEO LOADING EVENTS
// =====================================

player.addEventListener("loadstart", () => {

    showStatus("Requesting video...");

    console.log("Video loading started.");

});

player.addEventListener("loadedmetadata", () => {

    showStatus("Video information loaded.");

    console.log("Duration:", player.duration);
    console.log("Video dimensions:",
        player.videoWidth,
        player.videoHeight
    );

    timeDisplay.textContent =
        "00:00 / " + formatTime(player.duration);

});

player.addEventListener("loadeddata", () => {

    console.log("First video frame loaded.");

});

player.addEventListener("canplay", () => {

    showStatus("Video ready to play.");

    console.log("Video can play.");

});

player.addEventListener("waiting", () => {

    showStatus("Buffering video...");

    console.log("Waiting for video data.");

});

player.addEventListener("playing", () => {

    showStatus("Playing video.");

});

player.addEventListener("stalled", () => {

    showStatus("Video data transfer stalled.");

    console.warn("Video loading stalled.");

});


// =====================================
// VIDEO ERROR DETECTION
// =====================================

player.addEventListener("error", () => {

    const error = player.error;

    if (!error) return;

    const errorMessages = {

        1: "Video loading was cancelled.",
        2: "Network error while loading video.",
        3: "Video decoding failed. Unsupported or damaged video.",
        4: "Video format or source is not supported."

    };

    const message =
        errorMessages[error.code] ||
        "Unknown video playback error.";

    showStatus(message);

    console.error("VIDEO ERROR:", {
        code: error.code,
        message: message,
        source: player.currentSrc
    });

});


// =====================================
// INITIAL PLAYER STATE
// =====================================

playPauseBtn.textContent = "▶ Play";

showStatus("Movie Watcher is ready.");
