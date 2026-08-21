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

const app = document.querySelector("#practice-app");
let parte = 0;
let item = 0;
let selected = Array(choices.length).fill(null);
let correctionValues = Array(corrections.length).fill("");
let correctionChecked = Array(corrections.length).fill(false);
let blankValues = blanks.map((question) => question.answers.map(() => ""));
let blankChecked = Array(blanks.length).fill(false);

const normalize = (value) => value.trim().toLocaleLowerCase("it").replace(/[’‘`]/g, "'").replace(/\s+/g, " ").replace(/\s+([,.!?])/g, "$1");
const escapeValue = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const mark = (ok) => `<span aria-hidden="true" class="mark ${ok ? "right" : "wrong"}">${ok ? "✓" : "×"}</span>`;

function frame(title, subtitle, body, action = "") {
  return `<div class="practice-page">
    <header class="practice-top"><div class="brand"><span>A1</span> ITALIANO</div><div class="parte-progress">Parte ${parte + 1} di 3</div></header>
    <section class="practice-heading"><p>AGGETTIVI IN ACCORDO</p><h1>${title}</h1><span>${subtitle}</span></section>
    <section class="single-task">${body}</section>
    <div class="task-actions">${action}</div>
  </div>`;
}

function nextAction(isCorrect, isLast) {
  if (!isCorrect) return "";
  return `<button class="flow-button" id="next-step">${isLast ? "Continua" : "Prossima"} <span>→</span></button>`;
}

function renderChoice() {
  const question = choices[item];
  const current = selected[item];
  const correct = current === question.answer;
  const options = question.options.map((option, optionIndex) => {
    const chosen = current === optionIndex;
    const answer = optionIndex === question.answer;
    const reveal = current !== null && (chosen || answer);
    const classes = ["option", chosen && "selected", reveal && answer && "correct", reveal && chosen && !answer && "incorrect"].filter(Boolean).join(" ");
    return `<label class="${classes}"><input type="radio" name="choice" value="${optionIndex}" ${chosen ? "checked" : ""}><span class="letter">${String.fromCharCode(65 + optionIndex)}</span><span>${option}</span>${reveal ? mark(answer) : ""}</label>`;
  }).join("");
  const feedback = current === null ? "" : `<p class="feedback ${correct ? "good" : "try"}">${question.tip}</p>`;
  app.innerHTML = frame("Scegli la frase corretta.", "选择正确的句子。", `<div class="focus-card"><p class="task-context">${question.prompt}</p><fieldset><legend class="sr-only">选择正确句子</legend>${options}</fieldset>${feedback}</div>`, nextAction(correct, item === choices.length - 1));
  app.querySelectorAll('input[name="choice"]').forEach((input) => input.addEventListener("change", (event) => { selected[item] = Number(event.currentTarget.value); render(); }));
  bindNext();
}

function renderCorrection() {
  const question = corrections[item];
  const correct = normalize(correctionValues[item]) === normalize(question.answer);
  const checked = correctionChecked[item];
  const feedback = !checked ? "" : `<p class="feedback ${correct ? "good" : "try"}">${mark(correct)} ${correct ? "Benissimo!" : question.tip}${correct ? "" : `<span class="answer-line">答案：${question.answer}</span>`}</p>`;
  const body = `<div class="focus-card ${checked ? correct ? "passed" : "needs-work" : ""}"><p class="wrong-sentence">${question.wrong}</p><label><span class="sr-only">写出完整的正确句子</span><input class="sentence-input" id="correction-input" value="${escapeValue(correctionValues[item])}" placeholder="Scrivi qui la frase completa…" spellcheck="false" autocomplete="off"></label>${feedback}</div>`;
  const action = checked && correct ? nextAction(true, item === corrections.length - 1) : `<button class="flow-button" id="check-answer">Controlla <span>✓</span></button>`;
  app.innerHTML = frame("Correggi la frase.", "写出完整的正确句子。", body, action);
  app.querySelector("#correction-input").addEventListener("input", (event) => { correctionValues[item] = event.currentTarget.value; correctionChecked[item] = false; });
  app.querySelector("#check-answer")?.addEventListener("click", () => { correctionChecked[item] = true; render(); });
  bindNext();
}

function renderBlank() {
  const question = blanks[item];
  const correct = question.answers.every((answer, index) => normalize(blankValues[item][index]) === normalize(answer));
  const checked = blankChecked[item];
  const sentence = question.labels.map((label, index) => {
    const fieldCorrect = normalize(blankValues[item][index]) === normalize(question.answers[index]);
    const status = checked ? fieldCorrect ? "correct-input" : "wrong-input" : "";
    return `<span class="fragment">${question.parts[index]}<label class="inline-blank ${status}"><small>(${label})</small><input data-blank="${index}" aria-label="${label} 的正确形式" value="${escapeValue(blankValues[item][index])}" spellcheck="false" autocomplete="off"></label></span>`;
  }).join("") + question.parts[question.parts.length - 1];
  const feedback = !checked ? "" : `<p class="feedback ${correct ? "good" : "try"}">${mark(correct)} ${correct ? "Tutto giusto!" : question.tip}${correct ? "" : `<span class="answer-line">答案：${question.answers.join(" / ")}</span>`}</p>`;
  const body = `<div class="focus-card ${checked ? correct ? "passed" : "needs-work" : ""}"><div class="sentence-flow">${sentence}</div>${feedback}</div>`;
  const action = checked && correct ? nextAction(true, item === blanks.length - 1) : `<button class="flow-button" id="check-answer">Controlla <span>✓</span></button>`;
  app.innerHTML = frame("Completa la frase.", "把形容词变成正确的形式。", body, action);
  app.querySelectorAll("[data-blank]").forEach((input) => input.addEventListener("input", (event) => { blankValues[item][Number(event.currentTarget.dataset.blank)] = event.currentTarget.value; blankChecked[item] = false; }));
  app.querySelector("#check-answer")?.addEventListener("click", () => { blankChecked[item] = true; render(); });
  bindNext();
}

function bindNext() {
  app.querySelector("#next-step")?.addEventListener("click", () => {
    const length = parte === 0 ? choices.length : parte === 1 ? corrections.length : blanks.length;
    if (item < length - 1) item += 1;
    else { parte += 1; item = 0; }
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  });
}

function renderResult() {
  app.innerHTML = `<div class="practice-page result-page"><header class="practice-top"><div class="brand"><span>A1</span> ITALIANO</div><div class="parte-progress">Completato</div></header><section class="completion-card"><span class="completion-mark">✓</span><p>OTTIMO LAVORO</p><h1>Bravissimo!</h1><p class="completion-copy">你已经完成了三个部分。形容词与名词都配合正确。</p><button class="flow-button light" id="restart">Ricomincia</button></section></div>`;
  app.querySelector("#restart").addEventListener("click", reset);
}

function reset() {
  parte = 0; item = 0; selected = Array(choices.length).fill(null); correctionValues = Array(corrections.length).fill(""); correctionChecked = Array(corrections.length).fill(false); blankValues = blanks.map((question) => question.answers.map(() => "")); blankChecked = Array(blanks.length).fill(false); window.scrollTo({ top: 0, behavior: "smooth" }); render();
}

function render() {
  if (parte === 0) renderChoice();
  else if (parte === 1) renderCorrection();
  else if (parte === 2) renderBlank();
  else renderResult();
}

render();
