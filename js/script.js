document.addEventListener("DOMContentLoaded", () => {
  console.log("Piano ready!");

  const keys = document.querySelectorAll(".white, .black");

  // 🎹 Keyboard → Piano mapping (with # replaced by s)
  const keyMap = {
    // 4th Octave
    1: "C4", 2: "Cs4", 3: "D4", 4: "Ds4", 5: "E4",
    6: "F4", 7: "Fs4", 8: "G4", 9: "Gs4", 0: "A4",
    q: "As4", w: "B4",

    // 5th Octave
    e: "C5", r: "Cs5", t: "D5", y: "Ds5", u: "E5",
    i: "F5", o: "Fs5", p: "G5", a: "Gs5", s: "A5",
    d: "As5", f: "B5",

    // 6th Octave
    g: "C6", h: "Cs6", j: "D6", k: "Ds6", l: "E6",
    z: "F6", x: "Fs6", c: "G6", v: "Gs6", b: "A6",
    n: "As6", m: "B6"
  };

  Object.entries(keyMap).forEach(([kbdKey, note]) => {
    const el = document.querySelector(`[data-note='${note}']`);
    if (el) {
      const label = document.createElement("span");
      label.classList.add("key-label");
      label.textContent = kbdKey.toUpperCase();
      el.appendChild(label);
    }
  });

  // 🎵 Play sound function
  function playSound(note) {
    const audio = new Audio(`sounds/${note}.mp3`);
    audio.currentTime = 0;
    audio.play();
  }

  // 🖱️ Mouse click: play + visual
  keys.forEach(key => {
    key.addEventListener("mousedown", () => {
      const note = key.dataset.note.replace("#", "s");
      key.classList.add("active");
      playSound(note);
    });

    key.addEventListener("mouseup", () => {
      key.classList.remove("active");
    });

    key.addEventListener("mouseleave", () => {
      key.classList.remove("active");
    });
  });

  // ⌨️ Keyboard: hold key down = key stays active
  const pressedKeys = new Set();

  document.addEventListener("keydown", e => {
    const key = e.key.toLowerCase();
    if (pressedKeys.has(key)) return; // avoid repeat while held
    pressedKeys.add(key);

    let note = keyMap[key];
    if (!note) return;

    const keyEl = document.querySelector(`[data-note="${note.replace("#", "s")}"]`);
    if (keyEl) keyEl.classList.add("active");

    playSound(note);
  });

  document.addEventListener("keyup", e => {
    const key = e.key.toLowerCase();
    pressedKeys.delete(key);

    let note = keyMap[key];
    if (!note) return;

    const keyEl = document.querySelector(`[data-note="${note.replace("#", "s")}"]`);
    if (keyEl) keyEl.classList.remove("active");
  });

  const noteDisplay = document.getElementById("note-display");

// Function to show note on screen
  function showNote(note) {
    if (!noteDisplay) return;
    noteDisplay.textContent = note;
    noteDisplay.style.opacity = "1";
    clearTimeout(noteDisplay._timeout);
    noteDisplay._timeout = setTimeout(() => {
      noteDisplay.style.opacity = "0";
    }, 1000);
  }

  // When a key is pressed (by mouse)
  document.querySelectorAll(".white, .black").forEach((key) => {
    key.addEventListener("mousedown", () => {
      const note = key.dataset.note;
      showNote(note);
    });
  });

  // When a key is pressed (by keyboard)
  document.addEventListener("keydown", (e) => {
    const note = keyMap[e.key];
    if (note) {
      showNote(note);
    }
  });

  const themeToggle = document.getElementById("theme-toggle");
  const body = document.body;

// Load saved theme from localStorage
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
  }

  // Toggle theme on click
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("dark-mode");

    const isDark = body.classList.contains("dark-mode");
    themeToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    // Save preference
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });

  document.querySelectorAll(".song-title").forEach(btn => {
    btn.addEventListener("click", () => {
      const content = btn.nextElementSibling;
      content.classList.toggle("show");
    });
  });
});
