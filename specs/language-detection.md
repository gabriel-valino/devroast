# Spec: Detecção Automática de Linguagem no Editor de Código

## Estado Atual

O `CodeEditor` (`src/components/ui/code-editor.tsx`) usa **CodeMirror 6** via `@uiw/react-codemirror`. Hoje, a extensão de linguagem está hardcoded como `javascript()`:

```tsx
extensions={[javascript()]}
```

Só o pacote `@codemirror/lang-javascript` está instalado. O `CodeBlock` (server component com Shiki) recebe `lang` como prop explícita — portanto a linguagem detectada precisa ser propagada para ambos os contextos.

---

## Requisitos

1. Ao colar ou digitar código, a linguagem deve ser **detectada automaticamente** e o syntax highlighting atualizado.
2. O usuário pode **selecionar manualmente** a linguagem via um seletor no toolbar do editor, na home page.
3. A seleção manual tem **prioridade** sobre a detecção automática — uma vez que o usuário escolhe, não redetecta automaticamente até o usuário resetar ou escolher "auto".
4. A linguagem detectada/selecionada deve ser **exposta para o componente pai** (a `HomePage`) para uso futuro (ex.: envio para a API de roast).

---

## Abordagem de Detecção Automática

### Opções avaliadas

| Abordagem | Bundle | Precisão | Notas |
|---|---|---|---|
| `@vscode/vscode-languagedetection` | ~500 KB (inclui modelo TFLite) | Alta (ML) | Mesma engine do VS Code; IDs compatíveis com CodeMirror language-data |
| `highlight.js` autodetect | ~30 KB (core) | Média (heurística) | API simples: `hljs.highlightAuto(code)` |
| Heurísticas próprias (regex) | 0 KB extra | Baixa–Média | Suficiente para linguagens comuns; sem dependência nova |
| `linguist-js` | ~2 MB | Alta | Port do GitHub Linguist; pesado demais para client-side |

### Recomendação

**Heurísticas próprias** como primeira camada, rodando no cliente sem dependência extra.

Razão: O caso de uso principal é código colado em um formulário web. A detecção não precisa ser perfeita — erros são corrigíveis pelo seletor manual. Um conjunto de ~15 padrões regex cobre ~90% dos casos reais (JS/TS, Python, Go, Rust, Java, C/C++, SQL, HTML, CSS, PHP, Ruby, JSON, YAML, Shell).

Se a precisão se mostrar insatisfatória durante os testes, escalar para `highlight.js` autodetect (sem o pack de linguagens completo, apenas as mais comuns) sem mudar a arquitetura.

### Lógica de detecção (heurísticas)

Arquivo: `src/lib/detect-language.ts`

Estratégia: avaliar o código contra uma lista de padrões ordenados por especificidade, retornar o primeiro match. Se nenhum match, retornar `"javascript"` como fallback.

```
Ordem de avaliação (mais específico primeiro):
1. TypeScript  — `: string`, `: number`, `interface `, `as const`, `<T>`, `=> void`
2. Python      — `def `, `import `, `print(`, `elif `, `__name__`, indentação com `:` no fim
3. Rust        — `fn `, `let mut`, `impl `, `pub fn`, `use std::`, `::<`
4. Go          — `func `, `package `, `import "`, `:=`, `fmt.`
5. Java        — `public class`, `void `, `System.out`, `@Override`
6. C/C++       — `#include`, `int main(`, `std::`, `->`, `::`
7. SQL         — `SELECT `, `FROM `, `WHERE `, `INSERT INTO`, `CREATE TABLE`
8. HTML        — `<!DOCTYPE`, `<html`, `<div`, `<body`
9. CSS/SCSS    — `{`, `margin:`, `padding:`, `@media`, `.class {`
10. PHP        — `<?php`, `echo `, `$variable`
11. Ruby       — `def `, `end`, `puts `, `.each`, `require `
12. Shell/Bash — `#!/bin/bash`, `#!/bin/sh`, `echo `, `$ `, `export `
13. JSON       — começa com `{` ou `[` e é válido JSON
14. YAML       — `key:` no início de linhas, `---`
15. JavaScript — fallback final
```

A função roda de forma **síncrona** e **debounced** (300 ms após parar de digitar) para não bloquear a UI.

---

## Pacotes Necessários

### Novas dependências

```bash
# Lazy registry de linguagens do CodeMirror (inclui loaders para todas as linguagens)
pnpm add @codemirror/language-data

# Linguagens individuais mais comuns (algumas já têm peer dependency com language-data)
pnpm add @codemirror/lang-python
pnpm add @codemirror/lang-rust
pnpm add @codemirror/lang-go
pnpm add @codemirror/lang-java
pnpm add @codemirror/lang-cpp
pnpm add @codemirror/lang-sql
pnpm add @codemirror/lang-html
pnpm add @codemirror/lang-css
pnpm add @codemirror/lang-php
```

> `@codemirror/lang-javascript` já está instalado (cobre JS e TS via opção `typescript: true`).

### `@codemirror/language-data`

Fornece `LanguageDescription` — um registry lazy onde cada linguagem só carrega seu parser quando necessário. Permite trocar a extensão de linguagem dinamicamente no CodeMirror sem re-montar o editor.

---

## Arquitetura de Componentes

### `src/lib/detect-language.ts` (novo)

```ts
export type SupportedLanguage = 
  | "javascript" | "typescript" | "python" | "rust" | "go"
  | "java" | "cpp" | "sql" | "html" | "css" | "php"
  | "ruby" | "shell" | "json" | "yaml";

export function detectLanguage(code: string): SupportedLanguage
```

Pura, sem side-effects, sem deps externas.

### `src/lib/codemirror-languages.ts` (novo)

Mapa de `SupportedLanguage` → `LanguageSupport` do CodeMirror. Usa dynamic `import()` para lazy loading por linguagem.

```ts
export async function getLanguageExtension(lang: SupportedLanguage): Promise<LanguageSupport>
```

### `src/components/ui/language-selector.tsx` (novo)

Dropdown com a lista de linguagens suportadas. Exibe a linguagem atual (detectada ou manual). Quando em modo "auto", mostra um indicador visual (ex.: badge `auto` ao lado do nome).

Props:
```ts
interface LanguageSelectorProps {
  value: SupportedLanguage;
  isAuto: boolean;           // true = detectado automaticamente
  onChange: (lang: SupportedLanguage) => void;
  onReset?: () => void;      // voltar para detecção automática
}
```

Usa `@base-ui-components/react` (já instalado) para o primitivo de Select/Popover, seguindo o padrão de composição do projeto.

### `src/components/ui/code-editor.tsx` (modificado)

Aceita `language` como prop externa e carrega dinamicamente a extensão correspondente. Usa `useEffect` + `useState` para trocar a extensão via `EditorView.dispatch` sem re-montar o editor.

```ts
interface CodeEditorProps {
  value: string;
  language: SupportedLanguage;  // novo: controlado pelo pai
  onChange?: (value: string) => void;
}
```

### `src/app/page.tsx` (modificado)

Passa a gerenciar o estado de linguagem:

```ts
const [code, setCode] = useState(sampleCode);
const [language, setLanguage] = useState<SupportedLanguage>("javascript");
const [isAutoDetect, setIsAutoDetect] = useState(true);

// Quando o código muda e isAutoDetect=true, roda detectLanguage (debounced)
// Quando o usuário seleciona manualmente, isAutoDetect=false
```

O toolbar do editor (a div com os três dots) ganha o `LanguageSelector` à direita.

---

## Mapeamento de Linguagens

A mesma `SupportedLanguage` serve como fonte da verdade para ambos os contextos:

| `SupportedLanguage` | CodeMirror extension | Shiki `BundledLanguage` |
|---|---|---|
| `javascript` | `javascript()` | `"javascript"` |
| `typescript` | `javascript({ typescript: true })` | `"typescript"` |
| `python` | `python()` | `"python"` |
| `rust` | `rust()` | `"rust"` |
| `go` | `go()` | `"go"` |
| `java` | `java()` | `"java"` |
| `cpp` | `cpp()` | `"cpp"` |
| `sql` | `sql()` | `"sql"` |
| `html` | `html()` | `"html"` |
| `css` | `css()` | `"css"` |
| `php` | `php()` | `"php"` |
| `ruby` | `StreamLanguage.define(ruby)` | `"ruby"` |
| `shell` | `StreamLanguage.define(shell)` | `"shellscript"` |
| `json` | `json()` | `"json"` |
| `yaml` | `StreamLanguage.define(yaml)` | `"yaml"` |

---

## UI do Seletor Manual

**Localização**: no toolbar do editor na `HomePage` (a div com os três dots coloridos), lado direito — mesmo padrão do `CodeBlockHeader` que já exibe o nome da linguagem à direita.

**Visual**:
- Exibe o nome da linguagem atual em `text-text-tertiary text-[12px]`
- Quando em modo auto: badge `auto` em `text-emerald-500` antes do nome (ex.: `auto · typescript`)
- Hover: sublinhado ou leve brightness increase para indicar que é clicável
- Ao clicar: dropdown/popover com a lista de linguagens, filtráveis por texto
- Ao selecionar manualmente: remove o badge `auto`, linguagem fica fixa
- Opção no topo do dropdown: `"auto-detect"` para voltar ao modo automático

**Acessibilidade**: deve ser um `<button>` real (não `<div>` clicável), com `aria-label="Select language"` e suporte a teclado.

---

## Fluxo de Dados

```
HomePage
  ├── state: { code, language, isAutoDetect }
  │
  ├── Editor toolbar
  │     └── LanguageSelector
  │           ├── value={language}
  │           ├── isAuto={isAutoDetect}
  │           ├── onChange → setLanguage + setIsAutoDetect(false)
  │           └── onReset  → setIsAutoDetect(true)
  │
  └── CodeEditor
        ├── value={code}
        ├── language={language}
        └── onChange → setCode + (isAutoDetect ? detectLanguage → setLanguage : noop)
```

A detecção automática ocorre **no `onChange` do CodeEditor**, debounced 300 ms, somente quando `isAutoDetect === true`.

---

## Plano de Implementação

### Fase 1 — Infra de linguagens
1. Instalar pacotes `@codemirror/language-data` e linguagens individuais
2. Criar `src/lib/detect-language.ts` com as heurísticas e testes unitários básicos
3. Criar `src/lib/codemirror-languages.ts` com o mapa de extensões

### Fase 2 — Editor dinâmico
4. Modificar `CodeEditor` para aceitar `language` prop e trocar a extensão dinamicamente (sem re-montar)
5. Validar que o tema Vesper continua aplicado após a troca de extensão

### Fase 3 — Seletor de linguagem
6. Criar `LanguageSelector` com o primitivo de Select do `@base-ui-components/react`
7. Integrar no toolbar do editor na `HomePage`

### Fase 4 — Detecção na página
8. Mover o estado de linguagem para `HomePage`
9. Conectar `onChange` do editor com `detectLanguage` (debounced)
10. Testar com amostras reais das linguagens suportadas

---

## Questões em Aberto

- **Quantas linguagens no seletor?** O spec cobre 15. Podemos expandir depois — a arquitetura suporta via `@codemirror/language-data`.
- **Detecção no paste vs. onChange?** Detectar no evento de paste (`onPaste`) pode dar resposta mais rápida e evitar debounce. Pode ser uma otimização futura.
- **Persistir a linguagem?** Fora do escopo desta feature — a linguagem vai junto com o code quando o form for submetido.
