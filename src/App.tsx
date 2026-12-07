import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  concepts,
  modules,
  pyRepr,
  pyType,
  type ConceptDef,
  type InputField,
  type Predict,
  type Quiz,
  type Step,
  type VarState,
  type VarValue,
} from "./concepts";

// ── Constantes ─────────────────────────────────────────────────────────────────

const HIGHLIGHT_LABEL: Record<NonNullable<Step["highlight"]>, string> = {
  "condition-true": "Condição verdadeira ✓",
  "condition-false": "Condição falsa ✗",
  loop: "Iteração do loop 🔄",
  enter: "Atribuição / entrada",
  normal: "Executando",
  done: "Concluído ✓",
};

const SPEEDS = [
  { label: "Lento", ms: 1500 },
  { label: "Normal", ms: 900 },
  { label: "Rápido", ms: 450 },
];

const DEFAULT_VAR_COLOR = "#94a3b8";
const STORAGE_KEY = "simulador-codigo:concluidos";
const PREDICT_KEY = "simulador-codigo:prever";

// ── Helpers ────────────────────────────────────────────────────────────────────

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function loadCompleted(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set(); // localStorage indisponível (modo privado, etc.)
  }
}

function saveCompleted(done: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...done]));
  } catch {
    // sem localStorage: o progresso só vale enquanto a página estiver aberta
  }
}

function loadPredictMode(): boolean {
  try {
    return localStorage.getItem(PREDICT_KEY) !== "off"; // ligado por padrão
  } catch {
    return true;
  }
}

function savePredictMode(on: boolean) {
  try {
    localStorage.setItem(PREDICT_KEY, on ? "on" : "off");
  } catch {
    // sem localStorage: a preferência vale só nesta visita
  }
}

function toNumber(raw: string, field: InputField): number {
  const n = Number(raw);
  const safe = raw.trim() === "" || !Number.isFinite(n) ? (field.min ?? 0) : n;
  return Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, safe));
}

// ── Texto com **negrito**, *itálico* e `código` (sem dangerouslySetInnerHTML) ───

const RICH_RE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(RICH_RE).map((part, i) => {
        if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i}>
              <RichText text={part.slice(2, -2)} />
            </strong>
          );
        }
        if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
          return <code key={i}>{part.slice(1, -1)}</code>;
        }
        if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        return part;
      })}
    </>
  );
}

// ── Coloração de sintaxe ───────────────────────────────────────────────────────

const KEYWORDS = new Set([
  "for", "if", "elif", "else", "in", "while", "def", "class", "return", "import",
  "and", "or", "not", "True", "False", "None",
]);
const BUILTINS = new Set(["print", "range", "type", "len", "int", "str", "float", "input"]);

type TokenKind = "comment" | "string" | "number" | "keyword" | "builtin" | "ident" | "punct";

// Ordem importa: comentário, string, número, palavra, espaços, qualquer outro caractere
const TOKEN_RE = /^(?:#.*|'[^']*'|"[^"]*"|\d+(?:\.\d+)?|[\p{L}_][\p{L}\p{N}_]*|\s+|[\s\S])/u;

function classify(text: string): TokenKind {
  if (text.startsWith("#")) return "comment";
  if (text.startsWith("'") || text.startsWith('"')) return "string";
  if (/^\d/.test(text)) return "number";
  if (KEYWORDS.has(text)) return "keyword";
  if (BUILTINS.has(text)) return "builtin";
  if (/^[\p{L}_]/u.test(text)) return "ident";
  return "punct";
}

function tokenize(line: string): { text: string; kind: TokenKind }[] {
  const tokens: { text: string; kind: TokenKind }[] = [];
  let rest = line;
  while (rest.length > 0) {
    const text = TOKEN_RE.exec(rest)![0]; // [\s\S] garante que sempre casa com algo
    tokens.push({ text, kind: classify(text) });
    rest = rest.slice(text.length);
  }
  return tokens;
}

// ── Componentes ────────────────────────────────────────────────────────────────

function ConceptCard({
  concept,
  selected,
  done,
  onClick,
}: {
  concept: ConceptDef;
  selected: boolean;
  done: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className="concept-card" aria-current={selected ? "true" : undefined} onClick={onClick}>
      <span className="concept-emoji" aria-hidden="true">
        {concept.emoji}
      </span>
      <span className="concept-text">
        <span className="concept-name">{concept.label}</span>
        <span className="concept-tag">{concept.tagline}</span>
      </span>
      {done && (
        <span className="done-check" role="img" aria-label="Concluído">
          ✓
        </span>
      )}
    </button>
  );
}

function CodePanel({
  code,
  activeLine,
  highlight,
  callout,
  file,
}: {
  code: string[];
  activeLine: number;
  highlight: Step["highlight"];
  callout?: string;
  file: string;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  // Rola só o painel de código (scrollIntoView também rolaria a página inteira no celular)
  useEffect(() => {
    const body = bodyRef.current;
    const line = activeRef.current;
    if (!body || !line) return;
    const top = line.offsetTop;
    const bottom = top + line.offsetHeight;
    if (top < body.scrollTop) {
      body.scrollTo({ top: Math.max(0, top - 8), behavior: scrollBehavior() });
    } else if (bottom > body.scrollTop + body.clientHeight) {
      body.scrollTo({ top: bottom - body.clientHeight + 8, behavior: scrollBehavior() });
    }
  }, [activeLine]);

  return (
    <div className="code-panel">
      <div className="code-title">
        {["#f87171", "#facc15", "#4ade80"].map((c) => (
          <div key={c} className="traffic" style={{ background: c }} aria-hidden="true" />
        ))}
        <span className="code-file">{file}</span>
      </div>
      <div className="code-body" ref={bodyRef} role="region" aria-label="Código do programa" tabIndex={0}>
        {code.map((line, i) => {
          const isActive = i === activeLine;
          return (
            <div
              key={i}
              ref={isActive ? activeRef : null}
              className="code-line"
              data-active={isActive}
              data-hl={isActive ? (highlight ?? "normal") : undefined}
              aria-current={isActive ? "step" : undefined}
            >
              <div className="line-no" aria-hidden="true">
                {i + 1}
              </div>
              <div className="line-text">
                {line === ""
                  ? "\u00a0"
                  : tokenize(line).map((t, j) => (
                      <span key={j} className={`tok-${t.kind}`}>
                        {t.text}
                      </span>
                    ))}
              </div>
              {isActive && callout && <div className="callout">← {callout}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MemoryBox({
  name,
  value,
  color,
  changed,
  flashKey,
}: {
  name: string;
  value: VarValue;
  color: string;
  changed: boolean;
  flashKey: number;
}) {
  return (
    <div className="mem" style={{ "--c": color } as CSSProperties}>
      <div className="mem-name">{name}</div>
      {/* A key nova reinicia a animação sempre que o valor muda neste passo */}
      <div key={changed ? flashKey : "idle"} className={changed ? "mem-box is-changed" : "mem-box"}>
        {pyRepr(value)}
      </div>
      <div className="mem-type">{pyType(value)}</div>
    </div>
  );
}

function CallStack({ frames }: { frames: string[] }) {
  return (
    <div className="panel-box">
      <div className="panel-title">Pilha de chamadas</div>
      {frames.length === 0 ? (
        <div className="stack-empty">vazia</div>
      ) : (
        <ol className="stack">
          {[...frames].reverse().map((frame, i) => (
            <li key={frames.length - i} className="frame" data-top={i === 0}>
              <span>{frame}</span>
              {i === 0 && <span className="frame-note">topo</span>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function TerminalOutput({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <div className="terminal" ref={ref} role="log" aria-label="Terminal">
      <div className="terminal-title">TERMINAL</div>
      {lines.length === 0 ? (
        <span className="terminal-empty">_ aguardando saída...</span>
      ) : (
        lines.map((l, i) => (
          <div key={i} className="terminal-line">
            <span className="terminal-prompt" aria-hidden="true">
              $
            </span>
            {l}
          </div>
        ))
      )}
    </div>
  );
}

function QuizCard({ quiz }: { quiz: Quiz }) {
  const [picked, setPicked] = useState<number | null>(null);
  const solved = picked === quiz.answer;

  return (
    <section className="quiz" aria-label="Teste o que aprendeu">
      <p className="eyebrow">🎯 Teste o que aprendeu</p>
      <p className="quiz-q">
        <RichText text={quiz.question} />
      </p>
      {quiz.options.map((option, i) => (
        <button
          key={i}
          type="button"
          className="quiz-opt"
          disabled={solved}
          data-state={i === picked ? (solved ? "correct" : "wrong") : "idle"}
          onClick={() => setPicked(i)}
        >
          <RichText text={option} />
        </button>
      ))}
      <div role="status">
        {picked !== null && !solved && <p className="quiz-feedback">Ainda não. Releia o passo a passo e tente outra opção.</p>}
        {solved && (
          <p className="quiz-feedback">
            <strong>Isso mesmo!</strong> <RichText text={quiz.explanation} />
          </p>
        )}
      </div>
    </section>
  );
}

function PredictCard({
  predict,
  onContinue,
}: {
  predict: Predict;
  onContinue: (firstTry: boolean) => void;
}) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [correctPicked, setCorrectPicked] = useState(false);
  const revealed = !correctPicked && wrong.length >= 2; // 2 erros: mostramos a resposta
  const finished = correctPicked || revealed;

  function choose(i: number) {
    if (finished) return;
    if (i === predict.answer) setCorrectPicked(true);
    else setWrong((w) => (w.includes(i) ? w : [...w, i]));
  }

  return (
    <section className="predict" aria-label="Faça sua previsão">
      <p className="eyebrow">🤔 Antes de rodar: o que vai acontecer?</p>
      <p className="quiz-q">
        <RichText text={predict.question} />
      </p>
      {predict.options.map((option, i) => {
        const state = finished && i === predict.answer ? "correct" : wrong.includes(i) ? "wrong" : "idle";
        return (
          <button
            key={i}
            type="button"
            className="quiz-opt"
            data-state={state}
            disabled={finished || wrong.includes(i)}
            onClick={() => choose(i)}
          >
            <RichText text={option} />
          </button>
        );
      })}
      <div role="status">
        {wrong.length === 1 && !finished && (
          <p className="quiz-feedback">
            <strong>Quase!</strong> Dica: <RichText text={predict.hint} />
          </p>
        )}
        {revealed && (
          <p className="quiz-feedback">
            <strong>Sem problema.</strong> <RichText text={predict.hint} /> A resposta certa está em verde: execute a
            linha e veja por quê.
          </p>
        )}
        {correctPicked && (
          <p className="quiz-feedback">
            <strong>{wrong.length === 0 ? "Isso mesmo! Você previu de primeira." : "Agora sim!"}</strong> Execute a
            linha para conferir.
          </p>
        )}
      </div>
      {finished && (
        <div className="predict-actions">
          <button type="button" className="btn btn-primary" onClick={() => onContinue(wrong.length === 0)}>
            ▶ Executar a linha
          </button>
        </div>
      )}
    </section>
  );
}

function WhatIfDialog({
  concept,
  inputs,
  onApply,
  onClose,
}: {
  concept: ConceptDef;
  inputs: Record<string, VarValue>;
  onApply: (inputs: Record<string, VarValue>) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Guardamos o texto digitado; só convertemos e limitamos (min/max) ao aplicar
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(concept.inputs.map((f) => [f.key, String(inputs[f.key])])),
  );

  // <dialog> nativo: Esc fecha, o foco fica preso dentro e o resto da página fica inerte
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function apply() {
    const next: Record<string, VarValue> = { ...inputs };
    for (const field of concept.inputs) {
      const raw = draft[field.key] ?? "";
      next[field.key] = field.type === "number" ? toNumber(raw, field) : raw;
    }
    onApply(next);
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="whatif-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close(); // clique no fundo escuro
      }}
    >
      <div className="dialog-inner">
        <h2 id="whatif-title" className="dialog-title">
          ✦ Modo "E se...?"
        </h2>
        <p className="dialog-sub">Altere os valores iniciais e veja como o algoritmo se comporta</p>

        <div className="fields">
          {concept.inputs.map((field) => {
            const raw = draft[field.key] ?? "";
            return (
              <div key={field.key}>
                <label className="field-label" htmlFor={`field-${field.key}`}>
                  {field.label}
                </label>
                <div className="field-row">
                  {field.type === "number" && (
                    <input
                      type="range"
                      aria-label={`${field.label} (controle deslizante)`}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={toNumber(raw, field)}
                      onChange={(e) => setDraft((d) => ({ ...d, [field.key]: e.target.value }))}
                    />
                  )}
                  <input
                    id={`field-${field.key}`}
                    className={field.type === "number" ? "input num" : "input txt"}
                    type={field.type}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={raw}
                    onChange={(e) => setDraft((d) => ({ ...d, [field.key]: e.target.value }))}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="dialog-actions">
          <button type="button" className="btn" onClick={() => dialogRef.current?.close()}>
            Cancelar
          </button>
          <button type="button" className="btn btn-primary" onClick={apply}>
            ▶ Aplicar e reiniciar
          </button>
        </div>
      </div>
    </dialog>
  );
}

// ── App ────────────────────────────────────────────────────────────────────────

export default function App() {
  const [selectedId, setSelectedId] = useState(concepts[0].id);
  const [inputs, setInputs] = useState<Record<string, VarValue>>(() => ({ ...concepts[0].defaultInputs }));
  const [stepIndex, setStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [speed, setSpeed] = useState(SPEEDS[1].ms);
  const [runKey, setRunKey] = useState(0); // muda a cada reinício, para zerar o quiz
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [predictMode, setPredictMode] = useState(loadPredictMode);
  const [results, setResults] = useState<Record<number, boolean>>({}); // passo → acertou de primeira?
  const [pendingIndex, setPendingIndex] = useState<number | null>(null); // passo aguardando previsão
  const [completed, setCompleted] = useState<Set<string>>(loadCompleted);

  const concept = concepts.find((c) => c.id === selectedId) ?? concepts[0];

  // Tudo abaixo é DERIVADO de (concept, inputs, stepIndex): não precisa de useEffect para sincronizar
  const steps = useMemo(() => concept.generateSteps(inputs), [concept, inputs]);
  const code = useMemo(() => concept.generateCode(inputs), [concept, inputs]);

  const totalSteps = steps.length;
  const lastIndex = totalSteps - 1;
  const index = Math.min(stepIndex, lastIndex);
  const currentStep = steps[index];
  const isFirst = index === 0;
  const isLast = index === lastIndex;
  const hasPredictions = steps.some((s) => s.predict);
  const predicting = predictMode && hasPredictions;
  const pendingStep = pendingIndex !== null ? steps[pendingIndex] : undefined;
  // O modo automático para sozinho no fim, e não combina com o modo prever
  const playing = isAutoPlaying && !isLast && !predicting;
  const progress = lastIndex > 0 ? (index / lastIndex) * 100 : 100;

  const outputLines = useMemo(
    () => steps.slice(0, index + 1).flatMap((s) => (s.output !== undefined ? [s.output] : [])),
    [steps, index],
  );

  // Variáveis que mudaram EM relação ao passo anterior
  const changedVars = useMemo(() => {
    const before: VarState = index > 0 ? steps[index - 1].vars : {};
    return new Set(Object.keys(currentStep.vars).filter((k) => before[k] !== currentStep.vars[k]));
  }, [steps, index, currentStep]);

  const varEntries = Object.entries(currentStep.vars);
  const doneCount = concepts.filter((c) => completed.has(c.id)).length;
  const answeredCount = Object.keys(results).length;
  const rightCount = Object.values(results).filter(Boolean).length;

  // ── Ações ──

  function goTo(i: number) {
    setIsAutoPlaying(false);
    setPendingIndex(null);
    setStepIndex(Math.min(Math.max(i, 0), lastIndex));
  }

  function restart() {
    setIsAutoPlaying(false);
    setResults({});
    setPendingIndex(null);
    setStepIndex(0);
    setRunKey((k) => k + 1);
  }

  /** Avança um passo, pedindo uma previsão antes quando houver uma */
  function next() {
    if (isLast || pendingIndex !== null) return;
    const target = index + 1;
    if (predicting && steps[target].predict && results[target] === undefined) {
      setIsAutoPlaying(false);
      setPendingIndex(target);
      return;
    }
    goTo(target);
  }

  function continueAfterPrediction(firstTry: boolean) {
    if (pendingIndex === null) return;
    setResults((r) => ({ ...r, [pendingIndex]: firstTry }));
    goTo(pendingIndex);
  }

  function togglePredictMode() {
    const on = !predictMode;
    setPredictMode(on);
    savePredictMode(on);
    setIsAutoPlaying(false);
    setPendingIndex(null);
  }

  function selectConcept(id: string) {
    const next = concepts.find((c) => c.id === id);
    if (!next) return;
    setSelectedId(id);
    setInputs({ ...next.defaultInputs });
    restart();
  }

  function selectModule(moduleId: string) {
    if (moduleId === concept.moduleId) return;
    const first = concepts.find((c) => c.moduleId === moduleId);
    if (first) selectConcept(first.id);
  }

  function applyInputs(next: Record<string, VarValue>) {
    setInputs(next);
    restart();
  }

  function toggleAutoPlay() {
    if (playing) {
      setIsAutoPlaying(false);
      return;
    }
    if (isLast) setStepIndex(0);
    setIsAutoPlaying(true);
  }

  // ── Efeitos (só o que realmente é "efeito colateral") ──

  // Modo automático
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setStepIndex((i) => i + 1), speed);
    return () => clearTimeout(timer);
  }, [playing, index, speed]);

  // Marca o conceito como concluído ao chegar no último passo
  useEffect(() => {
    if (!isLast || completed.has(concept.id)) return;
    const next = new Set(completed).add(concept.id);
    setCompleted(next);
    saveCompleted(next);
  }, [isLast, concept.id, completed]);

  // Setas ← → navegam pelos passos
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (showWhatIf || e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(index - 1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const hasInputs = concept.inputs.length > 0;
  const badgeKind = currentStep.highlight ?? "normal";

  return (
    <div className="app">
      <header className="header">
        <div className="logo" aria-hidden="true">
          💻
        </div>
        <div>
          <h1 className="title">Simulador de Código</h1>
          <p className="subtitle">Laboratório visual de programação</p>
        </div>
        <div className="header-right">
          {hasPredictions && (
            <button
              type="button"
              className={predictMode ? "btn btn-sm is-on" : "btn btn-sm"}
              aria-pressed={predictMode}
              title="Adivinhe o resultado de cada passo importante antes de ver"
              onClick={togglePredictMode}
            >
              🤔 Prever: {predictMode ? "ligado" : "desligado"}
            </button>
          )}
          <span className="pill">{concept.language} 3</span>
        </div>
      </header>

      <div
        className="progress-bar"
        role="progressbar"
        aria-label="Progresso na simulação"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="layout">
        {/* ── Esquerda: módulos e conceitos ── */}
        <aside className="sidebar" aria-label="Conteúdo do curso">
          <div className="side-section">
            <div className="overall">
              <p className="eyebrow" style={{ margin: 0 }}>
                Seu progresso
              </p>
              <span className="overall-count">
                {doneCount}/{concepts.length}
              </span>
            </div>
            <div className="mini-bar" aria-hidden="true">
              <div style={{ width: `${(doneCount / concepts.length) * 100}%` }} />
            </div>
          </div>

          <div className="side-section">
            <p className="eyebrow">Módulos</p>
            <div className="module-list">
              {modules.map((mod) => {
                const isActive = concept.moduleId === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    className="module-btn"
                    style={{ "--mod": mod.color } as CSSProperties}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => selectModule(mod.id)}
                  >
                    <span className="module-dot" />
                    <span className="module-text">
                      <span className="module-label">{mod.label}</span>
                      <span className="module-sublabel">{mod.sublabel}</span>
                    </span>
                    <span className="count">{concepts.filter((c) => c.moduleId === mod.id).length}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="side-section grow">
            <p className="eyebrow">Conteúdo</p>
            <div className="concept-list">
              {concepts
                .filter((c) => c.moduleId === concept.moduleId)
                .map((c) => (
                  <ConceptCard
                    key={c.id}
                    concept={c}
                    selected={selectedId === c.id}
                    done={completed.has(c.id)}
                    onClick={() => selectConcept(c.id)}
                  />
                ))}
            </div>
          </div>

          <div className="side-section tip-section">
            {hasInputs && (
              <p className="tip">
                💡 Use <strong>Alterar entrada</strong> para mudar os valores e ver como o algoritmo reage.
              </p>
            )}
            <p className="tip">
              ⌨️ Use as teclas <kbd>←</kbd> <kbd>→</kbd> para andar pelos passos.
            </p>
          </div>
        </aside>

        {/* ── Centro: código, explicação, terminal ── */}
        <main className="main">
          <div className="step-bar" data-hl={pendingStep ? "loop" : badgeKind}>
            <span className="step-count" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}/{String(totalSteps).padStart(2, "0")}
            </span>
            <span className="badge">{pendingStep ? "Sua vez de prever 🤔" : HIGHLIGHT_LABEL[badgeKind]}</span>
            <input
              type="range"
              className="scrubber"
              min={0}
              max={lastIndex}
              value={index}
              aria-label="Passo da simulação"
              aria-valuetext={`Passo ${index + 1} de ${totalSteps}`}
              onChange={(e) => goTo(Number(e.target.value))}
            />
          </div>

          <div className="main-scroll">
            <CodePanel
              code={code}
              activeLine={pendingStep ? pendingStep.line : currentStep.line}
              highlight={pendingStep ? "normal" : currentStep.highlight}
              callout={pendingStep ? undefined : currentStep.callout}
              file="simulador.py"
            />

            {pendingStep?.predict ? (
              <PredictCard
                key={`${concept.id}-${runKey}-${pendingIndex}`}
                predict={pendingStep.predict}
                onContinue={continueAfterPrediction}
              />
            ) : (
              <div className="description" aria-live="polite">
                <RichText text={currentStep.description} />
              </div>
            )}

            <TerminalOutput lines={outputLines} />

            {isLast && answeredCount > 0 && (
              <p className="score">
                🤔 Previsões: você acertou <strong>{rightCount}</strong> de <strong>{answeredCount}</strong> de primeira.
              </p>
            )}

            {isLast && concept.quiz && <QuizCard key={`${concept.id}-${runKey}`} quiz={concept.quiz} />}
          </div>
        </main>

        {/* ── Direita: memória ── */}
        <aside className="memory" aria-label="Memória do programa">
          <div className="memory-head">
            <p className="eyebrow">Memória RAM</p>
          </div>

          <div className="memory-body">
            {varEntries.length === 0 ? (
              <div className="memory-empty">nenhuma variável criada ainda</div>
            ) : (
              <div className="memory-grid">
                {varEntries.map(([name, value]) => (
                  <MemoryBox
                    key={name}
                    name={name}
                    value={value}
                    color={concept.varColors[name] ?? DEFAULT_VAR_COLOR}
                    changed={changedVars.has(name)}
                    flashKey={index}
                  />
                ))}
              </div>
            )}

            {currentStep.stack && <CallStack frames={currentStep.stack} />}

            {changedVars.size > 0 && (
              <div className="panel-box">
                <div className="panel-title">Alterações neste passo</div>
                {[...changedVars].map((name) => (
                  <div
                    key={name}
                    className="diff-line"
                    style={{ "--c": concept.varColors[name] ?? DEFAULT_VAR_COLOR } as CSSProperties}
                  >
                    {name} ← {pyRepr(currentStep.vars[name])}
                  </div>
                ))}
              </div>
            )}

            {varEntries.length > 0 && (
              <details className="addresses">
                <summary>Endereços de memória (ilustrativo)</summary>
                {varEntries.map(([name], idx) => (
                  <div key={name} className="addr-row">
                    <span className="addr">0x{(0x7ffd0000 + idx * 8).toString(16).toUpperCase()}</span>
                    <span className="fill" />
                    <span style={{ color: concept.varColors[name] ?? DEFAULT_VAR_COLOR }}>{name}</span>
                  </div>
                ))}
              </details>
            )}
          </div>

          {hasInputs && (
            <div className="memory-foot">
              <p className="eyebrow">Entrada atual</p>
              {concept.inputs.map((field) => (
                <div key={field.key} className="input-row">
                  <span className="k">{field.label}</span>
                  <span className="v">{String(inputs[field.key])}</span>
                </div>
              ))}
              <button type="button" className="btn btn-whatif" onClick={() => setShowWhatIf(true)}>
                Alterar entrada
              </button>
            </div>
          )}
        </aside>

        {/* ── Controles ── */}
        <div className="controls">
          <button type="button" className="btn btn-icon" onClick={restart} aria-label="Reiniciar" title="Reiniciar">
            ↺
          </button>
          <button type="button" className="btn" onClick={() => goTo(index - 1)} disabled={isFirst}>
            ← Anterior
          </button>
          <button
            type="button"
            className={playing ? "btn is-on" : "btn"}
            onClick={toggleAutoPlay}
            disabled={predicting}
            title={predicting ? "Desligue o modo prever para usar o modo automático" : undefined}
          >
            {playing ? "⏸ Pausar" : "▶ Auto"}
          </button>
          <select
            className="select"
            aria-label="Velocidade do modo automático"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          >
            {SPEEDS.map((s) => (
              <option key={s.ms} value={s.ms}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-primary"
            onClick={next}
            disabled={isLast || pendingIndex !== null}
          >
            {isLast ? "✓ Fim da simulação" : pendingIndex !== null ? "Responda para continuar" : "Próximo passo →"}
          </button>
        </div>
      </div>

      {showWhatIf && (
        <WhatIfDialog concept={concept} inputs={inputs} onApply={applyInputs} onClose={() => setShowWhatIf(false)} />
      )}
    </div>
  );
}
