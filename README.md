# Calculadora

Calculadora moderna e responsiva construída com **React 18**, **TypeScript** e **Vite**. Evolução do projeto original em React 16 + Create React App, agora com histórico persistente, memória, atalhos de teclado, tema claro/escuro e interface em português (pt-BR).

![Interface da Calculadora](docs/screenshot.png)

## Funcionalidades

- **Operações básicas:** soma (+), subtração (−), multiplicação (×) e divisão (÷), com operações encadeadas.
- **Decimais em pt-BR:** exibição com vírgula e separador de milhar com ponto; o teclado aceita tanto `,` quanto `.`.
- **Porcentagem (%):** percentual simples ou relativo ao primeiro operando em somas e subtrações (ex.: `200 + 10%` = `220`).
- **Inversão de sinal (±)**, **backspace (⌫)**, **limpar entrada (CE)** e **limpar tudo (AC)**.
- **Divisão por zero** tratada com a mensagem "Não é possível dividir por zero".
- **Memória:** MC, MR, M+ e M−, com indicador visual quando a memória é diferente de zero.
- **Histórico de cálculos:** painel lateral com expressão e resultado formatado, salvo no `localStorage`; clique em um item para reutilizar o resultado e limpe o histórico com um botão.
- **Atalhos de teclado:** `0–9`, `+`, `-`, `*`, `/`, `Enter`/`=`, `Backspace`, `Esc`, `Delete`, `%`, `.` e `,`.
- **Tema claro/escuro** com preferência salva no `localStorage`.
- **Acessibilidade:** rótulos ARIA em todos os botões, visor com `aria-live`, estados de foco visíveis e layout responsivo para desktop e celular.

## Tecnologias

- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/) (modo estrito)
- [Vite](https://vitejs.dev/)
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) + jsdom
- [ESLint](https://eslint.org/)
- GitHub Actions (CI)

## Estrutura de pastas

```text
appCalculator/
├── .github/workflows/ci.yml   # Pipeline de CI (lint, testes e build)
├── docs/
│   └── screenshot.png         # Captura de tela da aplicação
├── public/
│   └── favicon.svg
├── src/
│   ├── components/            # Display, Keypad, CalculatorButton, HistoryPanel, ThemeToggle, Calculator
│   ├── hooks/                 # useCalculator, useKeyboard, useTheme, useLocalStorage
│   ├── styles/                # Estilos globais e temas
│   ├── test/                  # Configuração do ambiente de testes
│   ├── types/                 # Tipos TypeScript da calculadora
│   ├── utils/                 # Motor (reducer), formatação pt-BR, histórico, atalhos e storage
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Como executar

Pré-requisito: Node.js 20 ou superior.

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento
npm run dev

# Lint
npm run lint

# Testes
npm test

# Build de produção
npm run build

# Pré-visualizar o build
npm run preview
```

## Autor

Desenvolvido por [Gustavo Godoy](https://github.com/Godoy94).
