import { useState, useEffect, useRef, useCallback } from "react";
import { concepts, modules, type ConceptDef, type VarValue, type Step } from "./concepts";

// ── Helpers ────────────────────────────────────────────────────────────────────

function getVarColor(name: string, colorMap: Record<string, string>) {
  return colorMap[name] ?? "#94a3b8";
}

const HIGHLIGHT_META = {
  "condition-true": { label: "Condição Verdadeira ✓", bg: "#052e16", color: "#4ade80", border: "#166534" },
  "condition-false": { label: "Condição Falsa ✗", bg: "#2d0b0b", color: "#f87171", border: "#7f1d1d" },
  loop: { label: "Iteração do Loop 🔄", bg: "#1e1035", color: "#c084fc", border: "#4c1d95" },
  enter: { label: "Atribuição / Entrada", bg: "#0c1f3f", color: "#38bdf8", border: "#1e3a5f" },
  normal: { label: "Executando", bg: "#0c1f3f", color: "#38bdf8", border: "#1e3a5f" },
  done: { label: "Concluído ✓", bg: "#052e16", color: "#4ade80", border: "#166534" },
};

// ── Tokenizer ──────────────────────────────────────────────────────────────────

const KW = new Set(["for", "if", "elif", "else", "in", "range", "print", "return", "def", "class", "or", "and", "not"]);

function tokenize(line: string): { text: string; color: string }[] {
  const parts: { text: string; color: string }[] = [];
  let rem = line;
  while (rem.length > 0) {
    const strM = rem.match(/^('[^']*'|"[^"]*")/);
    if (strM) { parts.push({ text: strM[0], color: "#facc15" }); rem = rem.slice(strM[0].length); continue; }
    const numM = rem.match(/^(\d+)/);
    if (numM) { parts.push({ text: numM[0], color: "#fb923c" }); rem = rem.slice(numM[0].length); continue; }
    const wordM = rem.match(/^([a-zA-Z_]\w*)/);
    if (wordM) {
      const w = wordM[0];
      parts.push({ text: w, color: KW.has(w) ? "#c084fc" : "#e2e8f0" });
      rem = rem.slice(w.length); continue;
    }
    parts.push({ text: rem[0], color: "#94a3b8" });
    rem = rem.slice(1);
  }
  return parts;
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function ConceptCard({ concept, selected, onClick }: { concept: ConceptDef; selected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        textAlign: "left",
        background: selected ? "#0f2744" : "#161b22",
        border: `1px solid ${selected ? "#38bdf8" : "#1e2d40"}`,
        borderRadius: "8px",
        padding: "12px 14px",
        cursor: "pointer",
        outline: "none",
        transition: "all 0.18s ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
        <span style={{ fontSize: "18px", flexShrink: 0, marginTop: "1px" }}>{concept.emoji}</span>
        <div>
          <div style={{ fontFamily: "Outfit,sans-serif", fontWeight: 600, fontSize: "13px", color: selected ? "#38bdf8" : "#e2e8f0", lineHeight: 1.3 }}>
            {concept.label}
          </div>
          <div style={{ fontFamily: "Outfit,sans-serif", fontSize: "11px", color: "#475569", marginTop: "3px", lineHeight: 1.4 }}>
            {concept.tagline}
          </div>
        </div>
      </div>
    </button>
  );
}

function CodePanel({ code, activeLineIndex, highlight, callout }: { code: string[]; activeLineIndex: number; highlight: Step["highlight"]; callout?: string }) {
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeLineIndex]);

  return (
    <div style={{ background: "#090e17", border: "1px solid #1e2d40", borderRadius: "10px", overflow: "hidden" }}>
      <div style={{ padding: "10px 14px", borderBottom: "1px solid #1e2d40", background: "#111827", display: "flex", alignItems: "center", gap: "6px" }}>
        {["#f87171", "#facc15", "#4ade80"].map((c) => (
          <div key={c} style={{ width: "10px", height: "10px", borderRadius: "50%", background: c, opacity: 0.8 }} />
        ))}
        <span style={{ marginLeft: "10px", fontFamily: "JetBrains Mono,monospace", fontSize: "11px", color: "#334155" }}>
          simulador.py
        </span>
      </div>
      <div style={{ padding: "10px 0", maxHeight: "320px", overflowY: "auto" }}>
        {code.map((line, i) => {
          const isActive = i === activeLineIndex;
          const hl = isActive ? highlight : undefined;
          const bg = isActive
            ? hl === "condition-true" || hl === "done" ? "rgba(74,222,128,0.12)"
            : hl === "condition-false" ? "rgba(248,113,113,0.10)"
            : hl === "loop" ? "rgba(192,132,252,0.12)"
            : "rgba(56,189,248,0.10)"
            : "transparent";
          const accent = isActive
            ? hl === "condition-true" || hl === "done" ? "#4ade80"
            : hl === "condition-false" ? "#f87171"
            : hl === "loop" ? "#c084fc"
            : "#38bdf8"
            : "transparent";

          return (
            <div key={i} ref={isActive ? activeRef : null}
              style={{ display: "flex", alignItems: "stretch", background: bg, borderLeft: `3px solid ${accent}`, transition: "all 0.22s ease", minHeight: "30px" }}>
              <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "12px", color: isActive ? "#3d5a7a" : "#1e2d40", padding: "5px 8px", minWidth: "32px", textAlign: "right", userSelect: "none", flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "13px", padding: "5px 14px", whiteSpace: "pre", display: "flex", alignItems: "center", flex: 1, minWidth: 0 }}>
                {line === "" ? <span>&nbsp;</span> : tokenize(line).map((t, j) => <span key={j} style={{ color: t.color }}>{t.text}</span>)}
              </div>
              {isActive && callout && (
                <div style={{ fontFamily: "Outfit,sans-serif", fontSize: "10px", color: accent, background: `${accent}15`, borderLeft: `1px solid ${accent}33`, padding: "0 10px", display: "flex", alignItems: "center", whiteSpace: "nowrap", flexShrink: 0, fontWeight: 600, letterSpacing: "0.02em" }}>
                  ← {callout}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MemoryBox({ name, value, color, changed }: { name: string; value: VarValue; color: string; changed: boolean }) {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (changed) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 600);
      return () => clearTimeout(t);
    }
  }, [changed, value]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px" }}>
      <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "10px", color: color, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        {name}
      </div>
      <div style={{
        width: "76px",
        height: "56px",
        border: `2px solid ${color}`,
        borderRadius: "7px",
        background: flash ? `${color}2a` : "#111827",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "JetBrains Mono,monospace",
        fontSize: "22px",
        fontWeight: 700,
        color: flash ? "#fff" : color,
        transition: "background 0.15s, color 0.15s, box-shadow 0.15s",
        boxShadow: flash ? `0 0 16px ${color}66, 0 0 4px ${color}aa` : "none",
        transform: flash ? "scale(1.08)" : "scale(1)",
        position: "relative",
        overflow: "hidden",
      }}>
        {String(value)}
      </div>
      <div style={{ fontFamily: "Outfit,sans-serif", fontSize: "10px", color: "#334155", fontWeight: 500 }}>
        {typeof value === "number" ? "int" : "str"}
      </div>
    </div>
  );
}

function TerminalOutput({ lines }: { lines: string[] }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [lines]);

  return (
    <div style={{ background: "#080d14", border: "1px solid #1e2d40", borderRadius: "8px", padding: "12px 14px", minHeight: "80px", maxHeight: "160px", overflowY: "auto", fontFamily: "JetBrains Mono,monospace", fontSize: "13px" }}>
      <div style={{ color: "#1e3a5f", marginBottom: "6px", fontSize: "10px", letterSpacing: "0.08em" }}>TERMINAL</div>
      {lines.length === 0 ? (
        <span style={{ color: "#1e2d40" }}>_ aguardando saída...</span>
      ) : (
        lines.map((l, i) => (
          <div key={i} style={{ color: "#4ade80", padding: "2px 0", display: "flex", gap: "8px" }}>
            <span style={{ color: "#1e3a5f" }}>$</span>{l}
          </div>
        ))
      )}
      <div ref={endRef} />
    </div>
  );
}

function ESeModal({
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
  const [draft, setDraft] = useState<Record<string, VarValue>>({ ...inputs });

  function set(key: string, value: string) {
    const field = concept.inputs.find((f) => f.key === key);
    setDraft((prev) => ({ ...prev, [key]: field?.type === "number" ? Number(value) : value }));
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#161b22", border: "1px solid #2d3748", borderRadius: "12px", padding: "28px", width: "360px", maxWidth: "90vw", boxShadow: "0 24px 64px rgba(0,0,0,0.6)" }}
      >
        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontFamily: "Outfit,sans-serif", fontWeight: 700, fontSize: "16px", color: "#e2e8f0" }}>
            ✦ Modo "E se...?"
          </div>
          <div style={{ fontFamily: "Outfit,sans-serif", fontSize: "12px", color: "#475569", marginTop: "4px" }}>
            Altere os valores iniciais e veja como o algoritmo se comporta
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {concept.inputs.map((field) => (
            <div key={field.key}>
              <label style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "11px", color: "#64748b", display: "block", marginBottom: "6px", letterSpacing: "0.04em" }}>
                {field.label}
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                {field.type === "number" && (
                  <input
                    type="range"
                    min={field.min ?? -100}
                    max={field.max ?? 100}
                    step={field.step ?? 1}
                    value={Number(draft[field.key])}
                    onChange={(e) => set(field.key, e.target.value)}
                    style={{ flex: 1, accentColor: "#38bdf8" }}
                  />
                )}
                <input
                  type={field.type}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={String(draft[field.key])}
                  onChange={(e) => set(field.key, e.target.value)}
                  style={{
                    width: field.type === "number" ? "64px" : "100%",
                    background: "#0d1117",
                    border: "1px solid #2d3748",
                    borderRadius: "6px",
                    padding: "6px 10px",
                    fontFamily: "JetBrains Mono,monospace",
                    fontSize: "14px",
                    color: "#38bdf8",
                    textAlign: "center",
                    outline: "none",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "24px", display: "flex", gap: "10px" }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: "9px", background: "transparent", border: "1px solid #2d3748", borderRadius: "7px", color: "#64748b", fontFamily: "Outfit,sans-serif", fontSize: "13px", cursor: "pointer" }}
          >
            Cancelar
          </button>
          <button
            onClick={() => { onApply(draft); onClose(); }}
            style={{ flex: 2, padding: "9px", background: "linear-gradient(135deg,#0ea5e9,#6366f1)", border: "none", borderRadius: "7px", color: "#fff", fontFamily: "Outfit,sans-serif", fontSize: "13px", fontWeight: 700, cursor: "pointer" }}
          >
            ▶ Aplicar e Reiniciar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────────

const defaultConcept = concepts[0];
const defaultInputs = { ...defaultConcept.defaultInputs };

export default function App() {
  const [activeModule, setActiveModule] = useState("iniciante");
  const [selectedId, setSelectedId] = useState(defaultConcept.id);
  const [inputs, setInputs] = useState<Record<string, VarValue>>(defaultInputs);
  const [steps, setSteps] = useState<Step[]>(() => defaultConcept.generateSteps(defaultInputs));
  const [code, setCode] = useState<string[]>(() => defaultConcept.generateCode(defaultInputs));
  const [stepIndex, setStepIndex] = useState(0);
  const [outputLines, setOutputLines] = useState<string[]>([]);
  const [changedVars, setChangedVars] = useState<Set<string>>(new Set());
  const [showEse, setShowEse] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const prevVarsRef = useRef<Record<string, unknown>>({});
  const autoRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const concept = concepts.find((c) => c.id === selectedId)!;

  const initConcept = useCallback((c: ConceptDef, inp: Record<string, VarValue>) => {
    const generatedSteps = c.generateSteps(inp);
    const generatedCode = c.generateCode(inp);
    setSteps(generatedSteps);
    setCode(generatedCode);
    setStepIndex(0);
    setOutputLines([]);
    prevVarsRef.current = {};
    setChangedVars(new Set());
    setIsAutoPlaying(false);
    if (autoRef.current) clearTimeout(autoRef.current);
  }, []);

  useEffect(() => {
    const defaultInputs = { ...concept.defaultInputs };
    setInputs(defaultInputs);
    initConcept(concept, defaultInputs);
    setActiveModule(concept.moduleId);
  }, [selectedId, concept, initConcept]);

  const currentStep = steps[stepIndex];
  const totalSteps = steps.length;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const progress = totalSteps > 1 ? (stepIndex / (totalSteps - 1)) * 100 : 100;

  useEffect(() => {
    if (!currentStep) return;
    const prev = prevVarsRef.current;
    const curr = currentStep.vars;
    const changed = new Set<string>();
    for (const key of Object.keys(curr)) {
      if (prev[key] !== curr[key]) changed.add(key);
    }
    setChangedVars(changed);
    prevVarsRef.current = { ...curr };
  }, [stepIndex, currentStep]);

  function applyStep(targetIndex: number) {
    // Rebuild output up to targetIndex
    const lines: string[] = [];
    for (let i = 1; i <= targetIndex; i++) {
      if (steps[i]?.output) lines.push(steps[i].output!);
    }
    setOutputLines(lines);
    setStepIndex(targetIndex);
  }

  function goNext() {
    if (!isLast) applyStep(stepIndex + 1);
  }

  function goPrev() {
    if (!isFirst) applyStep(stepIndex - 1);
  }

  function reset() {
    initConcept(concept, inputs);
  }

  function toggleAutoPlay() {
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
      if (autoRef.current) clearTimeout(autoRef.current);
      return;
    }
    if (isLast) { reset(); return; }
    setIsAutoPlaying(true);
  }

  useEffect(() => {
    if (!isAutoPlaying) return;
    if (isLast) { setIsAutoPlaying(false); return; }
    autoRef.current = setTimeout(() => {
      applyStep(stepIndex + 1);
    }, 900);
    return () => { if (autoRef.current) clearTimeout(autoRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoPlaying, stepIndex, isLast]);

  if (!currentStep) return null;

  const badge = HIGHLIGHT_META[currentStep.highlight ?? "normal"];
  const varEntries = Object.entries(currentStep.vars);

  return (
    <div style={{ height: "100vh", background: "#0d1117", fontFamily: "Outfit,sans-serif", display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1a2332", padding: "12px 20px", display: "flex", alignItems: "center", gap: "12px", background: "#0a0f18", flexShrink: 0 }}>
        <div style={{ width: "30px", height: "30px", borderRadius: "7px", background: "linear-gradient(135deg,#0ea5e9,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", flexShrink: 0 }}>
          💻
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: "14px", color: "#e2e8f0" }}>Simulador de Código</div>
          <div style={{ fontSize: "10px", color: "#334155", fontWeight: 500, letterSpacing: "0.05em" }}>LABORATÓRIO VISUAL DE PROGRAMAÇÃO</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
          
          <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "10px", color: "#334155", border: "1px solid #1a2332", borderRadius: "4px", padding: "3px 8px" }}>
            Python 3
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: "2px", background: "#111827", flexShrink: 0 }}>
        <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg,#0ea5e9,#6366f1)", transition: "width 0.3s ease" }} />
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "220px 1fr 280px", overflow: "hidden" }}>

        {/* Left sidebar */}
        <div style={{ borderRight: "1px solid #1a2332", overflowY: "auto", display: "flex", flexDirection: "column", background: "#0a0f18" }}>
          {/* Module tabs */}
          <div style={{ padding: "12px 12px 8px", borderBottom: "1px solid #1a2332", flexShrink: 0 }}>
            <div style={{ fontSize: "9px", fontWeight: 700, color: "#334155", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "8px" }}>
              Módulos
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {modules.map((mod) => {
                const isActive = activeModule === mod.id;
                const count = concepts.filter((c) => c.moduleId === mod.id).length;
                return (
                  <button
                    key={mod.id}
                    onClick={() => {
                      setActiveModule(mod.id);
                      const first = concepts.find((c) => c.moduleId === mod.id);
                      if (first) setSelectedId(first.id);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "9px 12px",
                      background: isActive ? `${mod.color}14` : "transparent",
                      border: `1px solid ${isActive ? mod.color + "44" : "#1a2332"}`,
                      borderRadius: "7px",
                      cursor: "pointer",
                      textAlign: "left",
                      width: "100%",
                      transition: "all 0.15s",
                    }}
                  >
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: isActive ? mod.color : "#334155", flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "Outfit,sans-serif", fontSize: "10px", fontWeight: 700, color: isActive ? mod.color : "#475569", letterSpacing: "0.04em" }}>
                        {mod.label}
                      </div>
                      <div style={{ fontFamily: "Outfit,sans-serif", fontSize: "11px", color: isActive ? "#94a3b8" : "#334155", marginTop: "1px" }}>
                        {mod.sublabel}
                      </div>
                    </div>
                    <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "10px", color: isActive ? mod.color : "#334155", background: isActive ? `${mod.color}22` : "#111827", border: `1px solid ${isActive ? mod.color + "33" : "#1a2332"}`, borderRadius: "10px", padding: "1px 7px" }}>
                      {count}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Concept list */}
          <div style={{ flex: 1, padding: "10px 12px", display: "flex", flexDirection: "column", gap: "5px" }}>
            <div style={{ fontSize: "9px", fontWeight: 700, color: "#334155", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "4px" }}>
              Conteúdo
            </div>
            {concepts.filter((c) => c.moduleId === activeModule).map((c) => (
              <ConceptCard key={c.id} concept={c} selected={selectedId === c.id} onClick={() => setSelectedId(c.id)} />
            ))}
          </div>

          <div style={{ padding: "10px 12px", borderTop: "1px solid #1a2332", flexShrink: 0 }}>
            <div style={{ padding: "10px 12px", background: "#111827", borderRadius: "8px", border: "1px solid #1a2332" }}>
              <div style={{ fontSize: "11px", color: "#334155", lineHeight: 1.6 }}>
                💡 Use <strong style={{ color: "#475569" }}>E se...?</strong> para alterar os valores e ver como o algoritmo muda.
              </div>
            </div>
          </div>
        </div>

        {/* Center: code + controls */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden", background: "#0d1117" }}>

          {/* Step badge */}
          <div style={{ padding: "10px 20px", borderBottom: "1px solid #1a2332", display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
            <span style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "10px", color: "#334155" }}>
              {String(stepIndex + 1).padStart(2, "0")}/{String(totalSteps).padStart(2, "0")}
            </span>
            <div style={{ padding: "3px 10px", borderRadius: "20px", background: badge.bg, border: `1px solid ${badge.border}`, color: badge.color, fontSize: "11px", fontWeight: 600 }}>
              {badge.label}
            </div>
            {/* Step dots */}
            <div style={{ marginLeft: "auto", display: "flex", gap: "3px", alignItems: "center" }}>
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => applyStep(i)}
                  title={`Passo ${i + 1}`}
                  style={{
                    width: i === stepIndex ? "18px" : "6px",
                    height: "6px",
                    borderRadius: "3px",
                    background: i < stepIndex ? "#1e3a5f" : i === stepIndex ? "#38bdf8" : "#1a2332",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    flexShrink: 0,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Code panel */}
          <div style={{ flex: 1, padding: "16px 20px", overflowY: "auto" }}>
            <CodePanel code={code} activeLineIndex={currentStep.line} highlight={currentStep.highlight} callout={currentStep.callout} />

            {/* Description */}
            <div style={{ marginTop: "14px", padding: "14px 16px", background: "#111827", border: "1px solid #1a2332", borderRadius: "8px", fontSize: "14px", color: "#94a3b8", lineHeight: 1.75 }}
              dangerouslySetInnerHTML={{
                __html: currentStep.description
                  .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#e2e8f0">$1</strong>')
                  .replace(/`([^`]+)`/g, '<code style="font-family:JetBrains Mono,monospace;font-size:12px;color:#38bdf8;background:#0c1f3f;padding:1px 6px;border-radius:3px;border:1px solid #1e3a5f">$1</code>'),
              }}
            />

            {/* Terminal */}
            <div style={{ marginTop: "14px" }}>
              <TerminalOutput lines={outputLines} />
            </div>
          </div>

          {/* Controls */}
          <div style={{ borderTop: "1px solid #1a2332", padding: "12px 20px", display: "flex", gap: "8px", alignItems: "center", flexShrink: 0, background: "#0a0f18" }}>
            <button
              onClick={reset}
              title="Reiniciar"
              style={{ padding: "8px 12px", background: "transparent", border: "1px solid #1e2d40", borderRadius: "6px", color: "#475569", fontSize: "16px", cursor: "pointer", lineHeight: 1 }}
            >
              ↺
            </button>
            <button
              onClick={goPrev}
              disabled={isFirst}
              style={{ padding: "8px 16px", background: "transparent", border: `1px solid ${isFirst ? "#111827" : "#1e2d40"}`, borderRadius: "6px", color: isFirst ? "#1e2d40" : "#64748b", fontSize: "13px", fontFamily: "Outfit,sans-serif", cursor: isFirst ? "not-allowed" : "pointer", transition: "all 0.15s" }}
            >
              ← Anterior
            </button>

            {/* Auto-play */}
            <button
              onClick={toggleAutoPlay}
              style={{
                padding: "8px 14px",
                background: isAutoPlaying ? "#0f2744" : "transparent",
                border: `1px solid ${isAutoPlaying ? "#38bdf8" : "#1e2d40"}`,
                borderRadius: "6px",
                color: isAutoPlaying ? "#38bdf8" : "#475569",
                fontSize: "13px",
                fontFamily: "Outfit,sans-serif",
                cursor: "pointer",
                fontWeight: isAutoPlaying ? 700 : 400,
                transition: "all 0.15s",
              }}
            >
              {isAutoPlaying ? "⏸ Pausar" : "▶ Auto"}
            </button>

            <button
              onClick={goNext}
              disabled={isLast}
              style={{
                flex: 1,
                padding: "10px 16px",
                background: isLast ? "#111827" : "linear-gradient(135deg,#0ea5e9,#6366f1)",
                border: "none",
                borderRadius: "6px",
                color: isLast ? "#1e2d40" : "#fff",
                fontSize: "14px",
                fontFamily: "Outfit,sans-serif",
                cursor: isLast ? "default" : "pointer",
                fontWeight: 700,
                transition: "all 0.15s",
              }}
            >
              {isLast ? "✓ Fim da Simulação" : "Próximo Passo →"}
            </button>
          </div>
        </div>

        {/* Right: Memory + addresses */}
        <div style={{ borderLeft: "1px solid #1a2332", display: "flex", flexDirection: "column", overflow: "hidden", background: "#0a0f18" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid #1a2332", flexShrink: 0 }}>
            <div style={{ fontSize: "9px", fontWeight: 700, color: "#334155", letterSpacing: "0.12em", textTransform: "uppercase" }}>
              Memória RAM
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px" }}>
            {varEntries.length === 0 ? (
              <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "11px", color: "#1a2332", textAlign: "center", marginTop: "40px" }}>
                nenhuma variável alocada
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "center" }}>
                {varEntries.map(([name, value]) => (
                  <MemoryBox
                    key={name}
                    name={name}
                    value={value}
                    color={getVarColor(name, concept.varColors)}
                    changed={changedVars.has(name)}
                  />
                ))}
              </div>
            )}

            {/* Diff log */}
            {changedVars.size > 0 && (
              <div style={{ marginTop: "20px", padding: "10px 12px", background: "#080d14", borderRadius: "6px", border: "1px solid #1a2332" }}>
                <div style={{ fontSize: "9px", color: "#334155", letterSpacing: "0.08em", fontFamily: "JetBrains Mono,monospace", marginBottom: "6px" }}>ALTERAÇÕES NESTE PASSO</div>
                {[...changedVars].map((name) => {
                  const color = getVarColor(name, concept.varColors);
                  return (
                    <div key={name} style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "12px", color, padding: "2px 0" }}>
                      {name} ← {String(currentStep.vars[name])}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Address table */}
            <div style={{ marginTop: "24px" }}>
              <div style={{ fontSize: "9px", fontWeight: 700, color: "#1a2332", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px", fontFamily: "JetBrains Mono,monospace" }}>
                ENDEREÇOS (ILUSTRATIVO)
              </div>
              {varEntries.map(([name], idx) => (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "4px 0", borderBottom: "1px solid #111827" }}>
                  <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "10px", color: "#1e2d40" }}>
                    0x{(0x7ffd0000 + idx * 8).toString(16).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, height: "1px", background: "#111827" }} />
                  <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "10px", color: getVarColor(name, concept.varColors) }}>
                    {name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Current inputs display */}
          <div style={{ borderTop: "1px solid #1a2332", padding: "12px 16px", flexShrink: 0 }}>
            <div style={{ fontSize: "9px", fontWeight: 700, color: "#334155", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "8px" }}>
              Entrada Atual
            </div>
            {concept.inputs.map((field) => (
              <div key={field.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 0" }}>
                <span style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "11px", color: "#475569" }}>{field.label}</span>
                <span style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "12px", color: "#38bdf8", fontWeight: 700 }}>{String(inputs[field.key])}</span>
              </div>
            ))}
            <button
              onClick={() => setShowEse(true)}
              style={{ marginTop: "10px", width: "100%", padding: "7px", background: "transparent", border: "1px solid #2d3748", borderRadius: "6px", color: "#a78bfa", fontFamily: "Outfit,sans-serif", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
            >
              Alterar Entrada
            </button>
          </div>
        </div>
      </div>

      {/* E se modal */}
      {showEse && (
        <ESeModal
          concept={concept}
          inputs={inputs}
          onApply={(newInputs) => {
            setInputs(newInputs);
            initConcept(concept, newInputs);
          }}
          onClose={() => setShowEse(false)}
        />
      )}
    </div>
  );
}
