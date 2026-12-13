const chapters = [
  {
    titleImage: "chapterone.jpg",
    open: ["open1.jpg", "open2.jpg", "open3.jpg", "open4.jpg"],
    choices: [
      { label: "was a talking mouse in a trap.", pages: ["mid1_1.jpg","mid1_2.jpg","mid1_3.jpg","mid1_4.jpg"] },
      { label: "was a wizard stuck in his hat.", pages: ["mid2_1.jpg","mid2_2.jpg","mid2_3.jpg","mid2_4.jpg"] },
      { label: "was a gramaphone on repeat.", pages: ["mid3_1.jpg","mid3_2.jpg","mid3_3.jpg","mid3_4.jpg"] }
    ],
    end: ["end1.jpg","end2.jpg","end3.jpg","end4.jpg"],
    notifyUrl: "https://spin-ahead.co.za/contact-carly"
  }
];

let state = {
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

const continueHint = document.createElement("button");
continueHint.id = "continueHint";
continueHint.textContent = "Tap to continue";
story.appendChild(continueHint);

function saveProgress() {
  localStorage.setItem("cyoa-progress", JSON.stringify(state));
}

function loadProgress() {
  const saved = localStorage.getItem("cyoa-progress");
  if (saved) state = JSON.parse(saved);
}

function showStory() {
  home.classList.add("hidden");
  story.classList.remove("hidden");
  video.pause();
  render();
}

function hideContinueHint() {
  continueHint.classList.remove("visible");
}

function render() {
  const ch = chapters[0];
  let src = "";

  if (state.section === "title") src = ch.titleImage;
  else if (state.section === "open") src = ch.open[state.page];
  else if (state.section === "middle") src = ch.choices[state.middleIndex].pages[state.page];
  else if (state.section === "end") src = ch.end[state.page];

  pageImage.src = src;
  overlay.classList.remove("visible");
  buttonsDiv.innerHTML = "";
  hideContinueHint();
  saveProgress();
}

function showButtons(buttonList) {
  buttonsDiv.innerHTML = "";
  buttonList.forEach((b, index) => {
    const btn = document.createElement("button");
    btn.textContent = b.label;
    if (b.className) btn.classList.add(b.className);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      b.action();
    });
    buttonsDiv.appendChild(btn);
  });
  overlay.classList.add("visible");
  hideContinueHint();
}

function advance() {
  const ch = chapters[0];

  if (state.section === "title") {
    state.section = "open";
    state.page = 0;
    render();
    return;
  }

  if (state.section === "open") {
    if (state.page < 3) {
      state.page++;
      render();
    } else {
      showButtons(ch.choices.map((c, i) => ({
        label: c.label,
        className: `choice-${i}`,
        action: () => {
          state.section = "middle";
          state.middleIndex = i;
          state.page = 0;
          render();
        }
      })));
    }
    return;
  }

  if (state.section === "middle") {
    if (state.page < 3) {
      state.page++;
      render();
    } else {
      showButtons([
        { label: "Move on", className: "choice-0", action: () => { state.section = "end"; state.page = 0; render(); } },
        { label: "Choose another adventure", className: "choice-1", action: () => { state.section = "open"; state.page = 3; render(); } }
      ]);
    }
    return;
  }

  if (state.section === "end") {
    if (state.page < 3) {
      state.page++;
      render();
    } else {
      showButtons([
        { 
          label: "Notify me for chapter two.", 
          className: "final-notify",
          action: () => { window.location.href = ch.notifyUrl; } 
        },
        { 
          label: "Return to start", 
          className: "final-restart",
          action: () => { 
            state = { section: "title", page: 0, middleIndex: null };
            home.classList.remove("hidden");
            story.classList.add("hidden");
            video.play().catch(() => {});
            saveProgress();
          } 
        }
      ]);
    }
  }
}

beginBtn.addEventListener("click", () => {
  showStory();
  music.play().catch(() => {});
});

continueHint.addEventListener("click", (e) => {
  e.stopPropagation();
  advance();
});

story.addEventListener("click", (e) => {
  if (e.target.closest("#buttons") || e.target.closest("#muteBtn") || e.target.closest("#continueHint")) return;

  if (overlay.classList.contains("visible")) {
    overlay.classList.remove("visible");
    return;
  }

  if (!continueHint.classList.contains("visible")) {
    continueHint.classList.add("visible");
  }
});

muteBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  music.muted = !music.muted;
  muteBtn.textContent = music.muted ? "🔇" : "🔊";
});

music.play().catch(() => {});
loadProgress();
if (state.section !== "title" || state.page > 0) {
  showStory();
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
