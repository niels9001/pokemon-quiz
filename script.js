(() => {
  "use strict";

  // ---------- Configuratie ----------
  const NUM_CHOICES = 4;
  const ARTWORK_URL = (id) =>
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  const FALLBACK_URL = (id) =>
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

  const CORRECT_MESSAGES = [
    "Goed gedaan! 🎉",
    "Super! ⭐",
    "Helemaal goed! 🙌",
    "Knap hoor! 💪",
    "Yes! 🥳",
    "Top! 👍",
  ];
  const WRONG_PREFIX = [
    "Bijna!",
    "Helaas!",
    "Net niet!",
    "Volgende keer beter!",
  ];

  // ---------- State ----------
  const state = {
    correct: 0,
    total: 0,
    currentAnswerId: null,
    locked: false,
    preloaded: null, // { question, imgPromise }
  };

  // ---------- DOM ----------
  const imgEl = document.getElementById("pokemon-image");
  const loaderEl = document.getElementById("image-loader");
  const choicesEl = document.getElementById("choices");
  const feedbackEl = document.getElementById("feedback");
  const nextBtn = document.getElementById("next-btn");
  const scoreCorrectEl = document.getElementById("score-correct");
  const scoreTotalEl = document.getElementById("score-total");

  // ---------- Helpers ----------
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildQuestion() {
    if (!Array.isArray(POKEMON_LIST) || POKEMON_LIST.length < NUM_CHOICES) {
      throw new Error("Pokémon-lijst is leeg of te klein.");
    }
    const answer = pickRandom(POKEMON_LIST);
    const wrongPool = POKEMON_LIST.filter((p) => p.id !== answer.id);
    const wrongs = [];
    const usedIds = new Set([answer.id]);
    while (wrongs.length < NUM_CHOICES - 1) {
      const candidate = pickRandom(wrongPool);
      if (!usedIds.has(candidate.id)) {
        usedIds.add(candidate.id);
        wrongs.push(candidate);
      }
    }
    const choices = shuffle([answer, ...wrongs]);
    return { answer, choices };
  }

  function preloadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(url);
      img.onerror = () => reject(new Error("img failed: " + url));
      img.src = url;
    });
  }

  async function loadPokemonImage(id) {
    try {
      return await preloadImage(ARTWORK_URL(id));
    } catch {
      return await preloadImage(FALLBACK_URL(id));
    }
  }

  function preloadNextQuestion() {
    try {
      const q = buildQuestion();
      const imgPromise = loadPokemonImage(q.answer.id).catch(() => null);
      state.preloaded = { question: q, imgPromise };
    } catch {
      state.preloaded = null;
    }
  }

  // ---------- Renderen ----------
  function setScore() {
    scoreCorrectEl.textContent = state.correct;
    scoreTotalEl.textContent = state.total;
  }

  function renderChoices(choices) {
    choicesEl.innerHTML = "";
    for (const choice of choices) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.textContent = choice.name;
      btn.dataset.id = String(choice.id);
      btn.addEventListener("click", () => handleAnswer(btn, choice));
      choicesEl.appendChild(btn);
    }
  }

  function handleAnswer(btn, choice) {
    if (state.locked) return;
    state.locked = true;
    state.total += 1;

    const buttons = Array.from(choicesEl.querySelectorAll(".choice"));
    const isCorrect = choice.id === state.currentAnswerId;

    for (const b of buttons) {
      b.disabled = true;
      const id = Number(b.dataset.id);
      if (id === state.currentAnswerId) {
        b.classList.add("correct");
      } else if (b === btn) {
        b.classList.add("wrong");
      } else {
        b.classList.add("dim");
      }
    }

    if (isCorrect) {
      state.correct += 1;
      feedbackEl.textContent = pickRandom(CORRECT_MESSAGES);
      feedbackEl.className = "feedback correct";
    } else {
      const correctName =
        POKEMON_LIST.find((p) => p.id === state.currentAnswerId)?.name ?? "?";
      feedbackEl.textContent = `${pickRandom(WRONG_PREFIX)} Het was ${correctName}.`;
      feedbackEl.className = "feedback wrong";
    }

    setScore();
    nextBtn.hidden = false;
    nextBtn.focus();

    // Preload de volgende vraag terwijl het kind het antwoord leest
    if (!state.preloaded) preloadNextQuestion();
  }

  async function showQuestion(question, imgPromise) {
    state.locked = true;
    state.currentAnswerId = question.answer.id;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    nextBtn.hidden = true;

    renderChoices(question.choices);

    imgEl.classList.add("loading");
    imgEl.alt = "Welke Pokémon is dit?";
    loaderEl.classList.add("visible");

    let url;
    try {
      url = await (imgPromise ?? loadPokemonImage(question.answer.id));
    } catch {
      url = FALLBACK_URL(question.answer.id);
    }

    imgEl.src = url ?? FALLBACK_URL(question.answer.id);
    imgEl.onload = () => {
      imgEl.classList.remove("loading");
      loaderEl.classList.remove("visible");
      state.locked = false;
    };
    imgEl.onerror = () => {
      imgEl.classList.remove("loading");
      loaderEl.classList.remove("visible");
      state.locked = false;
    };
  }

  function nextQuestion() {
    let q, imgPromise;
    if (state.preloaded) {
      q = state.preloaded.question;
      imgPromise = state.preloaded.imgPromise;
      state.preloaded = null;
    } else {
      q = buildQuestion();
      imgPromise = loadPokemonImage(q.answer.id);
    }
    showQuestion(q, imgPromise);
    // Begin alvast de volgende te laden
    preloadNextQuestion();
  }

  // ---------- Init ----------
  nextBtn.addEventListener("click", nextQuestion);

  // Toetsenbordsupport: 1-4 voor antwoorden, Enter/Space voor volgende
  document.addEventListener("keydown", (e) => {
    if (!nextBtn.hidden && (e.key === "Enter" || e.key === " ")) {
      const active = document.activeElement;
      if (active === nextBtn) return; // standaardgedrag
      e.preventDefault();
      nextBtn.click();
      return;
    }
    if (state.locked) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= NUM_CHOICES) {
      const buttons = choicesEl.querySelectorAll(".choice");
      const target = buttons[n - 1];
      if (target) target.click();
    }
  });

  setScore();
  nextQuestion();
})();
