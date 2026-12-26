# 🎨 Guia de Criação de Temas (Theme Development Guide)
## Lousix · Multi-Theme Presentation Engine

Este guia orienta o desenvolvimento e integração de **novos temas visuais** na biblioteca `Lousix` (antes `html-slide-library`), sem a necessidade de alterar ou refatorar o template HTML dos slides existentes.

---

## 🏛️ 1. Visão Geral da Arquitetura

A partir da versão **3.0.0**, a biblioteca adota uma **separação estrita entre Layout Invariante e Camada Visual**:

```text
Lousix/
├── index.html                    # Template do Deck (100% Invariante)
├── script.js                     # Motor com Theme Manager, Shortcuts e Prezi 3D
├── styles.css                    # Bundle GERADO (core + temas) por scripts/build-css.sh
├── css/
│   ├── core.css                  # Layout, Viewport 3D, Modais, Cards e Impressão
│   └── themes/                   # Temas Intercambiáveis (Dark & Light)
│       ├── theme-senac.css       # Padrão SENAC Azul & Laranja (base; Light como padrão)
│       ├── theme-cyber.css       # Cyber Navy (antigo padrão senac)
│       ├── theme-nord.css        # Arctic Polar Night & Snow Storm
│       ├── theme-dracula.css     # Dracula Vampire & Day
│       ├── theme-academic.css    # Oxford Navy & Ivory Paper
│       ├── theme-synthwave.css   # 80s Cyberpunk Neon
│       ├── theme-cissaers.css    # CISSAERS Laranja & Azul (Light como padrão)
│       ├── theme-esudus.css      # ESUDUS Verde & Laranja (Light como padrão)
│       ├── theme-cesarius.css    # CESARIUS Laranja & Creme (Light como padrão)
│       └── theme-[seu-tema].css  # SEU NOVO TEMA AQUI 🚀
└── docs/
    └── THEME_GUIDE.md            # Este manual de referência
```

### 💡 Por que o Template HTML não muda?
Todos os elementos do slide (`.top-bar`, `.bottom-bar`, `.slide`, `.card`, `.code-container`, `.matrix-table`, `.uml-box`, `.notes-panel`) utilizam exclusivamente **Variáveis CSS Semânticas (CSS Custom Properties)** definidas pelo tema ativo.

---

## 📐 2. Contrato de Variáveis CSS (The Theme Contract)

Cada novo tema **deve obrigatoriamente** implementar as variáveis CSS abaixo para as duas variações: **Modo Escuro (Dark Mode)** e **Modo Claro (Light Mode)**.

### 🎨 Tabela Completa de Variáveis Semânticas

| Categoria | Variável CSS | Descrição / Uso |
| :--- | :--- | :--- |
| **Superfícies** | `--bg-dark` | Fundo principal da página (tela/viewport) |
| | `--bg-surface` | Fundo de modais, drawers e blocos focados |
| | `--bg-card` | Fundo padrão translúcido dos cartões `.card` |
| | `--bg-card-border` | Borda padrão dos cartões e caixas |
| | `--bg-card-highlight`| Fundo do cartão em destaque `.card.highlight` |
| | `--bg-card-hover` | Fundo do cartão no estado `:hover` |
| | `--bg-topbar` | Fundo da barra superior de navegação |
| | `--bg-bottombar` | Fundo da barra inferior de controles |
| | `--bg-code` | Fundo dos blocos de código `<pre><code>` |
| | `--bg-code-header` | Fundo da aba superior de arquivos de código |
| | `--bg-table-header` | Fundo do cabeçalho de tabelas `<th>` |
| | `--border-subtle` | Linhas divisórias sutis e separadores |
| **Mesh Gradients** | `--bg-mesh-1` | Gradiente radial superior esquerdo do fundo |
| | `--bg-mesh-2` | Gradiente radial inferior direito do fundo |
| | `--bg-mesh-3` | Gradiente radial central do fundo |
| | `--bg-mesh-image` | (Opcional) Substitui os três gradientes por uma imagem própria, ex.: `url("data:image/svg+xml,...")` |
| | `--bg-mesh-filter` / `--bg-mesh-opacity` / `--bg-mesh-transform` | (Opcionais) Filtro, opacidade e transformação do fundo; padrão `none`, `1` e `none` |
| **Paleta & Destaques**| `--primary-teal` | Cor primária principal da identidade |
| | `--primary-teal-glow`| Sombra de brilho suave para foco Spotlight |
| | `--secondary-amber` | Cor secundária (atenção, avisos, passos) |
| | `--secondary-emerald`| Cor terciária (sucesso, práticas, atributos) |
| | `--accent-purple` | Cor de acento (variáveis, métodos, badges) |
| | `--danger-red` | Cor de alerta (erros, alertas, laser) |
| **Tipografia** | `--text-main` | Texto principal com contraste máximo |
| | `--text-muted` | Texto secundário (subtítulos, parágrafos) |
| | `--text-dim` | Texto terciário (comentários, rodapés) |
| | `--font-heading` | Família tipográfica dos títulos (`<h1>..<h3>`) |
| | `--font-body` | Família tipográfica do corpo de texto |
| | `--font-mono` | Família tipográfica monoespaçada (código) |
| **Acessórios & UI** | `--laser-color` | Cor do ponto do Apontador Laser (<kbd>L</kbd>) |
| | `--laser-glow` | Brilho difuso do Apontador Laser |
| | `--drawing-color` | Cor do traço da Caneta de Desenho (<kbd>D</kbd>) |
| | `--card-border-radius`| Raio de curvatura dos cartões (ex: `16px`) |
| | `--slide-shadow` | Sombra projetada do slide ativo |
| | `--progress-gradient`| Gradiente linear da barra de progresso no topo |
| **Badges** (opcionais) | `--badge-lec-text` / `-bg` / `-border` | Texto, fundo e borda de `.badge-lec` / `.sprint-1`; padrão: `--primary-teal` sobre azul translúcido |
| | `--badge-demo-text` / `-bg` / `-border` | Idem para `.badge-demo` / `.sprint-2`; padrão: `--secondary-amber` sobre âmbar translúcido |
| | `--badge-practice-text` / `-bg` / `-border` | Idem para `.badge-practice` / `.sprint-3`; padrão: `--secondary-emerald` sobre verde translúcido |

> 💡 **Contraste das badges no modo claro:** as cores vivas da paleta costumam ficar abaixo de 4,5:1 como texto pequeno sobre fundo claro. Defina `--badge-*-text` com um tom mais escuro no bloco `[data-theme-mode="light"]` do seu tema.

---

## 🚀 3. Passo a Passo: Criando e Integrando seu Tema

Vamos criar um tema de exemplo chamado **`emerald`** (inspirado em tons esmeralda e menta).

---

### Passo 1: Criar o arquivo CSS do Tema
Crie o arquivo `css/themes/theme-emerald.css`:

```css
/* ==========================================================================
   THEME: EMERALD (Deep Forest & Mint Clean)
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. MODO ESCURO (Dark Mode)
   -------------------------------------------------------------------------- */
[data-theme="emerald"],
[data-theme="emerald"][data-theme-mode="dark"] {
  --bg-dark: #061A14;
  --bg-surface: #0B2920;
  --bg-card: rgba(11, 41, 32, 0.80);
  --bg-card-border: rgba(52, 211, 153, 0.20);
  --bg-card-highlight: #0F382C;
  --bg-card-hover: #0F382C;
  --bg-topbar: rgba(6, 26, 20, 0.95);
  --bg-bottombar: rgba(6, 26, 20, 0.95);
  --bg-code: #04120E;
  --bg-code-header: #0B2920;
  --bg-table-header: rgba(16, 185, 129, 0.20);
  --border-subtle: rgba(52, 211, 153, 0.12);

  --bg-mesh-1: rgba(16, 185, 129, 0.15);
  --bg-mesh-2: rgba(5, 150, 105, 0.10);
  --bg-mesh-3: rgba(52, 211, 153, 0.08);

  --primary-teal: #10B981;
  --primary-teal-glow: rgba(16, 185, 129, 0.50);
  --secondary-amber: #FBBF24;
  --secondary-emerald: #34D399;
  --accent-purple: #A7F3D0;
  --danger-red: #F87171;

  --text-main: #ECFDF5;
  --text-muted: #A7F3D0;
  --text-dim: #6EE7B7;

  --laser-color: #F87171;
  --laser-glow: rgba(248, 113, 113, 0.85);
  --drawing-color: #34D399;
  --card-border-radius: 18px;
  --slide-shadow: 0 30px 60px -12px rgba(2, 20, 14, 0.8);
  --progress-gradient: linear-gradient(90deg, #059669, #10B981, #FBBF24);
}

/* --------------------------------------------------------------------------
   2. MODO CLARO (Light Mode)
   -------------------------------------------------------------------------- */
[data-theme="emerald"][data-theme-mode="light"],
[data-theme="emerald"] html.light-theme,
[data-theme="emerald"] body.light-theme {
  --bg-dark: #F0FDF4;
  --bg-surface: #FFFFFF;
  --bg-card: rgba(255, 255, 255, 0.95);
  --bg-card-border: rgba(5, 150, 105, 0.15);
  --bg-card-highlight: #FFFFFF;
  --bg-card-hover: #FFFFFF;
  --bg-topbar: rgba(240, 253, 244, 0.96);
  --bg-bottombar: rgba(240, 253, 244, 0.96);
  --bg-code: #F4FBF7;
  --bg-code-header: #E1F8EC;
  --bg-table-header: rgba(5, 150, 105, 0.12);
  --border-subtle: rgba(5, 150, 105, 0.10);

  --bg-mesh-1: rgba(5, 150, 105, 0.08);
  --bg-mesh-2: rgba(16, 185, 129, 0.06);
  --bg-mesh-3: rgba(52, 211, 153, 0.05);

  --primary-teal: #059669;
  --primary-teal-glow: rgba(5, 150, 105, 0.30);
  --secondary-amber: #D97706;
  --secondary-emerald: #047857;
  --accent-purple: #0D9488;
  --danger-red: #DC2626;

  --text-main: #064E3B;
  --text-muted: #065F46;
  --text-dim: #047857;

  --laser-color: #DC2626;
  --laser-glow: rgba(220, 38, 38, 0.7);
  --drawing-color: #059669;
  --slide-shadow: 0 20px 40px -10px rgba(5, 150, 105, 0.12);
  --progress-gradient: linear-gradient(90deg, #047857, #059669, #D97706);
}

/* --------------------------------------------------------------------------
   3. SYNTAX HIGHLIGHTING (Prism.js Tokens)
   -------------------------------------------------------------------------- */
[data-theme="emerald"] .token.comment { color: #6EE7B7 !important; font-style: italic; }
[data-theme="emerald"] .token.punctuation { color: #ECFDF5 !important; }
[data-theme="emerald"] .token.property, [data-theme="emerald"] .token.number { color: #F87171 !important; }
[data-theme="emerald"] .token.string { color: #34D399 !important; }
[data-theme="emerald"] .token.keyword { color: #FBBF24 !important; font-weight: 700; }
[data-theme="emerald"] .token.function { color: #10B981 !important; font-weight: 600; }

[data-theme="emerald"][data-theme-mode="light"] .token.comment { color: #047857 !important; }
[data-theme="emerald"][data-theme-mode="light"] .token.punctuation { color: #064E3B !important; }
[data-theme="emerald"][data-theme-mode="light"] .token.number { color: #DC2626 !important; }
[data-theme="emerald"][data-theme-mode="light"] .token.string { color: #047857 !important; }
[data-theme="emerald"][data-theme-mode="light"] .token.keyword { color: #D97706 !important; font-weight: 700; }
[data-theme="emerald"][data-theme-mode="light"] .token.function { color: #059669 !important; font-weight: 600; }
```

---

### Passo 2: Gerar o `styles.css`
O `styles.css` é um *bundle gerado* (`css/core.css` + `css/themes/*.css`). **Não o edite à mão.** Basta salvar o tema em `css/themes/` e rodar:

```bash
scripts/build-css.sh           # reescreve styles.css
scripts/build-css.sh --check   # falha se styles.css estiver desatualizado
```

Os temas entram no bundle em ordem alfabética; o *core* sempre vem primeiro.

---

### Passo 3: Registrar o Tema no Motor JavaScript (`script.js`)
No arquivo `script.js`, adicione o identificador ao array `THEMES` e defina seu nome amigável no objeto `THEME_LABELS`:

```javascript
const THEMES = ['senac', 'cyber', 'nord', 'dracula', 'academic', 'synthwave', 'cissaers', 'esudus', 'cesarius', 'emerald'];

const THEME_LABELS = {
  senac: 'SENAC',
  cyber: 'Cyber Navy',
  nord: 'Nord Arctic Frost',
  dracula: 'Dracula Vampire',
  academic: 'Academic Oxford',
  synthwave: 'Synthwave 80s Neon',
  cissaers: 'CISSAERS',
  esudus: 'ESUDUS',
  cesarius: 'CESARIUS',
  emerald: 'Emerald Forest & Mint'
};
```

Se o tema representa uma instituição, adicione também o nome da barra superior em `THEME_LOGOS`. Enquanto o tema estiver ativo, ele **substitui** o texto de `.logo` do deck; temas sem entrada mantêm o texto do deck.

```javascript
const THEME_LOGOS = {
  // ...entradas existentes...
  emerald: '<span class="logo-accent">Emerald</span> Lab'
};
```

---

## ⌨️ 4. Testando e Utilizando o Novo Tema

1. **Abrir a Apresentação:** Abra o `index.html` em qualquer navegador web.
2. **Ciclar Temas:** Pressione <kbd>Shift + T</kbd> repetidamente até selecionar o seu novo tema (**Emerald**).
3. **Alternar Claro/Escuro:** Pressione <kbd>T</kbd> para alternar entre o Modo Escuro e o Modo Claro do seu tema.
4. **Definir Tema Padrão em um Deck Específico:**
   Se você deseja que um slide deck abra diretamente no seu tema, basta definir os atributos na tag `<html>`:
   ```html
   <html lang="pt-BR" data-theme="emerald" data-theme-mode="dark">
   ```

---

## 📋 5. Checklist de Qualidade para Novos Temas

- [ ] **Contraste de Texto:** O contraste entre `--text-main` e `--bg-card` atende às diretrizes de legibilidade WCAG AA em ambos os modos.
- [ ] **Visibilidade de Código:** O código Prism (`<pre><code>`) possui tokens coloridos visíveis tanto em fundo escuro quanto em fundo claro.
- [ ] **Foco Prezi 3D (Spotlight):** Ao avançar nos sub-passos, o cartão focado recebe borda e brilho contrastante (`--primary-teal-glow`).
- [ ] **Modo Impressão:** Ao pressionar <kbd>P</kbd> ou exportar para PDF, os slides são renderizados em fundo branco puro com 1 slide por página sem cortes.
- [ ] **Persistência:** A preferência de tema é gravada no `localStorage` e recuperada ao recarregar a página.

---

Um tema só é **Lousix full-featured** depois de testado e ajustado em **todos os slide templates** conhecidos ([`templates.html`](../templates.html)), nos modos claro e escuro. Critérios em [`SLIDE_TEMPLATES.md`](SLIDE_TEMPLATES.md#testing-a-theme).

---

## 🏛️ 6. Padrão Institucional para Slide de Capa (Title Slide)

A partir da versão **3.1.0**, a biblioteca padroniza nativamente o **Title Slide (Slide de Capa / Hero)**. O layout do cartão de corpo do slide (*slide body card*) é organizado com centralização elegante do título e metadados, preservando o kicker no topo:

```html
<!-- SLIDE 1: Capa Padrão Institucional -->
<section class="slide title-slide active" id="slide-1">
  <div style="max-width: 950px; margin: 0 auto; width: 100%;">
    <div class="title-kicker">
      Identificação Institucional / Categoria / Carga Horária
    </div>
    <h1>
      Título Principal da Apresentação
    </h1>
    <p class="subtitle">
      Subtítulo Explicativo com o Foco da Sessão ou Encontro
    </p>

    <div class="card highlight title-meta-card">
      <div class="title-meta-content">
        <div class="title-meta-item">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Docente Responsável</div>
          <div style="font-size: 1.15rem; font-weight: 700; color: var(--text-main);">Prof. Fábio Chicout</div>
        </div>
        <div class="title-meta-divider"></div>
        <div class="title-meta-item">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Metodologia / Formato</div>
          <div style="font-size: 0.95rem; font-weight: 600; color: var(--primary-teal);">Talk (1h) &bull; Show (1h) &bull; Practice (2h)</div>
        </div>
      </div>
    </div>
  </div>
</section>
```

### Regras do Title Slide:
1. **`.title-kicker`:** Texto superior em caixa alta, posicionado no topo, estilizado com `--primary-teal`.
2. **`h1` / `h2`:** Título principal rigorosamente centralizado no cartão, com tipografia `Outfit` e tamanho responsivo (`clamp`).
3. **`.subtitle`:** Subtítulo centralizado horizontalmente com a cor semântica `--secondary-amber`.
4. **`.title-meta-card` & `.title-meta-content`:** Cartão em destaque com `display: flex; justify-content: center` e divisor vertical adaptável `--border-subtle`, compatível com todos os 9 temas e modos Dark/Light.

---
**SENAC Presentation Engine (v3.1.0)** · *Arquitetura de Apresentações Científicas e Técnicas.*
