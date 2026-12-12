const chapters = [
  {
    titleImage: "chapterone.png",
    open: ["open1.png", "open2.png", "open3.png", "open4.png"],
    choices: [
      { label: "was a talking mouse in a trap.", pages: ["mid1_1.png","mid1_2.png","mid1_3.png","mid1_4.png"] },
      { label: "was a wizard stuck in his hat.", pages: ["mid2_1.png","mid2_2.png","mid2_3.png","mid2_4.png"] },
      { label: "was a gramaphone on repeat.", pages: ["mid3_1.png","mid3_2.png","mid3_3.png","mid3_4.png"] }
    ],
    end: ["end1.png","end2.png","end3.png","end4.png"],
    notifyUrl: "https://spin-ahead.co.za/contact-carly"
  }
];

let state = {
  chapter: 0,
  section: "title",
  page: 0,
  middleIndex: null
};

const home = document.getElementById("home");
const story = document.getElementById("story");
const pageImage = document.getElementById("pageImage");
const overlay = document.getElementById("overlay");
const buttonsDiv = document.getElementById("buttons");
const beginBtn = document.getElementById("beginBtn");
const muteBtn = document.getElementById("muteBtn");
const video = document.getElementById("introVideo");
const music = document.getElementById("bgMusic");

function saveProgress() {
  localStorage.setItem("cyoa-progress", JSON.stringify(state));
}

function loadProgress() {
  const saved = localStorage.getItem("cyoa-progress");
  if (saved) state = JSON.parse(saved);
}

function showScreen(screen) {
  home.classList.remove("active");
  story.classList.remove("active");
  screen.classList.add("active");
}

function render() {
  const ch = chapters[state.chapter];
  let src = "";

  if (state.section === "title") {
    src = ch.titleImage;
  } else if (state.section === "open") {
    src = ch.open[state.page];
  } else if (state.section === "middle") {
    src = ch.choices[state.middleIndex].pages[state.page];
  } else if (state.section === "end") {
    src = ch.end[state.page];
  }

  pageImage.src = src;
  overlay.classList.remove("visible");
  buttonsDiv.innerHTML = "";
  saveProgress();
}

function showButtons(btns) {
  buttonsDiv.innerHTML = "";
  btns.forEach(b => {
    const btn = document.createElement("button");
    btn.textContent = b.label;
    btn.onclick = (e) => {
      e.stopPropagation();
      b.action();
    };
    buttonsDiv.appendChild(btn);
  });
  overlay.classList.add("visible");
}

function next() {
  const ch = chapters[state.chapter];

  if (state.section === "title") {
    state.section = "open";
    state.page = 0;
  } else if (state.section === "open") {
    if (state.page < 3) {
      state.page++;
    } else {
      showButtons(ch.choices.map((c, i) => ({
        label: c.label,
        action: () => {
          state.section = "middle";
          state.middleIndex = i;
          state.page = 0;
          render();
        }
      })));
      return;
    }
  } else if (state.section === "middle") {
    if (state.page < 3) {
      state.page++;
    } else {
      showButtons([
        { label: "Move on", action: () => { state.section = "end"; state.page = 0; render(); } },
        { label: "Choose another adventure", action: () => { state.section = "open"; state.page = 3; render(); } }
      ]);
      return;
    }
  } else if (state.section === "end") {
    if (state.page < 3) {
      state.page++;
    } else {
      showButtons([
        { label: "Notify me for chapter two.", action: () => { window.location.href = ch.notifyUrl; } }
      ]);
      return;
    }
  }
  render();
}

// Tap to show buttons or advance
story.addEventListener("click", (e) => {
  if (e.target.closest("#buttons") || e.target.closest("#muteBtn")) return;
  if (overlay.classList.contains("visible")) {
    overlay.classList.remove("visible");
  } else {
    next();
  }
});

beginBtn.addEventListener("click", () => {
  video.pause();
  showScreen(story);
  render();
});

muteBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  music.muted = !music.muted;
  muteBtn.textContent = music.muted ? "🔇" : "🔊";
});

// Try to start music immediately
function startMusic() {
  music.play().then(() => {
    muteBtn.textContent = music.muted ? "🔇" : "🔊";
  }).catch(() => {
    // Autoplay blocked — will start on first user interaction
    muteBtn.textContent = "🔇";
  });
}

// Start everything
loadProgress();

if (state.section !== "title" || state.page > 0) {
  showScreen(story);
  render();
} else {
  video.play().catch(() => {});
}

startMusic();

// If music was blocked, start it on first tap/click anywhere
document.addEventListener("click", function unlockAudio() {
  if (music.paused) {
    music.play().catch(() => {});
    muteBtn.textContent = music.muted ? "🔇" : "🔊";
  }
  document.removeEventListener("click", unlockAudio);
}, { once: true });

// PWA
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}
