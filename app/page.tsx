"use client";

import { useMemo, useState } from "react";

type ChoiceQuestion = { prompt: string; options: string[]; answer: number; tip: string };
type CorrectionQuestion = { wrong: string; answer: string; tip: string };
type BlankQuestion = { parts: string[]; labels: string[]; answers: string[]; tip: string };

const choices: ChoiceQuestion[] = [
  { prompt: "cane · maschile singolare", options: ["un cane bianca", "un cane bianchi", "un cane bianco", "un cane bianche"], answer: 2, tip: "cane 是阳性单数：bianco。" },
  { prompt: "casa · femminile singolare", options: ["una casa bello", "una casa bella", "una casa belli", "una casa belle"], answer: 1, tip: "casa 是阴性单数：bella。" },
  { prompt: "letto · maschile singolare", options: ["un letto grande", "un letto grandi", "un letto granda", "un letto grando"], answer: 0, tip: "-e 结尾的形容词单数不分阴阳性：grande。" },
  { prompt: "ragazza · femminile singolare", options: ["una ragazza simpatico", "una ragazza simpatici", "una ragazza simpatica", "una ragazza simpatiche"], answer: 2, tip: "ragazza 是阴性单数：simpatica。" },
  { prompt: "film · maschile singolare", options: ["un film americano", "un film americana", "un film americane", "un film americani"], answer: 0, tip: "film 在这里是阳性单数：americano。" },
  { prompt: "ragazzi · maschile plurale", options: ["due ragazzi italiano", "due ragazzi italiani", "due ragazzi italiane", "due ragazzi italiana"], answer: 1, tip: "ragazzi 是阳性复数：italiani。" },
  { prompt: "macchine · femminile plurale", options: ["due macchine rosso", "due macchine rossi", "due macchine rosse", "due macchine rossa"], answer: 2, tip: "macchine 是阴性复数：rosse。" },
  { prompt: "lavoro · maschile singolare", options: ["un lavoro stressante", "un lavoro stressanti", "un lavoro stressanta", "un lavoro stressanto"], answer: 0, tip: "stressante 以 -e 结尾，单数形式不变。" },
];

const corrections: CorrectionQuestion[] = [
  { wrong: "La temperatura primaverile è freddi.", answer: "La temperatura primaverile è fredda.", tip: "temperatura：阴性单数 → fredda" },
  { wrong: "I mesi estivi sono caldo.", answer: "I mesi estivi sono caldi.", tip: "mesi：阳性复数 → caldi" },
  { wrong: "Il 15 agosto è una festa nazionali.", answer: "Il 15 agosto è una festa nazionale.", tip: "festa：阴性单数；-e 结尾 → nazionale" },
  { wrong: "D’estate c’è pioggia abbondanti.", answer: "D’estate c’è pioggia abbondante.", tip: "pioggia：阴性单数；-e 结尾 → abbondante" },
  { wrong: "D’autunno comincia l’anno scolastica.", answer: "D’autunno comincia l’anno scolastico.", tip: "anno：阳性单数 → scolastico" },
  { wrong: "Il primo maggio è un giorno festivi.", answer: "Il primo maggio è un giorno festivo.", tip: "giorno：阳性单数 → festivo" },
  { wrong: "Le località sciistiche sono pieno di turisti.", answer: "Le località sciistiche sono piene di turisti.", tip: "località：阴性复数 → piene" },
  { wrong: "Il Carnevale di Venezia è molto famosa.", answer: "Il Carnevale di Venezia è molto famoso.", tip: "Carnevale：阳性单数 → famoso" },
];

const blanks: BlankQuestion[] = [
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

function Mark({ ok }: { ok: boolean }) {
  return <span aria-hidden="true" className={`mark ${ok ? "right" : "wrong"}`}>{ok ? "✓" : "×"}</span>;
}

export default function Home() {
  const [selected, setSelected] = useState<(number | null)[]>(Array(8).fill(null));
  const [correctionValues, setCorrectionValues] = useState<string[]>(Array(8).fill(""));
  const [correctionsChecked, setCorrectionsChecked] = useState(false);
  const [blankValues, setBlankValues] = useState<string[][]>(blanks.map((q) => q.answers.map(() => "")));
  const [blanksChecked, setBlanksChecked] = useState(false);
  const choiceCorrect = selected.filter((value, index) => value === choices[index].answer).length;
  const correctionCorrect = corrections.filter((q, index) => normalize(correctionValues[index]) === normalize(q.answer)).length;
  const blankCorrect = blanks.filter((q, index) => q.answers.every((answer, j) => normalize(blankValues[index][j]) === normalize(answer))).length;
  const answered = selected.filter((v) => v !== null).length + (correctionsChecked ? 8 : 0) + (blanksChecked ? 8 : 0);
  const totalCorrect = choiceCorrect + (correctionsChecked ? correctionCorrect : 0) + (blanksChecked ? blankCorrect : 0);
  const allChecked = answered === 24;
  const progress = Math.round((answered / 24) * 100);
  const message = useMemo(() => {
    if (!allChecked) return "完成练习，看看形容词是否与名词“步调一致”。";
    if (totalCorrect === 24) return "Perfetto! 每个形容词都找到了正确的位置。";
    if (totalCorrect >= 19) return "Molto bene! 再看看带提示的题目，就很接近满分了。";
    return "Buon lavoro! 根据提示修改答案，再检查一次。";
  }, [allChecked, totalCorrect]);

  const setBlank = (qIndex: number, blankIndex: number, value: string) => {
    setBlankValues((current) => current.map((row, i) => i === qIndex ? row.map((cell, j) => j === blankIndex ? value : cell) : row));
    setBlanksChecked(false);
  };
  const reset = () => {
    setSelected(Array(8).fill(null)); setCorrectionValues(Array(8).fill("")); setBlankValues(blanks.map((q) => q.answers.map(() => "")));
    setCorrectionsChecked(false); setBlanksChecked(false); window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return <main>
    <header className="hero">
      <nav className="topbar" aria-label="页面导航"><a className="brand" href="#top" aria-label="回到顶部"><span>A1</span> ITALIANO</a><div className="navlinks"><a href="#parte-1">01</a><a href="#parte-2">02</a><a href="#parte-3">03</a></div></nav>
      <div className="hero-grid" id="top"><div className="hero-copy"><p className="eyebrow">ESERCIZIO INTERATTIVO · 24 DOMANDE</p><h1>Aggettivi<br /><em>in accordo.</em></h1><p className="lead">让形容词与名词保持一致：看清阴阳性与单复数，再选择、改写、完成句子。</p><a className="start" href="#parte-1">Comincia <span>↓</span></a></div>
        <div className="rule-board" aria-label="形容词变化规则"><p className="scribble">一个词尾，四种可能</p><div className="rule-row"><strong>-o</strong><span>→</span><b>-o</b><b>-a</b><b>-i</b><b>-e</b></div><div className="rule-row short"><strong>-e</strong><span>→</span><b>-e</b><b>-i</b></div><div className="mini-grid"><span>♂ sing.</span><span>♀ sing.</span><span>♂ plur.</span><span>♀ plur.</span></div></div>
      </div>
    </header>
    <div className="progress-shell" aria-live="polite"><div className="progress-copy"><span>IL TUO PERCORSO</span><strong>{totalCorrect}<small>/24 corrette</small></strong></div><div className="track"><i style={{ width: `${progress}%` }} /></div><span className="percent">{progress}%</span></div>

    <section className="exercise-section" id="parte-1">
      <div className="section-head"><span className="section-num">01</span><div><p>PARTE UNO · 选择题</p><h2>Scegli la frase corretta.</h2><span>选择正确的句子。</span></div></div>
      <div className="choice-grid">{choices.map((q, index) => <article className="question-card choice-card" key={q.options[0]}><div className="q-meta"><strong>{String(index + 1).padStart(2, "0")}</strong><span>{q.prompt}</span></div><fieldset><legend className="sr-only">第 {index + 1} 题</legend>{q.options.map((option, optionIndex) => {
        const isSelected = selected[index] === optionIndex; const isCorrect = optionIndex === q.answer; const show = selected[index] !== null && (isSelected || isCorrect);
        return <label className={`option ${isSelected ? "selected" : ""} ${show && isCorrect ? "correct" : ""} ${show && isSelected && !isCorrect ? "incorrect" : ""}`} key={option}><input type="radio" name={`q-${index}`} checked={isSelected} onChange={() => setSelected((current) => current.map((v, i) => i === index ? optionIndex : v))} /><span className="letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{show && <Mark ok={isCorrect} />}</label>;
      })}</fieldset>{selected[index] !== null && <p className={`feedback ${selected[index] === q.answer ? "good" : "try"}`}>{q.tip}</p>}</article>)}</div>
    </section>

    <section className="exercise-section tinted" id="parte-2"><div className="section-head"><span className="section-num">02</span><div><p>PARTE DUE · 改错题</p><h2>Correggi le frasi.</h2><span>形容词形式不正确，请写出完整的正确句子。</span></div></div><div className="writing-list">{corrections.map((q, index) => {
      const ok = normalize(correctionValues[index]) === normalize(q.answer); return <article className={`writing-card ${correctionsChecked ? ok ? "passed" : "needs-work" : ""}`} key={q.wrong}><span className="big-num">{String(index + 1).padStart(2, "0")}</span><div className="writing-content"><p className="wrong-sentence">{q.wrong}</p><label><span className="sr-only">第 {index + 1} 题的完整正确句子</span><input value={correctionValues[index]} onChange={(e) => { setCorrectionValues((current) => current.map((v, i) => i === index ? e.target.value : v)); setCorrectionsChecked(false); }} placeholder="Scrivi qui la frase completa…" spellCheck={false} /></label>{correctionsChecked && <p className={`feedback ${ok ? "good" : "try"}`}><Mark ok={ok} /> {ok ? "Benissimo!" : q.tip}{!ok && <span className="answer-line">答案：{q.answer}</span>}</p>}</div></article>;
    })}</div><button className="check-button" onClick={() => setCorrectionsChecked(true)}>Controlla la Parte 2 <span>→</span></button></section>

    <section className="exercise-section" id="parte-3"><div className="section-head"><span className="section-num">03</span><div><p>PARTE TRE · 填空题</p><h2>Completa con la forma corretta.</h2><span>把括号里的形容词变成正确的形式。</span></div></div><div className="blank-list">{blanks.map((q, qIndex) => {
      const allOk = q.answers.every((answer, j) => normalize(blankValues[qIndex][j]) === normalize(answer)); return <article className={`blank-card ${blanksChecked ? allOk ? "passed" : "needs-work" : ""}`} key={q.parts[0]}><span className="big-num">{String(qIndex + 1).padStart(2, "0")}</span><div className="sentence-flow">{q.labels.map((label, blankIndex) => { const ok = normalize(blankValues[qIndex][blankIndex]) === normalize(q.answers[blankIndex]); return <span className="fragment" key={`${label}-${blankIndex}`}>{q.parts[blankIndex]}<label className={`inline-blank ${blanksChecked ? ok ? "correct-input" : "wrong-input" : ""}`}><small>({label})</small><input aria-label={`第 ${qIndex + 1} 题，${label} 的正确形式`} value={blankValues[qIndex][blankIndex]} onChange={(e) => setBlank(qIndex, blankIndex, e.target.value)} spellCheck={false} /></label></span>; })}{q.parts[q.parts.length - 1]}{blanksChecked && <p className={`feedback ${allOk ? "good" : "try"}`}><Mark ok={allOk} /> {allOk ? "Tutto giusto!" : q.tip}{!allOk && <span className="answer-line">答案：{q.answers.join(" / ")}</span>}</p>}</div></article>;
    })}</div><button className="check-button" onClick={() => setBlanksChecked(true)}>Controlla la Parte 3 <span>→</span></button></section>

    <section className="result-card"><p className="eyebrow">IL RISULTATO</p><h2>{allChecked ? `${totalCorrect} / 24` : "Ci sei quasi."}</h2><p>{message}</p><div className="result-actions"><button onClick={() => { setCorrectionsChecked(true); setBlanksChecked(true); document.querySelector(".result-card")?.scrollIntoView({ behavior: "smooth" }); }}>Verifica tutto</button><button className="reset" onClick={reset}>Ricomincia</button></div></section>
    <footer><span>AGGETTIVI QUALIFICATIVI</span><p>Osserva il nome. Scegli la forma. Crea l’accordo.</p><a href="#top">Torna su ↑</a></footer>
  </main>;
}
