    # 🛠 Technical Requirements – Quiz App

## 1. Overview

The Quiz App is a **single-page web application** built with **vanilla JavaScript (ES6)** using **OOP principles**. The app allows users to attempt a quiz, reset answers, and see a final score with pass/fail feedback. Answers are temporarily saved using `localStorage`.

---

## 2. Functional Requirements

| ID  | Feature                      | Description                                                          |
| --- | ---------------------------- | -------------------------------------------------------------------- |
| FR1 | Display all questions        | All quiz questions must be visible at once.                          |
| FR2 | Question types               | Support multiple-choice (single selection) and true/false questions. |
| FR3 | Answer selection             | User can select **one answer per question**.                         |
| FR4 | Submit quiz                  | User can submit quiz and see final score and pass/fail status.       |
| FR5 | Reset answers                | Reset button clears all selected answers **in UI and localStorage**. |
| FR6 | Score calculation            | Calculate score as the number of correct answers.                    |
| FR7 | Pass/fail feedback           | Pass if score ≥ 70%, otherwise fail. Display message with score.     |
| FR8 | Temporary persistence        | Save answers in `localStorage` during an active attempt.             |
| FR9 | Fresh start after completion | After finishing the quiz, refreshing should start a new attempt.     |

---

## 3. Non-Functional Requirements

| ID   | Requirement     | Description                                                                             |
| ---- | --------------- | --------------------------------------------------------------------------------------- |
| NFR1 | Browser support | Must work on modern browsers (Chrome, Firefox, Edge).                                   |
| NFR2 | Performance     | Quiz should load instantly, with fast DOM updates.                                      |
| NFR3 | Security        | No sensitive data stored. Only answers saved temporarily.                               |
| NFR4 | Code quality    | Code must follow **OOP principles**: classes, inheritance, encapsulation, polymorphism. |
| NFR5 | Readability     | Clear variable/method naming and comments explaining logic.                             |
| NFR6 | Extensibility   | Easy to add new questions or new question types.                                        |

---

## 4. Technical Design

### 4.1 Classes

- `QuizApp`
  - Manages quiz lifecycle: start, submit, reset.
  - Holds list of `Question` objects.
  - Handles `localStorage` persistence.
- `Question` (Base Class)
  - Properties: `id`, `text`, `options`, `correctAnswer`.
  - Methods: `render()`, `checkAnswer()`.
- `MultipleChoiceQuestion` (inherits `Question`)
  - Overrides `render()` to show radio buttons.
- `TrueFalseQuestion` (inherits `Question`)
  - Overrides `render()` to show true/false options.
- Optional: `Result` class to encapsulate score calculation and feedback.

### 4.2 Data Storage

- Questions stored in **JavaScript array of objects**.
- Answers saved in `localStorage` under key `quizAnswers`.

### 4.3 UI Components

- Quiz container (div)
- Question cards
- Option inputs (radio buttons)
- Submit button
- Reset button
- Result display (score + pass/fail)

---

## 5. Event Handling

| Event             | Handler                                                       |
| ----------------- | ------------------------------------------------------------- |
| `click` on option | Save selected answer in `localStorage`                        |
| `click` on Submit | Calculate score, show result, clear `localStorage`            |
| `click` on Reset  | Clear selected answers, clear `localStorage`, refresh UI      |
| `window.load`     | Load saved answers from `localStorage` (if quiz not finished) |

---

## 6. Persistence Logic

1. When user selects an option:
   - Update `localStorage` with `{questionId: selectedAnswer}`.
2. On page load:
   - Check if `localStorage` has answers.
   - If yes, pre-fill answers in the UI.
3. On submit:
   - Calculate score.
   - Clear `localStorage`.
4. On reset:
   - Clear UI selections.
   - Clear `localStorage`.

---

## 7. Constraints

- Must use **vanilla JS** (no frameworks).
- Must use **ES6 classes**.
- No backend required; everything is client-side.
- Must handle at least 10 questions (mix of multiple-choice & true/false).

---

## 8. Optional Enhancements

- Styling with CSS for better UX.
- Animations on submit/reset.
- Highlight correct/incorrect answers after submission.
- Support for categories or question grouping.
