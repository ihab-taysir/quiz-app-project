/* File: app.js
   ==============================
   Quiz App built with OOP (ES6 Classes)
   - All questions are rendered dynamically
   - Answers saved in localStorage during attempt
   - Reset clears answers + storage
   - Submit shows score and clears storage (new attempt after refresh)
*/

// ==== Constants ====
const STORAGE_KEY = "quizApp:v1";
const PASS_THRESHOLD = 0.7; // 70%

// ==== Utilities ====
function saveToStorage(obj) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
}

function readFromStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function clearStorage() {
  localStorage.removeItem(STORAGE_KEY);
}

// ==== Question Base Class ====
class Question {
  // private fields
  #id;
  #text;
  #options;
  #correctIndex;
  #selectedIndex;

  constructor(id, text, options, correctIndex) {
    this.#id = String(id);
    this.#text = text;
    this.#options = options.slice();
    this.#correctIndex = correctIndex;
    this.#selectedIndex = null;
  }

  get id() {
    return this.#id;
  }
  get text() {
    return this.#text;
  }
  get options() {
    return this.#options.slice();
  }
  get selectedIndex() {
    return this.#selectedIndex;
  }

  set selectedIndex(idx) {
    if (idx === null) {
      this.#selectedIndex = null;
      return;
    }
    if (typeof idx !== "number" || idx < 0 || idx >= this.#options.length) {
      throw new Error("Invalid option index");
    }
    this.#selectedIndex = idx;
  }

  isCorrect() {
    return this.#selectedIndex === this.#correctIndex;
  }

  // render question card
  render(container, onChange) {
    const qEl = document.createElement("article");
    qEl.className = "question";
    qEl.dataset.qid = this.id;

    const h3 = document.createElement("h3");
    h3.textContent = this.text;
    qEl.appendChild(h3);

    const opts = document.createElement("div");
    opts.className = "options";

    this.options.forEach((opt, i) => {
      const label = document.createElement("label");
      label.className = "option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `q_${this.id}`;
      input.value = String(i);
      input.checked = this.selectedIndex === i;
      input.addEventListener("change", () => onChange(this, i));

      const span = document.createElement("span");
      span.textContent = opt;

      label.appendChild(input);
      label.appendChild(span);
      opts.appendChild(label);
    });

    qEl.appendChild(opts);
    container.appendChild(qEl);
  }

  serialize() {
    return { id: this.id, selectedIndex: this.selectedIndex };
  }

  restore(obj) {
    this.selectedIndex = obj?.selectedIndex ?? null;
  }
}

// ==== Inherited Classes ====
class MultipleChoiceQuestion extends Question {
  // can override render if we want to style differently
}

class TrueFalseQuestion extends Question {
  constructor(id, text, correctIsTrue) {
    super(id, text, ["True", "False"], correctIsTrue ? 0 : 1);
  }
}

// ==== Quiz Manager ====
class Quiz {
  #questions;
  #startedAt;
  #finished;

  constructor(questions = []) {
    this.#questions = questions;
    this.#startedAt = Date.now();
    this.#finished = false;
  }

  get total() {
    return this.#questions.length;
  }
  get answered() {
    return this.#questions.filter((q) => q.selectedIndex !== null).length;
  }
  get finished() {
    return this.#finished;
  }

  renderAll(container, kpis) {
    container.innerHTML = "";
    this.#questions.forEach((q) =>
      q.render(container, (question, idx) => {
        question.selectedIndex = idx;
        this.persist();
        this.updateKPIs(kpis);
      })
    );
    this.updateKPIs(kpis);
  }

  grade() {
    const correct = this.#questions.filter((q) => q.isCorrect()).length;
    const score = correct / this.total;
    return {
      correct,
      total: this.total,
      score,
      pass: score >= PASS_THRESHOLD,
    };
  }

  reset() {
    this.#questions.forEach((q) => (q.selectedIndex = null));
    this.#finished = false;
    this.#startedAt = Date.now();
    this.persist();
  }

  submit() {
    const result = this.grade();
    this.#finished = true;
    clearStorage(); // clear persistence after finishing
    return result;
  }

  persist() {
    const payload = {
      startedAt: this.#startedAt,
      finished: this.#finished,
      answers: this.#questions.map((q) => q.serialize()),
    };
    saveToStorage(payload);
  }

  restoreIfAny() {
    const data = readFromStorage();
    if (!data || data.finished) return false;
    data.answers?.forEach((a) => {
      const q = this.#questions.find((x) => x.id === a.id);
      if (q) q.restore(a);
    });
    this.#startedAt = data.startedAt || Date.now();
    this.#finished = false;
    return true;
  }
}

// ==== Seed Questions (10+) ====
const seedQuestions = [
  new MultipleChoiceQuestion(
    "1",
    "Which language is used for styling web pages?",
    ["HTML", "CSS", "JavaScript", "SQL"],
    1
  ),
  new MultipleChoiceQuestion(
    "2",
    "Which of the following is a primitive type in JavaScript?",
    ["Array", "Object", "Number", "Date"],
    2
  ),
  new MultipleChoiceQuestion(
    "3",
    "Which method adds an element to the end of an array?",
    ["push()", "pop()", "shift()", "slice()"],
    0
  ),
  new MultipleChoiceQuestion(
    "4",
    "Which operator checks both value and type?",
    ["==", "===", "!=", "||"],
    1
  ),
  new TrueFalseQuestion(
    "5",
    "localStorage is cleared automatically when the browser closes.",
    false
  ),
  new TrueFalseQuestion(
    "6",
    "The value of 'this' in a regular function depends on how it is called.",
    true
  ),
  new MultipleChoiceQuestion(
    "7",
    "Which event fires when an input value changes?",
    ["click", "input", "mouseover", "submit"],
    1
  ),
  new MultipleChoiceQuestion(
    "8",
    "What is the result of typeof null in JavaScript?",
    ['"null"', '"object"', '"undefined"', '"number"'],
    1
  ),
  new TrueFalseQuestion(
    "9",
    "JavaScript inheritance is based on the prototype chain.",
    true
  ),
  new MultipleChoiceQuestion(
    "10",
    "Which API stores simple key/value data in the browser?",
    ["Fetch API", "WebSocket", "localStorage", "Service Worker"],
    2
  ),
];

// ==== App Bootstrapping ====
const questionsContainer = document.getElementById("questions");
const resultEl = document.getElementById("result");
const resetBtn = document.getElementById("resetBtn");
const submitBtn = document.getElementById("submitBtn");
const kpiAnswered = document.getElementById("kpiAnswered");
const kpiTotal = document.getElementById("kpiTotal");
const attemptBadge = document.getElementById("attemptBadge");

const quiz = new Quiz(seedQuestions);

// define updateKPIs BEFORE renderAll
quiz.updateKPIs = ({ answeredEl, totalEl }) => {
  answeredEl.textContent = `${quiz.answered} answered`;
  totalEl.textContent = `${quiz.total} total`;
};

const restored = quiz.restoreIfAny();
quiz.renderAll(questionsContainer, {
  answeredEl: kpiAnswered,
  totalEl: kpiTotal,
});
kpiTotal.textContent = `${quiz.total} total`;
attemptBadge.textContent = restored ? "Restored attempt" : "New attempt";

// show result
function showResult(res) {
  resultEl.hidden = false;
  resultEl.className = "result " + (res.pass ? "pass" : "fail");
  const pct = Math.round(res.score * 100);
  resultEl.innerHTML = `<strong>Score:</strong> ${res.correct}/${
    res.total
  } — ${pct}%<br/>${res.pass ? "🎉 Passed!" : "❌ Failed (need ≥ 70%)"}`;
}

// event listeners
resetBtn.addEventListener("click", () => {
  quiz.reset();
  quiz.renderAll(questionsContainer, {
    answeredEl: kpiAnswered,
    totalEl: kpiTotal,
  });
  resultEl.hidden = true;
  attemptBadge.textContent = "New attempt";
});

submitBtn.addEventListener("click", () => {
  const res = quiz.submit();
  showResult(res);
  attemptBadge.textContent = "Finished";
  // disable inputs
  questionsContainer
    .querySelectorAll("input[type=radio]")
    .forEach((i) => (i.disabled = true));
});
