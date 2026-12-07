# Simulador de Código 💻

Laboratório visual de programação: um app web que ensina os fundamentos de **Python** mostrando, passo a passo, o que acontece dentro do computador quando cada linha de código é executada.

Em vez de só ler o código, o aluno acompanha a execução linha por linha, vê as variáveis surgindo na memória RAM, observa a pilha de chamadas e confere a saída no terminal — como se estivesse com um raio-x do programa.

## ✨ O que o app faz

- **Execução passo a passo** — avança linha por linha, com a linha ativa destacada e uma explicação em linguagem simples do que está acontecendo.
- **Visualização da memória RAM** — cada variável aparece como uma "caixinha" com nome, valor e tipo (`int`, `str`, `float`, `bool`, `list`), com destaque para o que mudou em cada passo.
- **Terminal integrado** — mostra a saída dos `print()` conforme a execução avança.
- **Pilha de chamadas** — exibe as chamadas de função, essencial para entender recursão.
- **Modo "Prever" 🤔** — antes dos passos importantes, o app pergunta o que vai acontecer e só deixa continuar depois da resposta, com dica após o primeiro erro.
- **Modo "E se...?"** — permite alterar os valores de entrada (ex.: trocar os números de uma soma) e ver o algoritmo se comportar de outro jeito.
- **Quiz de fixação 🎯** — pergunta de múltipla escolha ao final de cada conceito.
- **Modo automático** — executa os passos sozinho, com velocidade lenta, normal ou rápida.
- **Progresso salvo** — conceitos concluídos ficam marcados (localStorage), mesmo fechando o navegador.
- **Navegação por teclado** — setas `←` `→` avançam e voltam os passos.

## 📚 Conteúdo

13 conceitos em 2 módulos, todos em português:

### Módulo 1 — Primeiros Passos

| Conceito | O que ensina |
| --- | --- |
| 📦 O que é uma Variável? | Variáveis como caixinhas que guardam valores |
| 🏷️ Tipos de Dados | `int`, `str`, `float` e `bool` |
| 🔒 Palavras Reservadas | Keywords do Python que não podem ser nomes de variáveis |
| 🧮 Operadores e Expressões | Aritméticos, comparação e a diferença entre `=` e `==` |
| ✏️ Mudando Valores de Variáveis | Reatribuição e acumulação de valores |

### Módulo 2 — Algoritmos

| Conceito | O que ensina |
| --- | --- |
| 🔄 Como funciona um Loop | `for` e `range` somando valores |
| ⏳ Loop while | Repetição por condição e o risco do loop infinito |
| 🔀 Trocar Valor de Variáveis | A troca com variável temporária (`temp`) |
| ⚖️ Estrutura Condicional | `if` / `elif` / `else` |
| 🗂️ Listas | Índices, `append`, atribuição e `len` |
| 🔍 Percorrendo uma Lista | `for` + `if` para achar o maior valor |
| Funções com Parâmetros | Definição e chamada de funções |
| Recursão: Fatorial | Função que chama a si mesma, com pilha de chamadas |

## 🛠️ Tecnologias

- **React 19** + **TypeScript 5.7**
- **Vite 8** — build e servidor de desenvolvimento
- **Tailwind CSS v4** — estilização
- **pnpm** — gerenciador de pacotes (Node 22, via `.mise.toml`)

> O projeto nasceu no **Figma Make** (veja `AGENTS.md` e a pasta `.figma/`), mas roda como um projeto Vite comum.

## 🚀 Como rodar

```bash
# Instalar as dependências
pnpm install

# Rodar em modo de desenvolvimento (porta 8443)
pnpm dev

# Gerar a versão de produção
pnpm build

# Visualizar a versão de produção
pnpm preview

# Formatar o código
pnpm format
```

Depois de rodar `pnpm dev`, abra `http://localhost:8443` no navegador.

## 🗂️ Estrutura do projeto

```
extensao-4/
├── index.html          # Shell HTML com o elemento #root
├── package.json        # Dependências e scripts
├── vite.config.ts      # Configuração do Vite (React, Tailwind, alias @)
├── .mise.toml          # Versões do Node.js e do pnpm
├── src/
│   ├── main.tsx        # Entrada do React: monta <App /> em #root
│   ├── App.tsx         # Toda a interface: código, memória, terminal, controles
│   ├── concepts.ts     # O conteúdo: módulos, conceitos, passos e quizzes
│   ├── index.css       # CSS global e import do Tailwind
│   └── vite-env.d.ts   # Tipos do Vite
└── .figma/             # Configuração do Figma Make
```

## 🧠 Como funciona por dentro

O conteúdo é **orientado a dados**: cada conceito é um objeto `ConceptDef` em `src/concepts.ts`, com:

- `generateCode(inputs)` — gera o código Python exibido, a partir dos valores de entrada;
- `generateSteps(inputs)` — gera a lista de passos da simulação, cada um com linha em destaque, explicação, estado da memória após o passo, saída do terminal e, opcionalmente, pergunta de previsão;
- `quiz` — pergunta de fixação do final.

O `App.tsx` deriva tudo o que aparece na tela a partir de `(conceito, entradas, passo atual)`: painel de código com coloração de sintaxe própria (sem bibliotecas externas), caixas de memória, pilha de chamadas e terminal. O progresso e a preferência do modo "Prever" ficam salvos no `localStorage`.

Detalhe importante: **o Python não é executado de verdade** — os passos são pré-calculados pelas funções em TypeScript. Isso torna a simulação determinística e permite explicar cada passo com texto didático, mas também significa que o código exibido é um roteiro, não um interpretador.

## 🤝 Contribuindo

Para adicionar um novo conceito, crie um `ConceptDef` em `src/concepts.ts` (com `generateCode`, `generateSteps` e `quiz`) e inclua-o no array `concepts` no final do arquivo. O restante da interface se adapta automaticamente.
