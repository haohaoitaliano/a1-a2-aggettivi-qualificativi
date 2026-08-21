const choices = [
  { prompt: "cane · maschile singolare", options: ["un cane bianca", "un cane bianchi", "un cane bianco", "un cane bianche"], answer: 2, tip: "cane 是阳性单数：bianco。" },
  { prompt: "casa · femminile singolare", options: ["una casa bello", "una casa bella", "una casa belli", "una casa belle"], answer: 1, tip: "casa 是阴性单数：bella。" },
  { prompt: "letto · maschile singolare", options: ["un letto grande", "un letto grandi", "un letto granda", "un letto grando"], answer: 0, tip: "-e 结尾的形容词单数不分阴阳性：grande。" },
  { prompt: "ragazza · femminile singolare", options: ["una ragazza simpatico", "una ragazza simpatici", "una ragazza simpatica", "una ragazza simpatiche"], answer: 2, tip: "ragazza 是阴性单数：simpatica。" },
  { prompt: "film · maschile singolare", options: ["un film americano", "un film americana", "un film americane", "un film americani"], answer: 0, tip: "film 在这里是阳性单数：americano。" },
  { prompt: "ragazzi · maschile plurale", options: ["due ragazzi italiano", "due ragazzi italiani", "due ragazzi italiane", "due ragazzi italiana"], answer: 1, tip: "ragazzi 是阳性复数：italiani。" },
  { prompt: "macchine · femminile plurale", options: ["due macchine rosso", "due macchine rossi", "due macchine rosse", "due macchine rossa"], answer: 2, tip: "macchine 是阴性复数：rosse。" },
  { prompt: "lavoro · maschile singolare", options: ["un lavoro stressante", "un lavoro stressanti", "un lavoro stressanta", "un lavoro stressanto"], answer: 0, tip: "stressante 以 -e 结尾，单数形式不变。" }
];

const corrections = [
  { wrong: "La temperatura primaverile è freddi.", answer: "La temperatura primaverile è fredda.", tip: "temperatura：阴性单数 → fredda" },
  { wrong: "I mesi estivi sono caldo.", answer: "I mesi estivi sono caldi.", tip: "mesi：阳性复数 → caldi" },
  { wrong: "Il 15 agosto è una festa nazionali.", answer: "Il 15 agosto è una festa nazionale.", tip: "festa：阴性单数；-e 结尾 → nazionale" },
  { wrong: "D’estate c’è pioggia abbondanti.", answer: "D’estate c’è pioggia abbondante.", tip: "pioggia：阴性单数；-e 结尾 → abbondante" },
  { wrong: "D’autunno comincia l’anno scolastica.", answer: "D’autunno comincia l’anno scolastico.", tip: "anno：阳性单数 → scolastico" },
  { wrong: "Il primo maggio è un giorno festivi.", answer: "Il primo maggio è un giorno festivo.", tip: "giorno：阳性单数 → festivo" },
  { wrong: "Le località sciistiche sono pieno di turisti.", answer: "Le località sciistiche sono piene di turisti.", tip: "località：阴性复数 → piene" },
  { wrong: "Il Carnevale di Venezia è molto famosa.", answer: "Il Carnevale di Venezia è molto famoso.", tip: "Carnevale：阳性单数 → famoso" }
];

const blanks = [
  { parts: ["La mia insegnante è molto ", ", ma dà esercizi abbastanza ", "."], labels: ["gentile", "difficile"], answers: ["gentile", "difficili"], tip: "insegnante 是单数；esercizi 是阳性复数。" },
  { parts: ["Paolo ha due sorelle ", ". Sono molto ", " e ", "."], labels: ["piccolo", "simpatico", "allegro"], answers: ["piccole", "simpatiche", "allegre"], tip: "三个形容词都描述复数的 sorelle。" },
  { parts: ["In centro ci sono molti negozi ", " e alcune pasticcerie molto ", "."], labels: ["italiano", "famoso"], answers: ["italiani", "famose"], tip: "negozi 是阳性复数；pasticcerie 是阴性复数。" },
  { parts: ["Marta vive in una casa ", " con due camere molto ", "."], labels: ["grande", "luminoso"], answers: ["grande", "luminose"], tip: "casa 是单数；camere 是阴性复数。" },
  { parts: ["Luca e Anna hanno due figli ", ", ma sono bambini molto ", "."], labels: ["piccolo", "tranquillo"], answers: ["piccoli", "tranquilli"], tip: "figli 和 bambini 都是阳性复数。" },
  { parts: ["In questa scuola ci sono studenti ", ", ", " e ", "."], labels: ["cinese", "italiano", "spagnolo"], answers: ["cinesi", "italiani", "spagnoli"], tip: "studenti 是阳性复数。注意 cinese → cinesi。" },
  { parts: ["Oggi indosso una maglietta ", ", dei pantaloni ", " e delle scarpe molto ", "."], labels: ["bianco", "nero", "comodo"], answers: ["bianca", "neri", "comode"], tip: "分别配合 maglietta、pantaloni 和 scarpe。" },
  { parts: ["Roma e Firenze sono città molto ", ", ma in estate sono anche molto ", " e ", "."], labels: ["bello", "caldo", "affollato"], answers: ["belle", "calde", "affollate"], tip: "这里的三个形容词都描述两座 città：阴性复数。" }
];

let selected = Array(8).fill(null);
let correctionValues = Array(8).fill("");
let correctionsChecked = false;
let blankValues = blanks.map((question) => question.answers.map(() => ""));
let blanksChecked = false;

const normalize = (value) => value.trim().toLocaleLowerCase("it").replace(/[’‘`]/g, "'").replace(/\s+/g, " ").replace(/\s+([,.!?])/g, "$1");
const number = (index) => String(index + 1).padStart(2, "0");
const mark = (ok) => `<span aria-hidden="true" class="mark ${ok ? "right" : "wrong"}">${ok ? "✓" : "×"}</span>`;

function renderChoices() {
  document.querySelector("#choice-grid").innerHTML = choices.map((question, index) => {
    const options = question.options.map((option, optionIndex) => {
      const isSelected = selected[index] === optionIndex;
      const isCorrect = optionIndex === question.answer;
      const show = selected[index] !== null && (isSelected || isCorrect);
      const classes = ["option", isSelected && "selected", show && isCorrect && "correct", show && isSelected && !isCorrect && "incorrect"].filter(Boolean).join(" ");
      return `<label class="${classes}"><input type="radio" name="q-${index}" value="${optionIndex}" ${isSelected ? "checked" : ""}><span class="letter">${String.fromCharCode(65 + optionIndex)}</span><span>${option}</span>${show ? mark(isCorrect) : ""}</label>`;
    }).join("");
    const feedback = selected[index] === null ? "" : `<p class="feedback ${selected[index] === question.answer ? "good" : "try"}">${question.tip}</p>`;
    return `<article class="question-card choice-card"><div class="q-meta"><strong>${number(index)}</strong><span>${question.prompt}</span></div><fieldset><legend class="sr-only">第 ${index + 1} 题</legend>${options}</fieldset>${feedback}</article>`;
  }).join("");
  document.querySelectorAll("#choice-grid input").forEach((input) => input.addEventListener("change", (event) => {
    const target = event.currentTarget;
    selected[Number(target.name.slice(2))] = Number(target.value);
    renderChoices();
    updateStatus();
  }));
}

function renderCorrections() {
  document.querySelector("#writing-list").innerHTML = corrections.map((question, index) => {
    const ok = normalize(correctionValues[index]) === normalize(question.answer);
    const status = correctionsChecked ? ok ? "passed" : "needs-work" : "";
    const feedback = !correctionsChecked ? "" : `<p class="feedback ${ok ? "good" : "try"}">${mark(ok)} ${ok ? "Benissimo!" : question.tip}${ok ? "" : `<span class="answer-line">答案：${question.answer}</span>`}</p>`;
    return `<article class="writing-card ${status}"><span class="big-num">${number(index)}</span><div class="writing-content"><p class="wrong-sentence">${question.wrong}</p><label><span class="sr-only">第 ${index + 1} 题的完整正确句子</span><input data-index="${index}" value="${correctionValues[index].replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" placeholder="Scrivi qui la frase completa…" spellcheck="false" autocomplete="off"></label>${feedback}</div></article>`;
  }).join("");
  document.querySelectorAll("#writing-list input").forEach((input) => input.addEventListener("input", (event) => {
    correctionValues[Number(event.currentTarget.dataset.index)] = event.currentTarget.value;
    if (correctionsChecked) {
      correctionsChecked = false;
      document.querySelectorAll("#writing-list .writing-card").forEach((card) => card.classList.remove("passed", "needs-work"));
      document.querySelectorAll("#writing-list .feedback").forEach((feedback) => feedback.remove());
      updateStatus();
    }
  }));
}

function renderBlanks() {
  document.querySelector("#blank-list").innerHTML = blanks.map((question, questionIndex) => {
    const allOk = question.answers.every((answer, blankIndex) => normalize(blankValues[questionIndex][blankIndex]) === normalize(answer));
    const status = blanksChecked ? allOk ? "passed" : "needs-work" : "";
    const fragments = question.labels.map((label, blankIndex) => {
      const ok = normalize(blankValues[questionIndex][blankIndex]) === normalize(question.answers[blankIndex]);
      const inputStatus = blanksChecked ? ok ? "correct-input" : "wrong-input" : "";
      const value = blankValues[questionIndex][blankIndex].replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      return `<span class="fragment">${question.parts[blankIndex]}<label class="inline-blank ${inputStatus}"><small>(${label})</small><input data-question="${questionIndex}" data-blank="${blankIndex}" aria-label="第 ${questionIndex + 1} 题，${label} 的正确形式" value="${value}" spellcheck="false" autocomplete="off"></label></span>`;
    }).join("");
    const feedback = !blanksChecked ? "" : `<p class="feedback ${allOk ? "good" : "try"}">${mark(allOk)} ${allOk ? "Tutto giusto!" : question.tip}${allOk ? "" : `<span class="answer-line">答案：${question.answers.join(" / ")}</span>`}</p>`;
    return `<article class="blank-card ${status}"><span class="big-num">${number(questionIndex)}</span><div class="sentence-flow">${fragments}${question.parts[question.parts.length - 1]}${feedback}</div></article>`;
  }).join("");
  document.querySelectorAll("#blank-list input").forEach((input) => input.addEventListener("input", (event) => {
    const target = event.currentTarget;
    blankValues[Number(target.dataset.question)][Number(target.dataset.blank)] = target.value;
    if (blanksChecked) {
      blanksChecked = false;
      document.querySelectorAll("#blank-list .blank-card").forEach((card) => card.classList.remove("passed", "needs-work"));
      document.querySelectorAll("#blank-list .inline-blank").forEach((blank) => blank.classList.remove("correct-input", "wrong-input"));
      document.querySelectorAll("#blank-list .feedback").forEach((feedback) => feedback.remove());
      updateStatus();
    }
  }));
}

function updateStatus() {
  const choiceCorrect = selected.filter((value, index) => value === choices[index].answer).length;
  const correctionCorrect = corrections.filter((question, index) => normalize(correctionValues[index]) === normalize(question.answer)).length;
  const blankCorrect = blanks.filter((question, index) => question.answers.every((answer, blankIndex) => normalize(blankValues[index][blankIndex]) === normalize(answer))).length;
  const answered = selected.filter((value) => value !== null).length + (correctionsChecked ? 8 : 0) + (blanksChecked ? 8 : 0);
  const totalCorrect = choiceCorrect + (correctionsChecked ? correctionCorrect : 0) + (blanksChecked ? blankCorrect : 0);
  const allChecked = answered === 24;
  const progress = Math.round(answered / 24 * 100);
  document.querySelector("#score").innerHTML = `${totalCorrect}<small>/24 corrette</small>`;
  document.querySelector("#progress-bar").style.width = `${progress}%`;
  document.querySelector("#progress-percent").textContent = `${progress}%`;
  document.querySelector("#result-score").textContent = allChecked ? `${totalCorrect} / 24` : "Ci sei quasi.";
  document.querySelector("#result-message").textContent = !allChecked ? "完成练习，看看形容词是否与名词“步调一致”。" : totalCorrect === 24 ? "Perfetto! 每个形容词都找到了正确的位置。" : totalCorrect >= 19 ? "Molto bene! 再看看带提示的题目，就很接近满分了。" : "Buon lavoro! 根据提示修改答案，再检查一次。";
}

document.querySelector("#check-corrections").addEventListener("click", () => { correctionsChecked = true; renderCorrections(); updateStatus(); });
document.querySelector("#check-blanks").addEventListener("click", () => { blanksChecked = true; renderBlanks(); updateStatus(); });
document.querySelector("#check-all").addEventListener("click", () => {
  correctionsChecked = true;
  blanksChecked = true;
  renderCorrections();
  renderBlanks();
  updateStatus();
  document.querySelector("#results").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#reset").addEventListener("click", () => {
  selected = Array(8).fill(null);
  correctionValues = Array(8).fill("");
  correctionsChecked = false;
  blankValues = blanks.map((question) => question.answers.map(() => ""));
  blanksChecked = false;
  renderChoices();
  renderCorrections();
  renderBlanks();
  updateStatus();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

renderChoices();
renderCorrections();
renderBlanks();
updateStatus();
