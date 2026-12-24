const solutions = [
  ["hora de aventura", "adventure time"],
  ["michael jackson"],
  ["lego", "legos"],
  ["reloj", "un reloj", "reloj de arena", "un reloj de arena"]
];

const solved = new Set();
const foundStars = new Set();
const forms = document.querySelectorAll(".answer-form");
const progressText = document.getElementById("progressText");
const progressTrack = document.querySelector(".progress-track");
const progressFill = document.getElementById("progressFill");
const unlocked = document.getElementById("unlocked");
const gift = document.getElementById("gift");
const letter = document.getElementById("letter");
const closing = document.querySelector(".closing");
const toast = document.getElementById("toast");

function normalize(value) {
  return value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function updateProgress() {
  const completed = solved.size + Number(foundStars.size === 3);
  progressText.textContent = `${completed} / 5`;
  progressFill.style.width = `${(completed / 5) * 100}%`;
  progressTrack.setAttribute("aria-valuenow", String(completed));

  if (completed === 5 && !unlocked.classList.contains("visible")) {
    unlocked.classList.add("visible");
    showToast("¡Aventura navideña completada! Tu regalo está listo.");
    window.setTimeout(() => {
      unlocked.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 450);
  }
}

forms.forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const index = Number(form.dataset.form);
    const input = form.querySelector("input");
    const feedback = document.getElementById(`feedback${index}`);
    const answer = normalize(input.value);

    if (!answer) {
      feedback.textContent = "Escribe una respuesta para continuar.";
      input.focus();
      return;
    }

    if (solutions[index].includes(answer)) {
      if (!solved.has(index)) {
        solved.add(index);
        document.querySelector(`[data-clue="${index}"]`).classList.add("solved");
        const lock = document.getElementById(`lock${index}`);
        lock.setAttribute("aria-label", "Completada");
        updateProgress();
      }

      feedback.textContent = "¡Pista encontrada! Muy bien.";
      feedback.className = "feedback good";
      input.disabled = true;
      form.querySelector("button").disabled = true;
    } else {
      feedback.textContent = "No es esa. ¡Prueba otra vez! Puedes encontrar la respuesta.";
      feedback.className = "feedback";
      input.select();
    }
  });
});

document.querySelectorAll(".star-button").forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.star);

    if (foundStars.has(index)) {
      return;
    }

    foundStars.add(index);
    button.classList.add("found");
    button.setAttribute("aria-pressed", "true");

    if (foundStars.size === 3) {
      document.getElementById("starChallenge").classList.add("solved");
      const lock = document.getElementById("starLock");
      lock.setAttribute("aria-label", "Completada");
      const feedback = document.getElementById("starFeedback");
      feedback.textContent = "¡Árbol iluminado! Tu Navidad ya brilla.";
      feedback.className = "feedback good";
      updateProgress();
    } else {
      const feedback = document.getElementById("starFeedback");
      feedback.textContent = `¡Luz encendida! Te falta${foundStars.size === 1 ? "n" : ""} ${3 - foundStars.size} más.`;
      feedback.className = "feedback good";
    }
  });
});

document.getElementById("startButton").addEventListener("click", () => {
  document.getElementById("mission").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("revealButton").addEventListener("click", () => {
  gift.classList.add("revealed");
  gift.setAttribute("aria-hidden", "false");
  gift.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("letterButton").addEventListener("click", () => {
  letter.classList.add("revealed");
  letter.setAttribute("aria-hidden", "false");
  closing.classList.add("revealed");
  closing.setAttribute("aria-hidden", "false");

  const confetti = document.querySelector(".confetti");
  const colors = ["#a9433e", "#d3b35e", "#3d704d", "#efe4c8", "#f4f0e2"];

  for (let index = 0; index < 36; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${(index * 37) % 100}%`;
    piece.style.animationDelay = `${(index % 9) * 0.12}s`;
    piece.style.animationDuration = `${3 + (index % 5) * 0.35}s`;
    piece.style.backgroundColor = colors[index % colors.length];
    confetti.append(piece);
  }

  letter.scrollIntoView({ behavior: "smooth", block: "start" });
});
