// ═══════════════════════════════════════════════════════════════════════════════
// Tipos
// ═══════════════════════════════════════════════════════════════════════════════

export type VarValue = string | number | boolean | null | VarValue[];
export type VarState = Record<string, VarValue>;

export type Highlight = "normal" | "enter" | "condition-true" | "condition-false" | "loop" | "done";

export interface Step {
  /** Índice (base 0) da linha de código em destaque */
  line: number;
  /** Explicação do passo. Aceita **negrito**, *itálico* e `código`. */
  description: string;
  /** Estado da memória DEPOIS de executar a linha */
  vars: VarState;
  /** Texto que o print() mostraria no terminal neste passo */
  output?: string;
  highlight?: Highlight;
  /** Anotação curta mostrada ao lado da linha de código */
  callout?: string;
  /** Pilha de chamadas, da base para o topo (usada só em recursão) */
  stack?: string[];
  /** "Prever antes de ver": pergunta feita ANTES de este passo executar */
  predict?: Predict;
  /** Célula de uma lista em destaque (ex.: o item que está sendo lido) */
  focus?: { name: string; index: number };
}

export interface Predict {
  question: string;
  options: string[];
  /** Índice da opção correta */
  answer: number;
  /** Pista mostrada depois do primeiro erro */
  hint: string;
}

export interface Quiz {
  question: string;
  options: string[];
  /** Índice da opção correta */
  answer: number;
  explanation: string;
}

export interface InputField {
  key: string;
  label: string;
  type: "number" | "text";
  min?: number;
  max?: number;
  step?: number;
}

export interface ConceptDef {
  id: string;
  moduleId: string;
  label: string;
  emoji: string;
  tagline: string;
  language: string;
  varColors: Record<string, string>;
  inputs: InputField[];
  defaultInputs: Record<string, VarValue>;
  generateCode: (inputs: Record<string, VarValue>) => string[];
  generateSteps: (inputs: Record<string, VarValue>) => Step[];
  /** Pergunta de fixação mostrada ao final da simulação */
  quiz?: Quiz;
}

export interface Module {
  id: string;
  label: string;
  sublabel: string;
  color: string;
}

export const modules: Module[] = [
  { id: "iniciante", label: "Módulo 1", sublabel: "Primeiros Passos", color: "#4ade80" },
  { id: "intermediario", label: "Módulo 2", sublabel: "Algoritmos", color: "#38bdf8" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// Helpers: mostram os valores do jeito que o Python mostraria
// ═══════════════════════════════════════════════════════════════════════════════

/** print() de um valor: True/False/None e texto sem aspas */
export function pyStr(v: VarValue): string {
  if (typeof v === "boolean") return v ? "True" : "False";
  if (Array.isArray(v)) return `[${v.map(pyItem).join(", ")}]`;
  if (v === null) return "None";
  return String(v);
}

/** Dentro de uma lista, o print() mostra os textos com aspas simples */
function pyItem(v: VarValue): string {
  return typeof v === "string" ? `'${v}'` : pyStr(v);
}

/** Valor dentro da "caixinha": textos aparecem com aspas, como no código */
export function pyRepr(v: VarValue): string {
  if (Array.isArray(v)) return `[${v.map(pyRepr).join(", ")}]`;
  return typeof v === "string" ? `"${v}"` : pyStr(v);
}

/** Tipo do valor: int, float, str, bool */
export function pyType(v: VarValue): string {
  if (Array.isArray(v)) return "list";
  if (typeof v === "boolean") return "bool";
  if (typeof v === "number") return Number.isInteger(v) ? "int" : "float";
  if (typeof v === "string") return "str";
  return "NoneType";
}

/** Em Python, 10 / 2 é 5.0 (float), nunca 5 */
export function pyFloat(n: number): string {
  return Number.isInteger(n) ? `${n}.0` : String(n);
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Monta uma pergunta de previsão. `slot` escolhe em que posição a resposta certa
 * aparece (assim ela não fica sempre na mesma posição). Retorna undefined se não
 * sobrar nenhuma alternativa errada (a pergunta não faria sentido).
 */
function makePredict(
  question: string,
  correct: string,
  distractors: string[],
  hint: string,
  slot = 0,
): Predict | undefined {
  const wrong = [...new Set(distractors)].filter((d) => d !== correct).slice(0, 3);
  if (wrong.length === 0) return undefined;
  const at = Math.min(slot, wrong.length);
  const options = [...wrong];
  options.splice(at, 0, correct);
  return { question, options, answer: at, hint };
}

/** Pergunta de verdadeiro/falso, sempre na mesma ordem */
function boolPredict(question: string, truth: boolean, hint: string): Predict {
  return { question, options: ["Verdadeira", "Falsa"], answer: truth ? 0 : 1, hint };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MÓDULO INICIANTE
// ═══════════════════════════════════════════════════════════════════════════════

const variavelConcept: ConceptDef = {
  id: "variavel",
  moduleId: "iniciante",
  label: "O que é uma Variável?",
  emoji: "📦",
  tagline: "Variáveis são caixinhas que guardam informação na memória",
  language: "Python",
  varColors: { nome: "#4ade80", idade: "#38bdf8", cidade: "#f472b6" },
  inputs: [],
  defaultInputs: {},
  generateCode: () => [
    'nome = "Ana"',
    "idade = 14",
    'cidade = "São Paulo"',
    'print("Olá,", nome)',
    "print(idade)",
  ],
  generateSteps: (): Step[] => [
    {
      line: 0,
      description:
        "Uma **variável** é como uma caixinha etiquetada que guarda um valor. Aqui criamos a variável `nome` e colocamos o texto `\"Ana\"` dentro dela. O sinal `=` é o operador de **atribuição** — ele coloca o valor à direita dentro da caixinha à esquerda.",
      vars: {},
      highlight: "enter",
      callout: "cria a variável",
    },
    {
      line: 0,
      description:
        "Veja a caixinha `nome` aparecer na memória com o valor **Ana**. O computador reservou um espaço na RAM e colocou uma etiqueta `nome` nele.",
      vars: { nome: "Ana" },
      highlight: "enter",
    },
    {
      line: 1,
      description:
        "Criamos a variável `idade` com o valor **14**. Note que não usamos aspas — **14** é um número inteiro (`int`), não um texto. Aspas só aparecem em textos (`str`).",
      vars: { nome: "Ana", idade: 14 },
      highlight: "enter",
      callout: "número inteiro, sem aspas",
    },
    {
      line: 2,
      description:
        'Criamos `cidade` com o valor **"São Paulo"**. Agora temos **três variáveis** na memória ao mesmo tempo, cada uma com sua etiqueta e seu valor.',
      vars: { nome: "Ana", idade: 14, cidade: "São Paulo" },
      highlight: "enter",
      callout: "texto (str) usa aspas",
    },
    {
      line: 3,
      description:
        "A função `print()` exibe valores na tela. Aqui ela lê o conteúdo da caixinha `nome` e imprime. A variável **não some** — ela continua na memória para ser usada quantas vezes quisermos.",
      vars: { nome: "Ana", idade: 14, cidade: "São Paulo" },
      output: "Olá, Ana",
      highlight: "done",
    },
    {
      line: 4,
      description:
        "Imprimimos o valor de `idade`. Perceba: usamos o **nome** da variável, e o computador busca automaticamente o valor guardado nela.",
      vars: { nome: "Ana", idade: 14, cidade: "São Paulo" },
      output: "14",
      highlight: "done",
    },
  ],
  quiz: {
    question: "Qual linha cria uma variável chamada `cor` guardando o texto azul?",
    options: ['cor = azul', 'cor = "azul"', '"cor" = azul', 'azul = "cor"'],
    answer: 1,
    explanation:
      'Textos precisam de aspas: `cor = "azul"`. Sem aspas, o Python procuraria uma variável chamada `azul` e daria erro.',
  },
};

const tiposConcept: ConceptDef = {
  id: "tipos",
  moduleId: "iniciante",
  label: "Tipos de Dados",
  emoji: "🏷️",
  tagline: "Cada variável tem um tipo: número, texto, decimal ou verdadeiro/falso",
  language: "Python",
  varColors: { inteiro: "#38bdf8", texto: "#4ade80", decimal: "#fb923c", logico: "#f472b6" },
  inputs: [],
  defaultInputs: {},
  generateCode: () => [
    "inteiro = 42",
    'texto = "Olá!"',
    "decimal = 3.14",
    "logico = True",
    "print(type(inteiro))",
    "print(type(texto))",
    "print(type(decimal))",
    "print(type(logico))",
  ],
  generateSteps: (): Step[] => [
    {
      line: 0,
      description:
        "**`int` (Inteiro)** — guarda números inteiros, positivos ou negativos, sem vírgula. Exemplos: `0`, `42`, `-7`, `1000`. São usados para contar, indexar e fazer cálculos exatos.",
      vars: { inteiro: 42 },
      highlight: "enter",
      callout: "int → número inteiro",
    },
    {
      line: 1,
      description:
        "**`str` (String / Texto)** — guarda sequências de caracteres. Sempre entre aspas simples `'...'` ou duplas `\"...\"`. Exemplos: `\"Ana\"`, `'Python'`, `\"123\"` (note: `\"123\"` é texto, não número!).",
      vars: { inteiro: 42, texto: "Olá!" },
      highlight: "enter",
      callout: "str → texto, usa aspas",
    },
    {
      line: 2,
      description:
        "**`float` (Decimal)** — guarda números com casas decimais. Usa ponto `.` como separador (não vírgula). Exemplos: `3.14`, `0.5`, `-9.8`. Ideal para medidas, preços e cálculos científicos.",
      vars: { inteiro: 42, texto: "Olá!", decimal: 3.14 },
      highlight: "enter",
      callout: "float → número com ponto",
    },
    {
      line: 3,
      description:
        "**`bool` (Booleano)** — só tem dois valores possíveis: `True` (verdadeiro) ou `False` (falso). É o tipo mais simples, mas fundamental para decisões e condições. Começa com letra maiúscula em Python.",
      vars: { inteiro: 42, texto: "Olá!", decimal: 3.14, logico: true },
      highlight: "enter",
      callout: "bool → True ou False",
    },
    {
      line: 4,
      description:
        "A função `type()` revela qual é o tipo de uma variável. Imprimimos o tipo de `inteiro` — o Python responde com `<class 'int'>`.",
      vars: { inteiro: 42, texto: "Olá!", decimal: 3.14, logico: true },
      output: "<class 'int'>",
      highlight: "done",
    },
    {
      line: 5,
      description: "Tipo de `texto` — o Python responde `<class 'str'>` (abreviação de *string*).",
      vars: { inteiro: 42, texto: "Olá!", decimal: 3.14, logico: true },
      output: "<class 'str'>",
      highlight: "done",
    },
    {
      line: 6,
      description: "Tipo de `decimal` — `<class 'float'>` (*floating point number*, número de ponto flutuante).",
      vars: { inteiro: 42, texto: "Olá!", decimal: 3.14, logico: true },
      output: "<class 'float'>",
      highlight: "done",
    },
    {
      line: 7,
      description:
        "Tipo de `logico` — `<class 'bool'>` (*boolean*, booleano). Tudo na computação se reduz a isso: verdadeiro ou falso.",
      vars: { inteiro: 42, texto: "Olá!", decimal: 3.14, logico: true },
      output: "<class 'bool'>",
      highlight: "done",
    },
  ],
  quiz: {
    question: 'Qual é o tipo do valor `"123"` (com aspas)?',
    options: ["int", "str", "float", "bool"],
    answer: 1,
    explanation: 'Tudo que está entre aspas é texto (`str`), mesmo que pareça um número. `"123"` é texto; `123` é `int`.',
  },
};

const palavrasReservadasConcept: ConceptDef = {
  id: "palavras-reservadas",
  moduleId: "iniciante",
  label: "Palavras Reservadas",
  emoji: "🔒",
  tagline: "Palavras que o Python já usa — você não pode dar esse nome a variáveis",
  language: "Python",
  varColors: { nota: "#38bdf8", aprovado: "#4ade80" },
  inputs: [{ key: "nota", label: "Valor de nota", type: "number", min: 0, max: 10, step: 0.5 }],
  defaultInputs: { nota: 7.5 },
  generateCode: ({ nota }) => [
    "# Palavras reservadas em uso:",
    `nota = ${nota}`,
    "if nota >= 6:",
    "    aprovado = True",
    "else:",
    "    aprovado = False",
    "print(aprovado)",
  ],
  generateSteps: ({ nota }): Step[] => {
    const n = Number(nota);
    const passou = n >= 6;
    const steps: Step[] = [
      {
        line: 0,
        description:
          "**Palavras reservadas** (ou *keywords*) são termos que o Python já usa internamente. Você **não pode** criar variáveis com esses nomes. Escrever `if = 10` causaria erro, pois `if` pertence ao Python. Esta linha começa com `#`: é um **comentário**, que o Python ignora.",
        vars: {},
        highlight: "normal",
        callout: "comentário: o Python ignora",
      },
      {
        line: 1,
        description:
          "`nota` é um nome **válido** para variável — o Python não o reservou. Bons nomes descrevem o que guardam: `nota`, `idade`, `preco`. Evite nomes genéricos como `x` ou `a`.",
        vars: { nota: n },
        highlight: "enter",
        callout: "nome de variável livre",
      },
      {
        line: 2,
        description: `**\`if\`** é uma palavra reservada — significa *se* em inglês. O Python testa a condição \`nota >= 6\`, ou seja, \`${n} >= 6\`. O resultado é **${passou ? "True" : "False"}**.`,
        vars: { nota: n },
        highlight: passou ? "condition-true" : "condition-false",
        predict: boolPredict(
          `\`nota\` vale ${n}. A condição \`nota >= 6\` é...`,
          passou,
          "`>=` significa *maior ou igual*. Compare os dois números.",
        ),
        callout: "keyword: if (se)",
      },
    ];

    if (passou) {
      steps.push(
        {
          line: 3,
          description:
            "A condição é **verdadeira**, então executamos este bloco e criamos `aprovado`. `True` também é palavra reservada — representa o valor lógico verdadeiro.",
          vars: { nota: n, aprovado: true },
          highlight: "condition-true",
          callout: "keyword: True",
        },
        {
          line: 4,
          description:
            "**`else`** é palavra reservada — significa *caso contrário*. Como a condição do `if` foi verdadeira, esse bloco é **ignorado**.",
          vars: { nota: n, aprovado: true },
          highlight: "condition-false",
          callout: "keyword: else (senão)",
        },
      );
    } else {
      steps.push(
        {
          line: 4,
          description:
            "A condição do `if` foi **falsa**, então o Python pula para o **`else`** — palavra reservada que significa *caso contrário*.",
          vars: { nota: n },
          highlight: "condition-true",
          callout: "keyword: else (senão)",
        },
        {
          line: 5,
          description:
            "Executamos o bloco do `else`: `aprovado` recebe `False`, outra palavra reservada — o valor lógico falso.",
          vars: { nota: n, aprovado: false },
          highlight: "enter",
          callout: "keyword: False",
        },
      );
    }

    steps.push({
      line: 6,
      description:
        "**`print`** é uma função embutida — não é palavra reservada, mas é especial. Imprimimos `aprovado`. Outras keywords importantes: `for`, `while`, `def`, `class`, `return`, `import`, `and`, `or`, `not`, `in`.",
      vars: { nota: n, aprovado: passou },
      output: pyStr(passou),
      highlight: "done",
      callout: "função built-in",
    });
    return steps;
  },
  quiz: {
    question: "Qual destes nomes NÃO pode ser usado como nome de variável?",
    options: ["nota", "preco", "else", "idade"],
    answer: 2,
    explanation: "`else` é uma palavra reservada do Python. Os outros são nomes livres.",
  },
};

const operadoresConcept: ConceptDef = {
  id: "operadores",
  moduleId: "iniciante",
  label: "Operadores e Expressões",
  emoji: "🧮",
  tagline: "Como o computador faz cálculos e comparações",
  language: "Python",
  varColors: { a: "#38bdf8", b: "#f472b6", soma: "#4ade80", resto: "#fb923c", igual: "#facc15" },
  inputs: [
    { key: "a", label: "Valor de a", type: "number", min: 1, max: 50, step: 1 },
    { key: "b", label: "Valor de b", type: "number", min: 1, max: 50, step: 1 },
  ],
  defaultInputs: { a: 10, b: 3 },
  generateCode: ({ a, b }) => [
    `a = ${a}`,
    `b = ${b}`,
    `soma = a + b`,
    `print(a - b)   # subtração`,
    `print(a * b)   # multiplicação`,
    `print(a / b)   # divisão`,
    `resto = a % b`,
    `igual = (a == b)`,
    `print(soma, resto, igual)`,
  ],
  generateSteps: ({ a, b }): Step[] => {
    const av = Number(a);
    const bv = Number(b);
    const soma = av + bv;
    const resto = av % bv;
    const igual = av === bv;
    return [
      {
        line: 0,
        description: `Definimos \`a = ${av}\`. O operador \`=\` é de **atribuição** — ele não testa igualdade, apenas guarda o valor.`,
        vars: { a: av },
        highlight: "enter",
        callout: "= é atribuição, não igualdade",
      },
      {
        line: 1,
        description: `Definimos \`b = ${bv}\`.`,
        vars: { a: av, b: bv },
        highlight: "enter",
      },
      {
        line: 2,
        description: `**Adição** \`+\`: \`${av} + ${bv} = ${soma}\`. O resultado é guardado em \`soma\`. Os operadores aritméticos são: \`+\` (soma), \`-\` (subtração), \`*\` (multiplicação), \`/\` (divisão).`,
        vars: { a: av, b: bv, soma },
        highlight: "normal",
        callout: "+ é adição",
      },
      {
        line: 3,
        description: `**Subtração** \`-\`: \`${av} - ${bv} = ${av - bv}\`. O texto após \`#\` é um **comentário** — o Python ignora completamente. Comentários são notas para humanos.`,
        vars: { a: av, b: bv, soma },
        output: String(av - bv),
        highlight: "normal",
        callout: "# comentário, ignorado",
      },
      {
        line: 4,
        description: `**Multiplicação** \`*\`: \`${av} * ${bv} = ${av * bv}\`. Em programação usamos \`*\` no lugar do símbolo ×.`,
        vars: { a: av, b: bv, soma },
        output: String(av * bv),
        highlight: "normal",
        callout: "* é multiplicação",
      },
      {
        line: 5,
        description: `**Divisão** \`/\`: \`${av} / ${bv}\` dá \`${pyFloat(av / bv)}\`. A divisão em Python **sempre** retorna um \`float\`, mesmo quando é exata (\`10 / 5\` é \`2.0\`). Use \`//\` para divisão inteira (sem casas decimais).`,
        vars: { a: av, b: bv, soma },
        output: pyFloat(av / bv),
        highlight: "normal",
        callout: "/ retorna float",
        predict: makePredict(
          `O que \`print(a / b)\` vai mostrar, com a = ${av} e b = ${bv}?`,
          pyFloat(av / bv),
          [
            String(Math.trunc(av / bv)),
            pyFloat(Math.trunc(av / bv)),
            pyFloat(Number((av / bv).toFixed(2))),
            String(av - bv),
          ],
          "A divisão com `/` sempre devolve um número decimal (`float`), mesmo quando é exata.",
          1,
        ),
      },
      {
        line: 6,
        description: `**Módulo** \`%\`: retorna o **resto** da divisão inteira. \`${av} % ${bv}\` é **${resto}**. Muito usado para verificar se um número é par (\`n % 2 == 0\`).`,
        vars: { a: av, b: bv, soma, resto },
        highlight: "normal",
        callout: "% é o resto da divisão",
        predict: makePredict(
          `Quanto vale \`a % b\`, com a = ${av} e b = ${bv}?`,
          String(resto),
          [String(Math.trunc(av / bv)), String(av - bv), String(bv), String(av + bv)],
          "`%` devolve o **resto** da divisão: quanto sobra depois de dividir `a` por `b` em números inteiros.",
          2,
        ),
      },
      {
        line: 7,
        description: `**Comparação** \`==\`: testa se dois valores são **iguais**. \`${av} == ${bv}\` é **${pyStr(igual)}**. Note: \`=\` atribui, \`==\` compara. Outros comparadores: \`!=\`, \`>\`, \`<\`, \`>=\`, \`<=\`.`,
        vars: { a: av, b: bv, soma, resto, igual },
        highlight: "normal",
        callout: "== compara, = atribui",
        predict: boolPredict(
          `Com a = ${av} e b = ${bv}, a comparação \`a == b\` é...`,
          igual,
          "`==` compara os valores: só é verdadeira se forem exatamente iguais.",
        ),
      },
      {
        line: 8,
        description: `Imprimimos \`soma\` (${soma}), \`resto\` (${resto}) e \`igual\` (${pyStr(igual)}). O \`print()\` aceita vários valores separados por vírgula e coloca um espaço entre eles.`,
        vars: { a: av, b: bv, soma, resto, igual },
        output: `${soma} ${resto} ${pyStr(igual)}`,
        highlight: "done",
      },
    ];
  },
  quiz: {
    question: "Quanto vale `17 % 5`?",
    options: ["3.4", "2", "12", "3"],
    answer: 1,
    explanation: "`%` devolve o resto da divisão. 17 dividido por 5 dá 3 e sobra **2** (5 × 3 = 15, e 17 − 15 = 2).",
  },
};

const THRESHOLD = 50;

const atribuicaoConcept: ConceptDef = {
  id: "atribuicao",
  moduleId: "iniciante",
  label: "Mudando Valores de Variáveis",
  emoji: "✏️",
  tagline: "Variáveis podem ser atualizadas a qualquer momento durante o programa",
  language: "Python",
  varColors: { pontos: "#c084fc", nivel: "#fb923c", nome: "#4ade80" },
  inputs: [{ key: "pontosIniciais", label: "Pontos iniciais", type: "number", min: 0, max: 100, step: 5 }],
  defaultInputs: { pontosIniciais: 15 },
  generateCode: ({ pontosIniciais }) => [
    `pontos = ${pontosIniciais}`,
    'nome = "Jogador"',
    "pontos = pontos + 10",
    "pontos = pontos + 25",
    "pontos = pontos + 5",
    'nivel = "Iniciante"',
    `if pontos >= ${THRESHOLD}:`,
    '    nivel = "Avançado"',
    "print(nome, pontos, nivel)",
  ],
  generateSteps: ({ pontosIniciais }): Step[] => {
    const p0 = Number(pontosIniciais);
    const p1 = p0 + 10;
    const p2 = p1 + 25;
    const p3 = p2 + 5;
    const avanca = p3 >= THRESHOLD;
    const nivelFinal = avanca ? "Avançado" : "Iniciante";

    const steps: Step[] = [
      {
        line: 0,
        description: `A variável \`pontos\` começa com **${p0}**. Uma variável pode ser **reatribuída** a qualquer momento — o valor antigo é descartado e o novo ocupa o espaço.`,
        vars: { pontos: p0 },
        highlight: "enter",
      },
      {
        line: 1,
        description: `Criamos \`nome\` com **"Jogador"**. Variáveis de texto (\`str\`) também podem ser reatribuídas.`,
        vars: { pontos: p0, nome: "Jogador" },
        highlight: "enter",
      },
      {
        line: 2,
        description: `\`pontos = pontos + 10\` — o computador primeiro **lê** o valor atual de \`pontos\` (${p0}), **soma 10** e **guarda** o resultado (${p1}) de volta na mesma variável. O lado direito do \`=\` é calculado primeiro.`,
        vars: { pontos: p1, nome: "Jogador" },
        highlight: "normal",
        callout: "lê → calcula → guarda",
        predict: makePredict(
          `\`pontos\` vale ${p0} agora. Quanto vai valer depois de \`pontos = pontos + 10\`?`,
          String(p1),
          [String(p0), "10", String(p1 + 10)],
          "Primeiro o Python **lê** o valor atual de `pontos`; depois soma 10.",
          0,
        ),
      },
      {
        line: 3,
        description: `\`pontos = pontos + 25\` → \`${p1} + 25 = ${p2}\`. A variável foi atualizada novamente.`,
        vars: { pontos: p2, nome: "Jogador" },
        highlight: "normal",
      },
      {
        line: 4,
        description: `\`pontos = pontos + 5\` → \`${p2} + 5 = ${p3}\`. Total acumulado: **${p3} pontos**.`,
        vars: { pontos: p3, nome: "Jogador" },
        highlight: "normal",
      },
      {
        line: 5,
        description: `Criamos \`nivel\` com valor inicial **"Iniciante"**.`,
        vars: { pontos: p3, nome: "Jogador", nivel: "Iniciante" },
        highlight: "enter",
      },
      {
        line: 6,
        description: `Verificamos: \`${p3} >= ${THRESHOLD}\`? **${avanca ? "Verdadeiro" : "Falso"}**. ${
          avanca
            ? "O jogador tem pontos suficientes para avançar de nível."
            : `O jogador ainda não atingiu ${THRESHOLD} pontos. Tente aumentar os pontos iniciais em **Alterar entrada**.`
        }`,
        vars: { pontos: p3, nome: "Jogador", nivel: "Iniciante" },
        highlight: avanca ? "condition-true" : "condition-false",
        predict: boolPredict(
          `\`pontos\` vale ${p3}. A condição \`pontos >= ${THRESHOLD}\` é...`,
          avanca,
          "`>=` significa *maior ou igual*. Compare os dois números.",
        ),
      },
    ];

    if (avanca) {
      steps.push({
        line: 7,
        description: `\`nivel\` é **reatribuído** de \`"Iniciante"\` para \`"Avançado"\`. A variável de texto foi atualizada — é exatamente o mesmo mecanismo que atualizar um número.`,
        vars: { pontos: p3, nome: "Jogador", nivel: "Avançado" },
        highlight: "normal",
      });
    }

    steps.push({
      line: 8,
      description: "Imprimimos os três valores finais: nome, pontos acumulados e nível atingido.",
      vars: { pontos: p3, nome: "Jogador", nivel: nivelFinal },
      output: `Jogador ${p3} ${nivelFinal}`,
      highlight: "done",
    });
    return steps;
  },
  quiz: {
    question: "Se `x = 5` e depois executamos `x = x + 2`, qual é o valor final de `x`?",
    options: ["5", "2", "7", "52"],
    answer: 2,
    explanation:
      "O Python calcula o lado direito primeiro (`5 + 2 = 7`) e só depois guarda o resultado em `x`. O valor antigo (5) é descartado.",
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// MÓDULO INTERMEDIÁRIO
// ═══════════════════════════════════════════════════════════════════════════════

/** Garante que o fim do range nunca fica antes do início */
function loopRange({ inicio, fim }: Record<string, VarValue>) {
  const start = Number(inicio);
  const end = Math.max(start, Number(fim));
  return { start, end };
}

const loopConcept: ConceptDef = {
  id: "loop",
  moduleId: "intermediario",
  label: "Como funciona um Loop",
  emoji: "🔄",
  tagline: "Veja como o computador repete instruções automaticamente",
  language: "Python",
  varColors: { soma: "#38bdf8", i: "#4ade80" },
  inputs: [
    { key: "inicio", label: "Início do range", type: "number", min: 0, max: 10, step: 1 },
    { key: "fim", label: "Fim do range (incluso)", type: "number", min: 1, max: 20, step: 1 },
  ],
  defaultInputs: { inicio: 1, fim: 5 },
  generateCode: (inputs) => {
    const { start, end } = loopRange(inputs);
    return ["soma = 0", `for i in range(${start}, ${end + 1}):`, "    soma = soma + i", "    print(soma)", "print('Fim!')"];
  },
  generateSteps: (inputs): Step[] => {
    const { start, end } = loopRange(inputs);
    const steps: Step[] = [
      {
        line: 0,
        description: "Criamos a variável `soma` com valor inicial **0**. Ela vai acumular o total a cada volta do loop.",
        vars: { soma: 0 },
        highlight: "enter",
      },
    ];
    let soma = 0;
    for (let i = start; i <= end; i++) {
      const isFirst = i === start;
      const isLast = i === end;
      steps.push({
        line: 1,
        description: isFirst
          ? `O \`for\` começa. \`range(${start}, ${end + 1})\` gera os números de **${start}** até **${end}** (o último valor, ${end + 1}, **não** entra). Agora \`i\` recebe **${i}**.`
          : isLast
            ? `\`i\` avança para **${i}**. Última volta!`
            : `\`i\` avança para **${i}**.`,
        vars: { soma, i },
        highlight: "loop",
        callout: isFirst ? "i recebe o 1º valor" : undefined,
      });
      const novaSoma = soma + i;
      steps.push({
        line: 2,
        description: `\`soma = ${soma} + ${i} = ${novaSoma}\`. Esta linha está **indentada**, por isso faz parte do loop e se repete a cada volta.`,
        vars: { soma: novaSoma, i },
        highlight: "normal",
        predict:
          i - start === 1 || i - start === 3
            ? makePredict(
                `Agora \`i\` vale ${i} e \`soma\` vale ${soma}. Quanto vai valer \`soma\` depois de \`soma = soma + i\`?`,
                String(novaSoma),
                [String(i), String(soma), String(novaSoma + i)],
                "Some o valor **atual** de `soma` com o valor de `i`.",
                1,
              )
            : undefined,
      });
      soma = novaSoma;
      steps.push({
        line: 3,
        description: `Imprimimos \`soma\`: **${soma}**.`,
        vars: { soma, i },
        output: String(soma),
        highlight: "normal",
      });
    }
    steps.push({
      line: 4,
      description: `O \`range\` acabou: não há mais valores para \`i\`. O loop termina e o Python segue para a linha seguinte, que **não** está indentada. \`i\` ficou com **${end}**.`,
      vars: { soma, i: end },
      output: "Fim!",
      highlight: "done",
    });
    return steps;
  },
  quiz: {
    question: "Quantas vezes o corpo de `for i in range(1, 4):` é executado?",
    options: ["4", "3", "1", "5"],
    answer: 1,
    explanation: "`range(1, 4)` gera 1, 2 e 3 — o valor final (4) **não** entra. São 3 voltas.",
  },
};

const swapConcept: ConceptDef = {
  id: "swap",
  moduleId: "intermediario",
  label: "Trocar Valor de Variáveis",
  emoji: "🔀",
  tagline: "Entenda como trocar dois valores sem perder nenhum",
  language: "Python",
  varColors: { a: "#f472b6", b: "#c084fc", temp: "#fb923c" },
  inputs: [
    { key: "a", label: "Valor de A", type: "number", min: -999, max: 999, step: 1 },
    { key: "b", label: "Valor de B", type: "number", min: -999, max: 999, step: 1 },
  ],
  defaultInputs: { a: 10, b: 25 },
  generateCode: ({ a, b }) => [`a = ${a}`, `b = ${b}`, "temp = a", "a = b", "b = temp", "print(a, b)"],
  generateSteps: ({ a, b }): Step[] => {
    const av = Number(a);
    const bv = Number(b);
    return [
      { line: 0, description: `Criamos \`a = ${av}\`.`, vars: { a: av }, highlight: "enter" },
      { line: 1, description: `Criamos \`b = ${bv}\`.`, vars: { a: av, b: bv }, highlight: "enter" },
      {
        line: 2,
        description: `Salvamos \`a\` em \`temp = ${av}\`. Sem isso, perderíamos o valor!`,
        vars: { a: av, b: bv, temp: av },
        highlight: "normal",
        callout: "guarda a antes de sobrescrever",
      },
      {
        line: 3,
        description: `\`a = b\`. Agora \`a = ${bv}\`. O antigo valor de \`a\` está seguro em \`temp\`.`,
        vars: { a: bv, b: bv, temp: av },
        highlight: "normal",
        predict: makePredict(
          "Depois de `a = b`, quanto vale `a`?",
          String(bv),
          [String(av), String(av + bv)],
          "Atribuição **copia** o valor da direita para a variável da esquerda.",
          1,
        ),
      },
      {
        line: 4,
        description: `\`b = temp\`. Agora \`b = ${av}\`. Troca completa!`,
        vars: { a: bv, b: av, temp: av },
        highlight: "normal",
      },
      {
        line: 5,
        description: `Imprimimos: \`a = ${bv}\` e \`b = ${av}\` — trocados com sucesso! O Python também tem um atalho, \`a, b = b, a\`, mas entender o papel do \`temp\` mostra o que acontece por baixo.`,
        vars: { a: bv, b: av, temp: av },
        output: `${bv} ${av}`,
        highlight: "done",
      },
    ];
  },
  quiz: {
    question: "Por que usamos a variável `temp` ao trocar os valores de `a` e `b`?",
    options: [
      "Para deixar o código mais bonito",
      "Para não perder o valor de `a` quando ele for sobrescrito",
      "Porque o Python exige três variáveis",
      "Para somar os dois valores",
    ],
    answer: 1,
    explanation:
      "Ao fazer `a = b`, o valor antigo de `a` seria perdido. O `temp` guarda esse valor para podermos devolvê-lo a `b`.",
  },
};

const conditionalConcept: ConceptDef = {
  id: "conditional",
  moduleId: "intermediario",
  label: "Estrutura Condicional",
  emoji: "⚖️",
  tagline: "Veja como o computador toma decisões com if/elif/else",
  language: "Python",
  varColors: { idade: "#facc15" },
  inputs: [
    { key: "idade", label: "Valor de idade", type: "number", min: 0, max: 120, step: 1 },
    { key: "limAdulto", label: "Limite adulto (>=)", type: "number", min: 1, max: 99, step: 1 },
    { key: "limAdolescente", label: "Limite adolescente (>=)", type: "number", min: 1, max: 99, step: 1 },
  ],
  defaultInputs: { idade: 16, limAdulto: 18, limAdolescente: 13 },
  generateCode: ({ idade, limAdulto, limAdolescente }) => [
    `idade = ${idade}`,
    `if idade >= ${limAdulto}:`,
    `    print('Maior de idade')`,
    `elif idade >= ${limAdolescente}:`,
    `    print('Adolescente')`,
    `else:`,
    `    print('Criança')`,
  ],
  generateSteps: ({ idade, limAdulto, limAdolescente }): Step[] => {
    const id = Number(idade);
    const la = Number(limAdulto);
    const ladol = Number(limAdolescente);
    const steps: Step[] = [
      { line: 0, description: `Criamos \`idade = ${id}\`.`, vars: { idade: id }, highlight: "enter" },
      {
        line: 1,
        description: `\`${id} >= ${la}\`? **${id >= la ? "Verdadeiro!" : "Falso."}** ${id >= la ? "Entramos no `if`." : "Bloco `if` ignorado."}`,
        vars: { idade: id },
        highlight: id >= la ? "condition-true" : "condition-false",
        predict: boolPredict(
          `\`idade\` vale ${id}. A condição \`idade >= ${la}\` é...`,
          id >= la,
          "`>=` significa *maior ou igual*. Compare os dois números.",
        ),
      },
    ];
    if (id >= la) {
      steps.push({
        line: 2,
        description: "Imprimimos **'Maior de idade'**. Blocos `elif` e `else` são ignorados: o Python só executa o **primeiro** bloco verdadeiro.",
        vars: { idade: id },
        output: "Maior de idade",
        highlight: "done",
      });
    } else {
      steps.push({
        line: 3,
        description: `\`${id} >= ${ladol}\`? **${id >= ladol ? "Verdadeiro!" : "Falso."}** ${id >= ladol ? "Entramos no `elif`." : "Bloco `elif` ignorado."}`,
        vars: { idade: id },
        highlight: id >= ladol ? "condition-true" : "condition-false",
        predict: boolPredict(
          `A primeira condição foi falsa. Agora, \`idade >= ${ladol}\` (com idade ${id}) é...`,
          id >= ladol,
          "Só chegamos ao `elif` porque o `if` foi falso. Compare os dois números.",
        ),
      });
      if (id >= ladol) {
        steps.push({
          line: 4,
          description: "Imprimimos **'Adolescente'**. Bloco `else` ignorado.",
          vars: { idade: id },
          output: "Adolescente",
          highlight: "done",
        });
      } else {
        steps.push({
          line: 5,
          description: "Nenhuma condição foi verdadeira. Caímos no `else` — o caso padrão.",
          vars: { idade: id },
          highlight: "condition-true",
        });
        steps.push({
          line: 6,
          description: "Imprimimos **'Criança'**.",
          vars: { idade: id },
          output: "Criança",
          highlight: "done",
        });
      }
    }
    return steps;
  },
  quiz: {
    question: "Com `idade = 20`, `if idade >= 18` e `elif idade >= 13`, quais blocos são executados?",
    options: ["Só o if", "if e elif", "Só o elif", "Só o else"],
    answer: 0,
    explanation:
      "O Python executa apenas o **primeiro** bloco cuja condição for verdadeira. Como 20 >= 18, entra no `if` e ignora o resto.",
  },
};

// ── Listas ─────────────────────────────────────────────────────────────────────

const FRUTAS = ["maçã", "uva", "pera"];

function listaInputs({ indice, fruta }: Record<string, VarValue>) {
  const i = clamp(Math.trunc(Number(indice)) || 0, 0, FRUTAS.length - 1);
  // tira aspas e barras para não quebrar o código mostrado na tela
  const nova = String(fruta ?? "").replace(/["'\\]/g, "").trim().slice(0, 14) || "manga";
  return { i, nova };
}

const listasConcept: ConceptDef = {
  id: "listas",
  moduleId: "intermediario",
  label: "Listas",
  emoji: "🗂️",
  tagline: "Uma variável que guarda vários valores, cada um com seu índice",
  language: "Python",
  varColors: { frutas: "#f472b6" },
  inputs: [
    { key: "indice", label: "Índice para ler (0 a 2)", type: "number", min: 0, max: 2, step: 1 },
    { key: "fruta", label: "Fruta para adicionar", type: "text" },
  ],
  defaultInputs: { indice: 2, fruta: "manga" },
  generateCode: (inputs) => {
    const { i, nova } = listaInputs(inputs);
    return [
      'frutas = ["maçã", "uva", "pera"]',
      `print(frutas[${i}])`,
      `frutas.append("${nova}")`,
      'frutas[1] = "kiwi"',
      "print(len(frutas))",
      "print(frutas)",
    ];
  },
  generateSteps: (inputs): Step[] => {
    const { i, nova } = listaInputs(inputs);
    const inicial = [...FRUTAS];
    const comNova = [...inicial, nova];
    const final = [...comNova];
    final[1] = "kiwi";
    const lido = inicial[i];

    return [
      {
        line: 0,
        description:
          "Uma **lista** guarda vários valores em uma única variável, em ordem. Cada item ocupa uma posição numerada, chamada **índice**. Atenção: a contagem começa no **0**, não no 1. Os itens ficam entre colchetes `[ ]`, separados por vírgula.",
        vars: { frutas: inicial },
        highlight: "enter",
        callout: "lista com 3 itens",
      },
      {
        line: 1,
        description: `\`frutas[${i}]\` lê o item da posição **${i}**, que é **"${lido}"**. O primeiro item é o índice 0, o segundo é o 1, e assim por diante.`,
        vars: { frutas: inicial },
        focus: { name: "frutas", index: i },
        output: lido,
        highlight: "normal",
        callout: `lê o índice ${i}`,
        predict: makePredict(
          `O que \`print(frutas[${i}])\` vai mostrar?`,
          lido,
          inicial.filter((f) => f !== lido),
          "A contagem começa no **0**: `frutas[0]` é o primeiro item.",
          1,
        ),
      },
      {
        line: 2,
        description: `\`.append("${nova}")\` **adiciona** um item no **fim** da lista. Agora ela tem 4 itens e o novo ocupa o índice **3**. Diferente de uma caixinha simples, a lista pode crescer.`,
        vars: { frutas: comNova },
        highlight: "normal",
        callout: "adiciona no fim",
      },
      {
        line: 3,
        description:
          'Atribuir a uma posição **troca** o item que estava lá. O `"uva"` (índice 1) foi substituído por `"kiwi"` e deixou de existir na lista. O tamanho da lista não mudou.',
        vars: { frutas: final },
        highlight: "normal",
        callout: "troca o item do índice 1",
        predict: makePredict(
          'Depois de `frutas[1] = "kiwi"`, o que acontece com o item que estava na posição 1?',
          'Ele é substituído por "kiwi"',
          [
            '"kiwi" é inserido e os outros andam uma casa',
            '"kiwi" vai para o fim da lista',
            "Dá erro, pois a posição já está ocupada",
          ],
          "Atribuir a uma posição da lista funciona como atribuir a uma variável: o valor antigo é descartado.",
          0,
        ),
      },
      {
        line: 4,
        description: `\`len(frutas)\` conta quantos itens a lista tem: **${final.length}**. O último índice é sempre \`len - 1\`, ou seja, **${final.length - 1}**.`,
        vars: { frutas: final },
        output: String(final.length),
        highlight: "normal",
        predict: makePredict(
          "Quanto vale `len(frutas)` agora?",
          String(final.length),
          ["3", "5", "1"],
          "Conte todos os itens, incluindo o que entrou com `append`.",
          2,
        ),
      },
      {
        line: 5,
        description:
          "`print` de uma lista mostra todos os itens entre colchetes. Repare que o Python usa aspas simples ao imprimir listas de textos; é só um detalhe de exibição.",
        vars: { frutas: final },
        output: pyStr(final),
        highlight: "done",
      },
    ];
  },
  quiz: {
    question: "Qual é o índice do PRIMEIRO item de uma lista em Python?",
    options: ["0", "1", "-1", "Depende do tamanho da lista"],
    answer: 0,
    explanation: "Em Python (e na maioria das linguagens), a contagem começa no **0**. O último item de uma lista de 3 é o índice 2.",
  },
};

function listaNotas(inputs: Record<string, VarValue>): number[] {
  return ["n1", "n2", "n3", "n4"].map((k) => clamp(Math.trunc(Number(inputs[k])) || 0, 0, 10));
}

const maiorConcept: ConceptDef = {
  id: "lista-for",
  moduleId: "intermediario",
  label: "Percorrendo uma Lista",
  emoji: "🔍",
  tagline: "Use for + if para achar o maior valor de uma lista",
  language: "Python",
  varColors: { notas: "#38bdf8", nota: "#4ade80", maior: "#fb923c" },
  inputs: [
    { key: "n1", label: "Nota 1", type: "number", min: 0, max: 10, step: 1 },
    { key: "n2", label: "Nota 2", type: "number", min: 0, max: 10, step: 1 },
    { key: "n3", label: "Nota 3", type: "number", min: 0, max: 10, step: 1 },
    { key: "n4", label: "Nota 4", type: "number", min: 0, max: 10, step: 1 },
  ],
  defaultInputs: { n1: 7, n2: 4, n3: 9, n4: 6 },
  generateCode: (inputs) => [
    `notas = [${listaNotas(inputs).join(", ")}]`,
    "maior = notas[0]",
    "for nota in notas:",
    "    if nota > maior:",
    "        maior = nota",
    "print(maior)",
  ],
  generateSteps: (inputs): Step[] => {
    const notas = listaNotas(inputs);
    const steps: Step[] = [
      {
        line: 0,
        description:
          "Criamos uma lista com 4 notas. Para achar a maior, vamos **percorrer** a lista: olhar um item de cada vez e comparar.",
        vars: { notas },
        highlight: "enter",
        callout: "lista com 4 itens",
      },
      {
        line: 1,
        description: `Começamos supondo que o primeiro item (\`notas[0]\`, que vale **${notas[0]}**) é o maior. Se encontrarmos um valor maior no caminho, trocamos.`,
        vars: { notas, maior: notas[0] },
        focus: { name: "notas", index: 0 },
        highlight: "enter",
        callout: "chute inicial",
      },
    ];

    let maior = notas[0];
    notas.forEach((nota, k) => {
      const focus = { name: "notas", index: k };
      steps.push({
        line: 2,
        description:
          k === 0
            ? `O \`for\` percorre a lista. Na primeira volta, \`nota\` recebe **${nota}**, o item de índice 0.`
            : `\`nota\` recebe o próximo item da lista (índice ${k}): **${nota}**.`,
        vars: { notas, maior, nota },
        focus,
        highlight: "loop",
        callout: k === 0 ? "nota = notas[0]" : undefined,
      });

      const maiorQue = nota > maior;
      steps.push({
        line: 3,
        description: `\`${nota} > ${maior}\`? **${maiorQue ? "Verdadeiro!" : "Falso."}** ${
          maiorQue ? "Achamos um valor maior." : "O maior continua o mesmo."
        }`,
        vars: { notas, maior, nota },
        focus,
        highlight: maiorQue ? "condition-true" : "condition-false",
        predict:
          k === 1 || k === 3
            ? boolPredict(
                `\`nota\` vale ${nota} e \`maior\` vale ${maior}. A condição \`nota > maior\` é...`,
                maiorQue,
                "`>` significa *maior que* (sem o igual). Compare os dois números.",
              )
            : undefined,
      });

      if (maiorQue) {
        maior = nota;
        steps.push({
          line: 4,
          description: `\`maior = nota\`: o maior valor encontrado até agora passa a ser **${nota}**.`,
          vars: { notas, maior, nota },
          focus,
          highlight: "normal",
          callout: "novo maior",
        });
      }
    });

    steps.push({
      line: 5,
      description: `A lista acabou, então o loop terminou. \`maior\` guarda o maior valor da lista: **${maior}**.`,
      vars: { notas, maior, nota: notas[notas.length - 1] },
      output: String(maior),
      highlight: "done",
    });
    return steps;
  },
  quiz: {
    question: "Para que serve a variável `maior` neste programa?",
    options: [
      "Guardar o maior valor encontrado até agora",
      "Contar quantos itens a lista tem",
      "Guardar a soma de todos os itens",
      "Guardar o último item da lista",
    ],
    answer: 0,
    explanation:
      "A cada volta, se `nota` for maior que `maior`, o `maior` é atualizado. No fim, ele guarda o maior valor da lista inteira.",
  },
};

// ── while ──────────────────────────────────────────────────────────────────────

function whileInputs({ meta, deposito }: Record<string, VarValue>) {
  return {
    meta: clamp(Math.trunc(Number(meta)) || 10, 10, 100),
    dep: clamp(Math.trunc(Number(deposito)) || 10, 10, 50),
  };
}

const whileConcept: ConceptDef = {
  id: "while",
  moduleId: "intermediario",
  label: "Loop while",
  emoji: "⏳",
  tagline: "Repete enquanto a condição for verdadeira, sem saber quantas voltas serão",
  language: "Python",
  varColors: { saldo: "#4ade80", meta: "#facc15", semana: "#38bdf8" },
  inputs: [
    { key: "meta", label: "Meta a atingir", type: "number", min: 10, max: 100, step: 10 },
    { key: "deposito", label: "Valor guardado por semana", type: "number", min: 10, max: 50, step: 10 },
  ],
  defaultInputs: { meta: 50, deposito: 20 },
  generateCode: (inputs) => {
    const { meta, dep } = whileInputs(inputs);
    return [
      "saldo = 0",
      `meta = ${meta}`,
      "semana = 0",
      "while saldo < meta:",
      `    saldo = saldo + ${dep}`,
      "    semana = semana + 1",
      "    print(semana, saldo)",
      'print("Meta atingida!")',
    ];
  },
  generateSteps: (inputs): Step[] => {
    const { meta, dep } = whileInputs(inputs);
    const steps: Step[] = [
      { line: 0, description: "Começamos com `saldo` em **0**: ainda não guardamos nada.", vars: { saldo: 0 }, highlight: "enter" },
      {
        line: 1,
        description: `A \`meta\` é **${meta}**. O loop vai continuar até o saldo chegar nela.`,
        vars: { saldo: 0, meta },
        highlight: "enter",
      },
      {
        line: 2,
        description: "`semana` conta quantas voltas já demos.",
        vars: { saldo: 0, meta, semana: 0 },
        highlight: "enter",
      },
    ];

    let saldo = 0;
    let semana = 0;
    for (let volta = 0; volta < 50; volta++) {
      const continua = saldo < meta;
      steps.push({
        line: 3,
        description:
          volta === 0
            ? `O \`while\` testa a condição **antes** de cada volta: \`${saldo} < ${meta}\`? **Verdadeiro!** Então executamos o bloco. Quantas voltas serão? Não sabemos de antemão: depende da condição.`
            : `Testamos de novo: \`${saldo} < ${meta}\`? **${continua ? "Verdadeiro!" : "Falso."}** ${
                continua ? "Mais uma volta." : "A condição é falsa: o loop termina e o programa segue adiante."
              }`,
        vars: { saldo, meta, semana },
        highlight: continua ? "loop" : "condition-false",
        callout: volta === 0 ? "testa antes de cada volta" : undefined,
        predict:
          volta === 1 || !continua
            ? boolPredict(
                `\`saldo\` vale ${saldo} e \`meta\` vale ${meta}. A condição \`saldo < meta\` é...`,
                continua,
                "`<` significa *menor que*. Compare os dois números.",
              )
            : undefined,
      });
      if (!continua) break;

      const antes = saldo;
      saldo += dep;
      steps.push({
        line: 4,
        description:
          volta === 0
            ? `\`saldo = ${antes} + ${dep} = ${saldo}\`. Repare: o bloco **muda** algo que a condição usa (\`saldo\`). Se isso nunca acontecesse, o \`while\` nunca terminaria: seria um **loop infinito**.`
            : `\`saldo = ${antes} + ${dep} = ${saldo}\`.`,
        vars: { saldo, meta, semana },
        highlight: "normal",
        callout: volta === 0 ? "muda o que a condição usa" : undefined,
      });
      semana += 1;
      steps.push({
        line: 5,
        description: `\`semana\` sobe para **${semana}**.`,
        vars: { saldo, meta, semana },
        highlight: "normal",
      });
      steps.push({
        line: 6,
        description: `Imprimimos a semana e o saldo. Depois, o Python **volta ao \`while\`** para testar a condição outra vez.`,
        vars: { saldo, meta, semana },
        output: `${semana} ${saldo}`,
        highlight: "normal",
      });
    }

    steps.push({
      line: 7,
      description: `O loop terminou depois de **${semana} voltas**, com saldo **${saldo}**.${
        saldo > meta ? " Repare que o saldo passou da meta: o `while` só testa a condição no começo de cada volta." : ""
      }`,
      vars: { saldo, meta, semana },
      output: "Meta atingida!",
      highlight: "done",
    });
    return steps;
  },
  quiz: {
    question: "O que acontece se esquecermos de atualizar `saldo` dentro do `while saldo < meta`?",
    options: [
      "O programa roda para sempre (loop infinito)",
      "O loop executa uma única vez",
      "O Python avisa e pula o loop",
      "O saldo volta a ser zero",
    ],
    answer: 0,
    explanation:
      "Se nada dentro do bloco muda o que a condição testa, ela continua verdadeira para sempre e o `while` nunca termina.",
  },
};

// ── Funções ────────────────────────────────────────────────────────────────────

const funcaoConcept: ConceptDef = {
  id: "funcao",
  moduleId: "intermediario",
  label: "Funções com Parâmetros",
  emoji: "🧩",
  tagline: "Uma receita reutilizável: você muda os valores, o código é o mesmo",
  language: "Python",
  varColors: {
    base: "#38bdf8",
    altura: "#f472b6",
    resultado: "#fb923c",
    a1: "#4ade80",
    a2: "#c084fc",
  },
  inputs: [
    { key: "b1", label: "1ª chamada: base", type: "number", min: 1, max: 10, step: 1 },
    { key: "h1", label: "1ª chamada: altura", type: "number", min: 1, max: 10, step: 1 },
    { key: "b2", label: "2ª chamada: base", type: "number", min: 1, max: 10, step: 1 },
    { key: "h2", label: "2ª chamada: altura", type: "number", min: 1, max: 10, step: 1 },
  ],
  defaultInputs: { b1: 5, h1: 3, b2: 4, h2: 6 },
  generateCode: (inputs) => {
    const [b1, h1, b2, h2] = funcaoArgs(inputs);
    return [
      "def area(base, altura):",
      "    resultado = base * altura",
      "    return resultado",
      "",
      `a1 = area(${b1}, ${h1})`,
      `a2 = area(${b2}, ${h2})`,
      "print(a1, a2)",
    ];
  },
  generateSteps: (inputs): Step[] => {
    const [b1, h1, b2, h2] = funcaoArgs(inputs);
    const r1 = b1 * h1;
    const r2 = b2 * h2;
    const naoGuardadas = makePredict(
      "Depois que a função termina, as variáveis `base`, `altura` e `resultado` ainda existem na memória?",
      "Não: elas só existem enquanto a função roda",
      ["Sim, ficam guardadas para sempre", "Só `base` continua existindo", "Só `resultado` continua existindo"],
      "Variáveis criadas dentro de uma função são **locais**: desaparecem quando ela devolve o resultado.",
      0,
    );

    return [
      {
        line: 0,
        description:
          "`def` **define** uma função: ensina ao Python uma receita chamada `area`. Nada é calculado agora, só registrado. `base` e `altura` são **parâmetros**: espaços reservados que serão preenchidos a cada chamada.",
        vars: {},
        stack: [],
        highlight: "enter",
        callout: "só define, ainda não executa",
      },
      {
        line: 4,
        description: `Chamamos \`area(${b1}, ${h1})\`. Os valores **${b1}** e **${h1}** são os **argumentos**: eles preenchem os parâmetros, então \`base\` recebe ${b1} e \`altura\` recebe ${h1}. A chamada entra na pilha.`,
        vars: { base: b1, altura: h1 },
        stack: [`area(${b1}, ${h1})`],
        highlight: "enter",
        callout: "argumentos → parâmetros",
      },
      {
        line: 1,
        description: `Dentro da função: \`base * altura\` = \`${b1} * ${h1}\` = **${r1}**, guardado na variável local \`resultado\`.`,
        vars: { base: b1, altura: h1, resultado: r1 },
        stack: [`area(${b1}, ${h1})`],
        highlight: "normal",
        predict: makePredict(
          `Dentro da função, \`base\` vale ${b1} e \`altura\` vale ${h1}. Quanto vale \`resultado\`?`,
          String(r1),
          [String(b1 + h1), String(b1), String(h1)],
          "`*` é multiplicação: multiplique `base` por `altura`.",
          1,
        ),
      },
      {
        line: 2,
        description: `\`return\` **devolve** o valor **${r1}** para quem chamou a função e a encerra. Ela sai da pilha.`,
        vars: { base: b1, altura: h1, resultado: r1 },
        stack: [`area(${b1}, ${h1})`],
        highlight: "normal",
        callout: "devolve e encerra",
      },
      {
        line: 4,
        description: `O valor devolvido (**${r1}**) é guardado em \`a1\`. Repare: \`base\`, \`altura\` e \`resultado\` **sumiram** da memória. Variáveis criadas dentro da função só existem enquanto ela roda.`,
        vars: { a1: r1 },
        stack: [],
        highlight: "enter",
        callout: "variáveis locais sumiram",
        predict: naoGuardadas,
      },
      {
        line: 5,
        description: `Chamamos a **mesma função** com outros argumentos: \`area(${b2}, ${h2})\`. O código da função é o mesmo; só os valores mudam. É isso que torna as funções reutilizáveis.`,
        vars: { a1: r1, base: b2, altura: h2 },
        stack: [`area(${b2}, ${h2})`],
        highlight: "enter",
        callout: "mesma função, outros valores",
      },
      {
        line: 1,
        description: `Dentro da função: \`${b2} * ${h2}\` = **${r2}**.`,
        vars: { a1: r1, base: b2, altura: h2, resultado: r2 },
        stack: [`area(${b2}, ${h2})`],
        highlight: "normal",
      },
      {
        line: 2,
        description: `\`return\` devolve **${r2}** e a função encerra de novo.`,
        vars: { a1: r1, base: b2, altura: h2, resultado: r2 },
        stack: [`area(${b2}, ${h2})`],
        highlight: "normal",
      },
      {
        line: 5,
        description: `O valor **${r2}** é guardado em \`a2\`, e as variáveis locais somem de novo.`,
        vars: { a1: r1, a2: r2 },
        stack: [],
        highlight: "enter",
      },
      {
        line: 6,
        description: "Imprimimos os dois resultados, calculados pela mesma função.",
        vars: { a1: r1, a2: r2 },
        stack: [],
        output: `${r1} ${r2}`,
        highlight: "done",
      },
    ];
  },
  quiz: {
    question: "O que o `return` faz dentro de uma função?",
    options: [
      "Devolve um valor para quem chamou e encerra a função",
      "Imprime o valor na tela",
      "Cria uma variável que dura para sempre",
      "Repete a função mais uma vez",
    ],
    answer: 0,
    explanation:
      "`return` entrega o resultado para o ponto onde a função foi chamada (aqui, para guardar em `a1`) e termina a função. Para mostrar na tela, usamos `print`.",
  },
};

function funcaoArgs(inputs: Record<string, VarValue>): [number, number, number, number] {
  const get = (k: string) => clamp(Math.trunc(Number(inputs[k])) || 1, 1, 10);
  return [get("b1"), get("h1"), get("b2"), get("h2")];
}

/** Fatorial só faz sentido para inteiros pequenos (a pilha precisa caber na tela) */
const fatN = (n: VarValue) => clamp(Math.trunc(Number(n)) || 1, 1, 7);

const fatorialConcept: ConceptDef = {
  id: "fatorial",
  moduleId: "intermediario",
  label: "Recursão: Fatorial",
  emoji: "♾️",
  tagline: "Veja uma função chamando ela mesma para calcular n!",
  language: "Python",
  varColors: { n: "#34d399", resultado: "#fb923c" },
  inputs: [{ key: "n", label: "Calcular fatorial de n", type: "number", min: 1, max: 7, step: 1 }],
  defaultInputs: { n: 4 },
  generateCode: ({ n }) => [
    "def fatorial(n):",
    "    if n == 0 or n == 1:",
    "        return 1",
    "    return n * fatorial(n - 1)",
    "",
    `resultado = fatorial(${fatN(n)})`,
    "print(resultado)",
  ],
  generateSteps: ({ n }): Step[] => {
    const nv = fatN(n);
    /** Pilha da base (fatorial(from)) até o topo (fatorial(to)) */
    const frames = (from: number, to: number) => {
      const list: string[] = [];
      for (let k = from; k >= to; k--) list.push(`fatorial(${k})`);
      return list;
    };

    const steps: Step[] = [
      {
        line: 5,
        description: `Chamamos \`fatorial(${nv})\`. O Python cria um espaço de trabalho para essa chamada (chamado *frame*) e o coloca na **pilha de chamadas**. Cada chamada que ainda não terminou fica esperando na pilha.`,
        vars: { n: nv },
        stack: frames(nv, nv),
        highlight: "enter",
        callout: "1ª chamada",
      },
    ];

    for (let i = nv; i > 1; i--) {
      steps.push({
        line: 1,
        description: `${i === nv ? "Dentro de" : "Nova chamada no topo da pilha:"} \`fatorial(${i})\`. Pergunta: \`${i} == 0 or ${i} == 1\`? **Falso.** Então continuamos.`,
        vars: { n: i },
        stack: frames(nv, i),
        highlight: "condition-false",
      });
      steps.push({
        line: 3,
        description: `Precisamos de \`${i} * fatorial(${i - 1})\`, mas ainda não sabemos quanto vale \`fatorial(${i - 1})\`. Então \`fatorial(${i})\` **espera** e chama a si mesma com \`${i - 1}\`.`,
        vars: { n: i },
        stack: frames(nv, i),
        highlight: "loop",
        callout: "chama a si mesma",
      });
    }

    steps.push(
      {
        line: 1,
        description: `${nv === 1 ? "Dentro de" : "Nova chamada no topo da pilha:"} \`fatorial(1)\`. Pergunta: \`1 == 0 or 1 == 1\`? **Verdadeiro!** Este é o **caso base**: aqui a recursão para.`,
        vars: { n: 1 },
        stack: frames(nv, 1),
        highlight: "condition-true",
        callout: "caso base",
      },
      {
        line: 2,
        description:
          nv === 1
            ? "`fatorial(1)` retorna **1** e sai da pilha. Não havia ninguém esperando, então a resposta vai direto para quem chamou."
            : "`fatorial(1)` retorna **1** e sai da pilha. Agora a recursão começa a **desempilhar**: cada chamada que estava esperando recebe sua resposta.",
        vars: { n: 1 },
        stack: frames(nv, 1),
        highlight: "enter",
      },
    );

    let acc = 1;
    for (let i = 2; i <= nv; i++) {
      const anterior = acc;
      acc *= i;
      steps.push({
        line: 3,
        description: `\`fatorial(${i})\` recebeu **${anterior}** de volta e calcula \`${i} * ${anterior} = ${acc}\`. Retorna **${acc}** e sai da pilha.`,
        vars: { n: i },
        stack: frames(nv, i),
        highlight: "normal",
        predict:
          i === nv || i === 3
            ? makePredict(
                `\`fatorial(${i - 1})\` devolveu **${anterior}**. Quanto vai retornar \`fatorial(${i})\`, que calcula \`${i} * ${anterior}\`?`,
                String(acc),
                [String(anterior + i), String(i), String(acc + anterior)],
                "Multiplique `n` pelo valor que a chamada de baixo devolveu.",
                0,
              )
            : undefined,
      });
    }

    steps.push(
      {
        line: 5,
        description: `A pilha esvaziou. A chamada original devolve **${acc}**, que é guardado em \`resultado\`.`,
        vars: { resultado: acc },
        stack: [],
        highlight: "enter",
      },
      {
        line: 6,
        description: `Imprimimos o fatorial de ${nv}: **${acc}**.`,
        vars: { resultado: acc },
        stack: [],
        output: String(acc),
        highlight: "done",
      },
    );
    return steps;
  },
  quiz: {
    question: "Na função `fatorial`, qual é o **caso base** que faz a recursão parar?",
    options: ["n == 0 or n == 1, que retorna 1", "n == 10", "return n * fatorial(n - 1)", "print(resultado)"],
    answer: 0,
    explanation:
      "Toda recursão precisa de um caso base: uma situação simples que se resolve sem chamar a função de novo. Sem ele, a função chamaria a si mesma para sempre.",
  },
};

export const concepts: ConceptDef[] = [
  variavelConcept,
  tiposConcept,
  palavrasReservadasConcept,
  operadoresConcept,
  atribuicaoConcept,
  loopConcept,
  whileConcept,
  swapConcept,
  conditionalConcept,
  listasConcept,
  maiorConcept,
  funcaoConcept,
  fatorialConcept,
];
