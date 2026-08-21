"use client";

import { useState } from "react";

const choices = [
  { prompt: "cane · maschile singolare", options: ["un cane bianca", "un cane bianchi", "un cane bianco", "un cane bianche"], answer: 2, tip: "cane 是阳性单数：bianco。" },
  { prompt: "casa · femminile singolare", options: ["una casa bello", "una casa bella", "una casa belli", "una casa belle"], answer: 1, tip: "casa 是阴性单数：bella。" },
  { prompt: "letto · maschile singolare", options: ["un letto grande", "un letto grandi", "un letto granda", "un letto grando"], answer: 0, tip: "-e 结尾的形容词单数不分阴阳性：grande。" },
  { prompt: "ragazza · femminile singolare", options: ["una ragazza simpatico", "una ragazza simpatici", "una ragazza simpatica", "una ragazza simpatiche"], answer: 2, tip: "ragazza 是阴性单数：simpatica。" },
  { prompt: "film · maschile singolare", options: ["un film americano", "un film americana", "un film americane", "un film americani"], answer: 0, tip: "film 在这里是阳性单数：americano。" },
  { prompt: "ragazzi · maschile plurale", options: ["due ragazzi italiano", "due ragazzi italiani", "due ragazzi italiane", "due ragazzi italiana"], answer: 1, tip: "ragazzi 是阳性复数：italiani。" },
  { prompt: "macchine · femminile plurale", options: ["due macchine rosso", "due macchine rossi", "due macchine rosse", "due macchine rossa"], answer: 2, tip: "macchine 是阴性复数：rosse。" },
  { prompt: "lavoro · maschile singolare", options: ["un lavoro stressante", "un lavoro stressanti", "un lavoro stressanta", "un lavoro stressanto"], answer: 0, tip: "stressante 以 -e 结尾，单数形式不变。" },
];

const corrections = [
  { wrong: "La temperatura primaverile è freddi.", answer: "La temperatura primaverile è fredda.", tip: "temperatura：阴性单数 → fredda" },
  { wrong: "I mesi estivi sono caldo.", answer: "I mesi estivi sono caldi.", tip: "mesi：阳性复数 → caldi" },
  { wrong: "Il 15 agosto è una festa nazionali.", answer: "Il 15 agosto è una festa nazionale.", tip: "festa：阴性单数；-e 结尾 → nazionale" },
  { wrong: "D’estate c’è pioggia abbondanti.", answer: "D’estate c’è pioggia abbondante.", tip: "pioggia：阴性单数；-e 结尾 → abbondante" },
  { wrong: "D’autunno comincia l’anno scolastica.", answer: "D’autunno comincia l’anno scolastico.", tip: "anno：阳性单数 → scolastico" },
  { wrong: "Il primo maggio è un giorno festivi.", answer: "Il primo maggio è un giorno festivo.", tip: "giorno：阳性单数 → festivo" },
  { wrong: "Le località sciistiche sono pieno di turisti.", answer: "Le località sciistiche sono piene di turisti.", tip: "località：阴性复数 → piene" },
  { wrong: "Il Carnevale di Venezia è molto famosa.", answer: "Il Carnevale di Venezia è molto famoso.", tip: "Carnevale：阳性单数 → famoso" },
];

const blanks = [
  { parts: ["La mia insegnante è molto ", ", ma dà esercizi abbastanza ", "."], labels: ["gentile", "difficile"], answers: ["gentile", "difficili"], tip: "insegnante 是单数；esercizi 是阳性复数。" },
  { parts: ["Paolo ha due sorelle ", ". Sono molto ", " e ", "."], labels: ["piccolo", "simpatico", "allegro"], answers: ["piccole", "simpatiche", "allegre"], tip: "三个形容词都描述复数的 sorelle。" },
  { parts: ["In centro ci sono molti negozi ", " e alcune pasticcerie molto ", "."], labels: ["italiano", "famoso"], answers: ["italiani", "famose"], tip: "negozi 是阳性复数；pasticcerie 是阴性复数。" },
  { parts: ["Marta vive in una casa ", " con due camere molto ", "."], labels: ["grande", "luminoso"], answers: ["grande", "luminose"], tip: "casa 是单数；camere 是阴性复数。" },
  { parts: ["Luca e Anna hanno due figli ", ", ma sono bambini molto ", "."], labels: ["piccolo", "tranquillo"], answers: ["piccoli", "tranquilli"], tip: "figli 和 bambini 都是阳性复数。" },
  { parts: ["In questa scuola ci sono studenti ", ", ", " e ", "."], labels: ["cinese", "italiano", "spagnolo"], answers: ["cinesi", "italiani", "spagnoli"], tip: "studenti 是阳性复数。注意 cinese → cinesi。" },
  { parts: ["Oggi indosso una maglietta ", ", dei pantaloni ", " e delle scarpe molto ", "."], labels: ["bianco", "nero", "comodo"], answers: ["bianca", "neri", "comode"], tip: "分别配合 maglietta、pantaloni 和 scarpe。" },
  { parts: ["Roma e Firenze sono città molto ", ", ma in estate sono anche molto ", " e ", "."], labels: ["bello", "caldo", "affollato"], answers: ["belle", "calde", "affollate"], tip: "这里的三个形容词都描述两座 città：阴性复数。" },
];

const normalize = (value: string) => value.trim().toLocaleLowerCase("it").replace(/[’‘`]/g, "'").replace(/\s+/g, " ").replace(/\s+([,.!?])/g, "$1");

function Mark({ ok }: { ok: boolean }) { return <span aria-hidden="true" className={`mark ${ok ? "right" : "wrong"}`}>{ok ? "✓" : "×"}</span>; }

export default function Home() {
  const [parte, setParte] = useState(0);
  const [item, setItem] = useState(0);
  const [selected, setSelected] = useState<(number | null)[]>(Array(choices.length).fill(null));
  const [correctionValues, setCorrectionValues] = useState<string[]>(Array(corrections.length).fill(""));
  const [correctionChecked, setCorrectionChecked] = useState<boolean[]>(Array(corrections.length).fill(false));
  const [blankValues, setBlankValues] = useState<string[][]>(blanks.map((question) => question.answers.map(() => "")));
  const [blankChecked, setBlankChecked] = useState<boolean[]>(Array(blanks.length).fill(false));

  const advance = (length: number) => {
    if (item < length - 1) setItem(item + 1);
    else { setParte(parte + 1); setItem(0); }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setParte(0); setItem(0); setSelected(Array(choices.length).fill(null)); setCorrectionValues(Array(corrections.length).fill("")); setCorrectionChecked(Array(corrections.length).fill(false)); setBlankValues(blanks.map((question) => question.answers.map(() => ""))); setBlankChecked(Array(blanks.length).fill(false)); window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (parte === 3) return <main className="practice-shell"><div className="practice-page result-page"><header className="practice-top"><div className="brand"><span>A1</span> ITALIANO</div><div className="parte-progress">Completato</div></header><section className="completion-card"><span className="completion-mark">✓</span><p>OTTIMO LAVORO</p><h1>Bravissimo!</h1><p className="completion-copy">你已经完成了三个部分。形容词与名词都配合正确。</p><button className="flow-button light" onClick={reset}>Ricomincia</button></section></div></main>;

  let title = "";
  let subtitle = "";
  let content: React.ReactNode;
  let action: React.ReactNode = null;

  if (parte === 0) {
    const question = choices[item];
    const current = selected[item];
    const correct = current === question.answer;
    title = "Scegli la frase corretta."; subtitle = "选择正确的句子。";
    content = <div className="focus-card"><p className="task-context">{question.prompt}</p><fieldset><legend className="sr-only">选择正确句子</legend>{question.options.map((option, optionIndex) => {
      const chosen = current === optionIndex; const answer = optionIndex === question.answer; const reveal = current !== null && (chosen || answer);
      return <label key={option} className={`option ${chosen ? "selected" : ""} ${reveal && answer ? "correct" : ""} ${reveal && chosen && !answer ? "incorrect" : ""}`}><input type="radio" name="choice" checked={chosen} onChange={() => setSelected((values) => values.map((value, index) => index === item ? optionIndex : value))} /><span className="letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{reveal && <Mark ok={answer} />}</label>;
    })}</fieldset>{current !== null && <p className={`feedback ${correct ? "good" : "try"}`}>{question.tip}</p>}</div>;
    if (correct) action = <button className="flow-button" onClick={() => advance(choices.length)}>{item === choices.length - 1 ? "Continua" : "Prossima"} <span>→</span></button>;
  } else if (parte === 1) {
    const question = corrections[item]; const correct = normalize(correctionValues[item]) === normalize(question.answer); const checked = correctionChecked[item];
    title = "Correggi la frase."; subtitle = "写出完整的正确句子。";
    content = <div className={`focus-card ${checked ? correct ? "passed" : "needs-work" : ""}`}><p className="wrong-sentence">{question.wrong}</p><label><span className="sr-only">写出完整的正确句子</span><input className="sentence-input" value={correctionValues[item]} onChange={(event) => { setCorrectionValues((values) => values.map((value, index) => index === item ? event.target.value : value)); setCorrectionChecked((values) => values.map((value, index) => index === item ? false : value)); }} placeholder="Scrivi qui la frase completa…" spellCheck={false} autoComplete="off" /></label>{checked && <p className={`feedback ${correct ? "good" : "try"}`}><Mark ok={correct} /> {correct ? "Benissimo!" : question.tip}{!correct && <span className="answer-line">答案：{question.answer}</span>}</p>}</div>;
    action = checked && correct ? <button className="flow-button" onClick={() => advance(corrections.length)}>{item === corrections.length - 1 ? "Continua" : "Prossima"} <span>→</span></button> : <button className="flow-button" onClick={() => setCorrectionChecked((values) => values.map((value, index) => index === item ? true : value))}>Controlla <span>✓</span></button>;
  } else {
    const question = blanks[item]; const correct = question.answers.every((answer, index) => normalize(blankValues[item][index]) === normalize(answer)); const checked = blankChecked[item];
    title = "Completa la frase."; subtitle = "把形容词变成正确的形式。";
    content = <div className={`focus-card ${checked ? correct ? "passed" : "needs-work" : ""}`}><div className="sentence-flow">{question.labels.map((label, blankIndex) => { const fieldCorrect = normalize(blankValues[item][blankIndex]) === normalize(question.answers[blankIndex]); return <span className="fragment" key={`${label}-${blankIndex}`}>{question.parts[blankIndex]}<label className={`inline-blank ${checked ? fieldCorrect ? "correct-input" : "wrong-input" : ""}`}><small>({label})</small><input aria-label={`${label} 的正确形式`} value={blankValues[item][blankIndex]} onChange={(event) => { setBlankValues((values) => values.map((row, rowIndex) => rowIndex === item ? row.map((value, index) => index === blankIndex ? event.target.value : value) : row)); setBlankChecked((values) => values.map((value, index) => index === item ? false : value)); }} spellCheck={false} autoComplete="off" /></label></span>; })}{question.parts[question.parts.length - 1]}</div>{checked && <p className={`feedback ${correct ? "good" : "try"}`}><Mark ok={correct} /> {correct ? "Tutto giusto!" : question.tip}{!correct && <span className="answer-line">答案：{question.answers.join(" / ")}</span>}</p>}</div>;
    action = checked && correct ? <button className="flow-button" onClick={() => advance(blanks.length)}>{item === blanks.length - 1 ? "Continua" : "Prossima"} <span>→</span></button> : <button className="flow-button" onClick={() => setBlankChecked((values) => values.map((value, index) => index === item ? true : value))}>Controlla <span>✓</span></button>;
  }

  return <main className="practice-shell"><div className="practice-page"><header className="practice-top"><div className="brand"><span>A1</span> ITALIANO</div><div className="parte-progress">Parte {parte + 1} di 3</div></header><section className="practice-heading"><p>AGGETTIVI IN ACCORDO</p><h1>{title}</h1><span>{subtitle}</span></section><section className="single-task">{content}</section><div className="task-actions">{action}</div></div></main>;
}
