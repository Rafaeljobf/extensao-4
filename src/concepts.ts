export type VarValue = string | number | boolean | null;
export type VarState = Record<string, VarValue>;

export interface Step {
  line: number;
  description: string;
  vars: VarState;
  output?: string;
  highlight?: "normal" | "enter" | "condition-true" | "condition-false" | "loop" | "done";
  /** Optional annotation shown alongside the code line (beginner callouts) */
  callout?: string;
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
      vars: { nome: "Ana", idade: 14, cidade: "SP" },
      highlight: "enter",
      callout: "texto (str) usa aspas",
    },
    {
      line: 3,
      description:
        'A função `print()` exibe valores na tela. Aqui ela lê o conteúdo da caixinha `nome` e imprime. A variável **não some** — ela continua na memória para ser usada quantas vezes quisermos.',
      vars: { nome: "Ana", idade: 14, cidade: "SP" },
      output: "Olá, Ana",
      highlight: "done",
    },
    {
      line: 4,
      description:
        "Imprimimos o valor de `idade`. Perceba: usamos o **nome** da variável, e o computador busca automaticamente o valor guardado nela.",
      vars: { nome: "Ana", idade: 14, cidade: "SP" },
      output: "14",
      highlight: "done",
    },
  ],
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
      callout: "float → número com vírgula",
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
      description: "Tipo de `logico` — `<class 'bool'>` (*boolean*, booleano). Tudo na computação se reduz a isso: verdadeiro ou falso.",
      vars: { inteiro: 42, texto: "Olá!", decimal: 3.14, logico: true },
      output: "<class 'bool'>",
      highlight: "done",
    },
  ],
};

const palavrasReservadasConcept: ConceptDef = {
  id: "palavras-reservadas",
  moduleId: "iniciante",
  label: "Palavras Reservadas",
  emoji: "🔒",
  tagline: "Palavras que o Python já usa — você não pode dar esse nome a variáveis",
  language: "Python",
  varColors: { resultado: "#facc15", aprovado: "#4ade80" },
  inputs: [],
  defaultInputs: {},
  generateCode: () => [
    "# Palavras reservadas em uso:",
    "nota = 7.5",
    "if nota >= 6:",
    "    aprovado = True",
    "else:",
    "    aprovado = False",
    "print(aprovado)",
  ],
  generateSteps: (): Step[] => [
    {
      line: 0,
      description:
        "**Palavras reservadas** (ou *keywords*) são termos que o Python já usa internamente. Você **não pode** criar variáveis com esses nomes. Escrever `if = 10` causaria erro, pois `if` pertence ao Python.",
      vars: {},
      highlight: "normal",
      callout: "comentário: linha explicativa",
    },
    {
      line: 1,
      description:
        "`nota` é um nome **válido** para variável — o Python não o reservou. Bons nomes de variáveis descrevem o que guardam: `nota`, `idade`, `preco`. Evite nomes genéricos como `x` ou `a`.",
      vars: { nota: 7.5 },
      highlight: "enter",
      callout: "nome de variável livre",
    },
    {
      line: 2,
      description:
        "**`if`** é uma palavra reservada — significa *se* em inglês. O Python reconhece `if` como início de uma decisão. A condição `nota >= 6` usa o operador `>=` (maior ou igual).",
      vars: { nota: 7.5 },
      highlight: "condition-true",
      callout: "keyword: if (se)",
    },
    {
      line: 3,
      description:
        "A condição `7.5 >= 6` é **verdadeira**, então executamos esse bloco. `True` também é palavra reservada — representa o valor lógico verdadeiro.",
      vars: { nota: 7.5, aprovado: true },
      highlight: "condition-true",
      callout: "keyword: True",
    },
    {
      line: 4,
      description:
        "**`else`** é palavra reservada — significa *caso contrário*. Como a condição do `if` foi verdadeira, esse bloco é **ignorado** agora.",
      vars: { nota: 7.5, aprovado: true },
      highlight: "condition-false",
      callout: "keyword: else (senão)",
    },
    {
      line: 6,
      description:
        "**`print`** é uma função embutida — não é palavra reservada, mas é especial. Imprimimos `aprovado`. Outras keywords importantes: `for`, `while`, `def`, `class`, `return`, `import`, `and`, `or`, `not`, `in`.",
      vars: { nota: 7.5, aprovado: true },
      output: "True",
      highlight: "done",
      callout: "função built-in",
    },
  ],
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
    const av = Number(a), bv = Number(b);
    return [
      {
        line: 0,
        description: "Definimos `a = " + av + "`. O operador `=` é de **atribuição** — ele não testa igualdade, apenas guarda o valor.",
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
        description: `**Adição** \`+\`: \`${av} + ${bv} = ${av + bv}\`. O resultado é guardado em \`soma\`. Os operadores aritméticos são: \`+\` (soma), \`-\` (subtração), \`*\` (multiplicação), \`/\` (divisão).`,
        vars: { a: av, b: bv, soma: av + bv },
        highlight: "normal",
        callout: "+ é adição",
      },
      {
        line: 3,
        description: `**Subtração** \`-\`: \`${av} - ${bv} = ${av - bv}\`. O texto após \`#\` é um **comentário** — o Python ignora completamente. Comentários são notas para humanos.`,
        vars: { a: av, b: bv, soma: av + bv },
        output: String(av - bv),
        highlight: "normal",
        callout: "# comentário, ignorado",
      },
      {
        line: 4,
        description: `**Multiplicação** \`*\`: \`${av} × ${bv} = ${av * bv}\`. Em programação usamos \`*\` no lugar do símbolo ×.`,
        vars: { a: av, b: bv, soma: av + bv },
        output: String(av * bv),
        highlight: "normal",
        callout: "* é multiplicação",
      },
      {
        line: 5,
        description: `**Divisão** \`/\`: \`${av} ÷ ${bv} = ${(av / bv).toFixed(4)}\`. A divisão em Python sempre retorna um \`float\`. Use \`//\` para divisão inteira (sem casas decimais).`,
        vars: { a: av, b: bv, soma: av + bv },
        output: String(av / bv),
        highlight: "normal",
        callout: "/ retorna float",
      },
      {
        line: 6,
        description: `**Módulo** \`%\`: retorna o **resto** da divisão inteira. \`${av} ÷ ${bv}\` — o resto é **${av % bv}**. Muito usado para verificar se um número é par (\`n % 2 == 0\`).`,
        vars: { a: av, b: bv, soma: av + bv, resto: av % bv },
        highlight: "normal",
        callout: "% é o resto da divisão",
      },
      {
        line: 7,
        description: `**Comparação** \`==\`: testa se dois valores são **iguais**. \`${av} == ${bv}\` é **${av === bv ? "True" : "False"}**. Note: \`=\` atribui, \`==\` compara. Outros comparadores: \`!=\`, \`>\`, \`<\`, \`>=\`, \`<=\`.`,
        vars: { a: av, b: bv, soma: av + bv, resto: av % bv, igual: av === bv },
        highlight: "normal",
        callout: "== compara, = atribui",
      },
      {
        line: 8,
        description: `Imprimimos \`soma\` (${av + bv}), \`resto\` (${av % bv}) e \`igual\` (${av === bv}). O \`print()\` aceita múltiplos valores separados por vírgula.`,
        vars: { a: av, b: bv, soma: av + bv, resto: av % bv, igual: av === bv },
        output: `${av + bv}  ${av % bv}  ${av === bv}`,
        highlight: "done",
      },
    ];
  },
};

const atribuicaoConcept: ConceptDef = {
  id: "atribuicao",
  moduleId: "iniciante",
  label: "Mudando Valores de Variáveis",
  emoji: "✏️",
  tagline: "Variáveis podem ser atualizadas a qualquer momento durante o programa",
  language: "Python",
  varColors: { pontos: "#c084fc", nivel: "#fb923c", nome: "#4ade80" },
  inputs: [
    { key: "pontosIniciais", label: "Pontos iniciais", type: "number", min: 0, max: 100, step: 5 },
  ],
  defaultInputs: { pontosIniciais: 0 },
  generateCode: ({ pontosIniciais }) => [
    `pontos = ${pontosIniciais}`,
    'nome = "Jogador"',
    "pontos = pontos + 10",
    "pontos = pontos + 25",
    "pontos = pontos + 5",
    'nivel = "Iniciante"',
    "if pontos >= 30:",
    '    nivel = "Avançado"',
    "print(nome, pontos, nivel)",
  ],
  generateSteps: ({ pontosIniciais }): Step[] => {
    const p0 = Number(pontosIniciais);
    const p1 = p0 + 10, p2 = p1 + 25, p3 = p2 + 5;
    const nivelFinal = p3 >= 30 ? "Avançado" : "Iniciante";
    return [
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
        description: `\`pontos = pontos + 10\` — aqui o computador primeiro **lê** o valor atual de \`pontos\` (${p0}), **soma 10**, e **guarda** o resultado (${p1}) de volta na mesma variável. O lado direito do \`=\` é calculado primeiro.`,
        vars: { pontos: p1, nome: "Jogador" },
        highlight: "normal",
        callout: "lê → calcula → guarda",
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
        description: `Verificamos: \`${p3} >= 30\`? **${p3 >= 30 ? "Verdadeiro" : "Falso"}**. ${p3 >= 30 ? "O jogador tem pontos suficientes para avançar de nível." : "O jogador ainda não atingiu 30 pontos."}`,
        vars: { pontos: p3, nome: "Jogador", nivel: "Iniciante" },
        highlight: p3 >= 30 ? "condition-true" : "condition-false",
      },
      ...(p3 >= 30
        ? [{
            line: 7,
            description: `\`nivel\` é **reatribuído** de \`"Iniciante"\` para \`"Avançado"\`. A variável de texto foi atualizada — é exatamente o mesmo mecanismo que atualizar um número.`,
            vars: { pontos: p3, nome: "Jogador", nivel: "Avançado" } as Record<string, VarValue>,
            highlight: "normal" as const,
          }]
        : []),
      {
        line: 8,
        description: `Imprimimos os três valores finais: nome, pontos acumulados e nível atingido.`,
        vars: { pontos: p3, nome: "Jogador", nivel: nivelFinal } as Record<string, VarValue>,
        output: `Jogador  ${p3}  ${nivelFinal}`,
        highlight: "done" as const,
      },
    ];
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// MÓDULO INTERMEDIÁRIO
// ═══════════════════════════════════════════════════════════════════════════════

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
    { key: "fim", label: "Fim do range (até)", type: "number", min: 1, max: 20, step: 1 },
  ],
  defaultInputs: { inicio: 1, fim: 5 },
  generateCode: ({ inicio, fim }) => [
    "soma = 0",
    `for i in range(${inicio}, ${Number(fim) + 1}):`,
    "    soma = soma + i",
    "    print(soma)",
    "print('Fim!')",
  ],
  generateSteps: ({ inicio, fim }): Step[] => {
    const start = Number(inicio), end = Number(fim);
    const steps: Step[] = [];
    steps.push({ line: 0, description: "Criamos a variável `soma` com valor inicial **0**.", vars: { soma: 0 }, highlight: "enter" });
    let soma = 0;
    for (let i = start; i <= end; i++) {
      steps.push({
        line: 1,
        description: i === start
          ? `O loop começa. \`i\` recebe **${i}**. A condição \`i < ${end + 1}\` é verdadeira.`
          : i === end
          ? `\`i\` avança para **${i}**. Última iteração!`
          : `\`i\` avança para **${i}**. Condição ainda verdadeira.`,
        vars: { soma, i },
        highlight: "loop",
      });
      const novaSoma = soma + i;
      steps.push({ line: 2, description: `\`soma = ${soma} + ${i} = ${novaSoma}\`.`, vars: { soma: novaSoma, i }, highlight: "normal" });
      soma = novaSoma;
      steps.push({ line: 3, description: `Imprimimos \`soma\`: **${soma}**.`, vars: { soma, i }, output: String(soma), highlight: "normal" });
    }
    steps.push({ line: 4, description: `O loop terminou. \`i\` seria **${end + 1}**, fora do range. Executamos a linha final.`, vars: { soma, i: end }, output: "Fim!", highlight: "done" });
    return steps;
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
    const av = Number(a), bv = Number(b);
    return [
      { line: 0, description: `Criamos \`a = ${av}\`.`, vars: { a: av }, highlight: "enter" },
      { line: 1, description: `Criamos \`b = ${bv}\`.`, vars: { a: av, b: bv }, highlight: "enter" },
      { line: 2, description: `Salvamos \`a\` em \`temp = ${av}\`. Sem isso, perderíamos o valor!`, vars: { a: av, b: bv, temp: av }, highlight: "normal" },
      { line: 3, description: `\`a = b\`. Agora \`a = ${bv}\`. O antigo valor está seguro em \`temp\`.`, vars: { a: bv, b: bv, temp: av }, highlight: "normal" },
      { line: 4, description: `\`b = temp\`. Agora \`b = ${av}\`. Troca completa!`, vars: { a: bv, b: av, temp: av }, highlight: "normal" },
      { line: 5, description: `Imprimimos: \`a = ${bv}\` e \`b = ${av}\` — trocados com sucesso!`, vars: { a: bv, b: av, temp: av }, output: `${bv}  ${av}`, highlight: "done" },
    ];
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
    const id = Number(idade), la = Number(limAdulto), ladol = Number(limAdolescente);
    const steps: Step[] = [
      { line: 0, description: `Criamos \`idade = ${id}\`.`, vars: { idade: id }, highlight: "enter" },
      { line: 1, description: `\`${id} >= ${la}\`? **${id >= la ? "Verdadeiro!" : "Falso."}** ${id >= la ? "Entramos no `if`." : "Bloco `if` ignorado."}`, vars: { idade: id }, highlight: id >= la ? "condition-true" : "condition-false" },
    ];
    if (id >= la) {
      steps.push({ line: 2, description: `Imprimimos **'Maior de idade'**. Blocos \`elif\` e \`else\` são ignorados.`, vars: { idade: id }, output: "Maior de idade", highlight: "done" });
    } else {
      steps.push({ line: 3, description: `\`${id} >= ${ladol}\`? **${id >= ladol ? "Verdadeiro!" : "Falso."}** ${id >= ladol ? "Entramos no `elif`." : "Bloco `elif` ignorado."}`, vars: { idade: id }, highlight: id >= ladol ? "condition-true" : "condition-false" });
      if (id >= ladol) {
        steps.push({ line: 4, description: `Imprimimos **'Adolescente'**. Bloco \`else\` ignorado.`, vars: { idade: id }, output: "Adolescente", highlight: "done" });
      } else {
        steps.push({ line: 5, description: `Nenhuma condição verdadeira. Caímos no \`else\` — o caso padrão.`, vars: { idade: id }, highlight: "condition-false" });
        steps.push({ line: 6, description: `Imprimimos **'Criança'**.`, vars: { idade: id }, output: "Criança", highlight: "done" });
      }
    }
    return steps;
  },
};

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
  generateCode: () => [
    "def fatorial(n):",
    "    if n == 0 or n == 1:",
    "        return 1",
    "    return n * fatorial(n - 1)",
    "",
    "resultado = fatorial(n)",
    "print(resultado)",
  ],
  generateSteps: ({ n }): Step[] => {
    const nv = Math.min(Math.max(Number(n), 1), 7);
    const steps: Step[] = [];
    steps.push({ line: 5, description: `Chamamos \`fatorial(${nv})\`. O computador entra na função.`, vars: { n: nv }, highlight: "enter" });
    for (let i = nv; i > 1; i--) {
      steps.push({ line: 1, description: `Dentro de \`fatorial(${i})\`: \`${i} == 0 ou 1\`? **Falso.** Continuamos.`, vars: { n: i }, highlight: "condition-false" });
      steps.push({ line: 3, description: `Calculamos \`${i} × fatorial(${i - 1})\`. Chamamos \`fatorial(${i - 1})\` recursivamente.`, vars: { n: i }, highlight: "loop" });
    }
    steps.push({ line: 1, description: `Dentro de \`fatorial(1)\`: \`1 == 1\`? **Verdadeiro!** Caso base encontrado.`, vars: { n: 1 }, highlight: "condition-true" });
    steps.push({ line: 2, description: `Retornamos **1**. A recursão começa a desempilhar.`, vars: { n: 1 }, highlight: "enter" });
    let acc = 1;
    for (let i = 2; i <= nv; i++) {
      acc *= i;
      steps.push({ line: 3, description: `\`fatorial(${i})\` retorna \`${i} × ${acc / i} = ${acc}\`.`, vars: { n: i, resultado: acc }, highlight: "normal" });
    }
    steps.push({ line: 6, description: `\`resultado = ${acc}\`. Imprimimos o fatorial de ${nv}.`, vars: { n: nv, resultado: acc }, output: String(acc), highlight: "done" });
    return steps;
  },
};

export const concepts: ConceptDef[] = [
  variavelConcept,
  tiposConcept,
  palavrasReservadasConcept,
  operadoresConcept,
  atribuicaoConcept,
  loopConcept,
  swapConcept,
  conditionalConcept,
  fatorialConcept,
];
