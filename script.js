/**
 * Lousix Presentation Engine
 * Copyright (C) 2026 Fabio Chicout and Pedro H G Liberal
 * SPDX-License-Identifier: GPL-3.0-only (bundled Prism: MIT, see THIRD_PARTY_NOTICES.md)
 * Modular Prezi-Style 3D Zoom Spotlight & Sub-Step Focus Engine
 * Winner Master Template (2026.2)
 */

document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.slide');
  const progressBarFill = document.querySelector('.progress-bar-fill');
  const slideCounter = document.querySelector('.slide-counter');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnPrint = document.getElementById('btn-print');
  const btnHelp = document.getElementById('btn-help') || document.getElementById('btn-shortcuts');

  // A deck without an icon makes browsers ask the server for /favicon.ico and log a 404
  if (!document.querySelector('link[rel~="icon"]')) {
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="%230F172A"/><path d="M11 8v16h12v-4h-8V8z" fill="%23F59E0B"/></svg>';
    document.head.appendChild(icon);
  }

  let currentSlideIndex = 0;
  let currentSubStep = 0; // 0 = Full Overview, 1..N = Focus on Block N
  const totalSlides = slides.length;

  // --------------------------------------------------------------------------
  // Dynamic UI Components (Black Screen Overlay & Shortcuts Modal Injection)
  // --------------------------------------------------------------------------
  let blackScreenOverlay = document.querySelector('.black-screen-overlay');
  if (!blackScreenOverlay) {
    blackScreenOverlay = document.createElement('div');
    blackScreenOverlay.className = 'black-screen-overlay';
    document.body.appendChild(blackScreenOverlay);
  }

  let printControlsOverlay = document.querySelector('.print-controls-overlay');
  if (!printControlsOverlay) {
    printControlsOverlay = document.createElement('div');
    printControlsOverlay.className = 'print-controls-overlay';
    printControlsOverlay.id = 'print-controls-overlay';
    printControlsOverlay.innerHTML = `
      <span><strong>Modo de Impressão</strong> (Atalho: P) — 1 slide por página</span>
      <button class="btn-ctrl" id="btn-do-print">🖨️ Imprimir / Salvar PDF</button>
      <button class="btn-ctrl" id="btn-exit-print">✕ Sair (Esc / P)</button>
    `;
    document.body.appendChild(printControlsOverlay);
  }

  const btnDoPrint = document.getElementById('btn-do-print');
  const btnExitPrint = document.getElementById('btn-exit-print');

  let shortcutsOverlay = document.querySelector('.shortcuts-modal-overlay');
  if (!shortcutsOverlay) {
    shortcutsOverlay = document.createElement('div');
    shortcutsOverlay.className = 'shortcuts-modal-overlay';
    shortcutsOverlay.innerHTML = `
      <div class="shortcuts-modal">
        <div class="shortcuts-modal-header">
          <h3 aria-level="2">⌨️ Atalhos do Teclado — Apresentação</h3>
          <button class="shortcuts-modal-close" id="btn-close-modal" title="Fechar (Esc)">✕</button>
        </div>
        <table class="shortcuts-table">
          <tr>
            <td class="shortcut-desc">Próximo Slide / Passo Zoom</td>
            <td class="shortcut-keys"><kbd>→</kbd><kbd>↓</kbd><kbd>Espaço</kbd><kbd>PgDn</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Slide / Passo Anterior</td>
            <td class="shortcut-keys"><kbd>←</kbd><kbd>↑</kbd><kbd>PgUp</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Ir para um Slide pelo Número</td>
            <td class="shortcut-keys"><kbd>G</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Notas do Apresentador</td>
            <td class="shortcut-keys"><kbd>N</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Apontador Laser Vermelho</td>
            <td class="shortcut-keys"><kbd>L</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Desenho / Caneta Livre</td>
            <td class="shortcut-keys"><kbd>D</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Limpar Anotações da Caneta</td>
            <td class="shortcut-keys"><kbd>C</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Cor da Caneta (ou botão direito da caneta)</td>
            <td class="shortcut-keys"><kbd>K</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Apagar um Traço (com a caneta ligada)</td>
            <td class="shortcut-keys"><kbd>Botão do meio</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Salvar Captura de Tela (PNG)</td>
            <td class="shortcut-keys"><kbd>S</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Alternar Modo Claro / Escuro</td>
            <td class="shortcut-keys"><kbd>T</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Trocar Tema Visual (Senac, Cyber Navy, Nord, Dracula, Academic, Synthwave, CISSAERS, ESUDUS, CESARIUS)</td>
            <td class="shortcut-keys"><kbd>Shift + T</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Proporção do Slide (Livre, 4:3, 16:10, 16:9)</td>
            <td class="shortcut-keys"><kbd>A</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Aumentar / Diminuir / Resetar Fonte</td>
            <td class="shortcut-keys"><kbd>+</kbd><kbd>-</kbd><kbd>0</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Modo Impressão / Exportar PDF</td>
            <td class="shortcut-keys"><kbd>P</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Tela Preta (Modo Blackout)</td>
            <td class="shortcut-keys"><kbd>.</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Zoom em Figura / Código (Tela Cheia)</td>
            <td class="shortcut-keys"><kbd>Z</kbd><kbd>Clique</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Lupa Circular de Ampliação na Figura</td>
            <td class="shortcut-keys"><kbd>Mouse</kbd><kbd>Scroll</kbd><kbd>M</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">No passo do vídeo: Próximo reproduz, pausa e segue; Anterior reinicia</td>
            <td class="shortcut-keys"><kbd>→</kbd><kbd>←</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Vídeo: Reproduzir / Pausar</td>
            <td class="shortcut-keys"><kbd>V</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Alternar Tela Cheia (Fullscreen)</td>
            <td class="shortcut-keys"><kbd>F5</kbd><kbd>F</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Exibir Ajuda de Atalhos</td>
            <td class="shortcut-keys"><kbd>?</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Sair / Fechar Overlay ou Zoom</td>
            <td class="shortcut-keys"><kbd>Esc</kbd></td>
          </tr>
        </table>
      </div>
    `;
    document.body.appendChild(shortcutsOverlay);
  }

  const btnCloseModal = document.getElementById('btn-close-modal');
  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', toggleHelpModal);
  }

  // --------------------------------------------------------------------------
  // Multi-Theme & Dark/Light Mode Engine (Keyboard shortcuts: T and Shift+T)
  // --------------------------------------------------------------------------
  const THEMES = ['senac', 'cyber', 'nord', 'dracula', 'academic', 'synthwave', 'cissaers', 'esudus', 'cesarius'];
  const THEME_LABELS = {
    senac: 'SENAC',
    cyber: 'Cyber Navy',
    nord: 'Nord Arctic Frost',
    dracula: 'Dracula Vampire',
    academic: 'Academic Oxford',
    synthwave: 'Synthwave 80s Neon',
    cissaers: 'CISSAERS',
    esudus: 'ESUDUS',
    cesarius: 'CESARIUS'
  };
  const THEME_LOGOS = {
    senac: 'Faculdade <span class="logo-accent">SENAC</span>/PE',
    cissaers: '<span class="logo-accent">CISSA</span>/CESAR',
    esudus: '<span class="logo-accent">ESUDA</span>',
    cesarius: '<span class="logo-accent">CESAR</span>'
  };

  function shortenSlideTitle(raw, maxLen = 36) {
    const clean = (raw || '').replace(/\s+/g, ' ').trim();
    if (!clean || clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > 12 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…';
  }

  const topBarLogo = document.querySelector('.top-bar .logo');
  let logoBrandEl = null;
  let defaultLogoHtml = '';
  if (topBarLogo) {
    let versionTagEl = topBarLogo.querySelector('.version-tag');
    logoBrandEl = topBarLogo.querySelector('.logo-brand');
    if (!logoBrandEl) {
      logoBrandEl = document.createElement('span');
      logoBrandEl.className = 'logo-brand';
      const nodesToMove = [];
      for (const child of topBarLogo.childNodes) {
        if (child !== versionTagEl) nodesToMove.push(child);
      }
      nodesToMove.forEach((n) => logoBrandEl.appendChild(n));
      topBarLogo.insertBefore(logoBrandEl, versionTagEl || null);
    }
    defaultLogoHtml = logoBrandEl.innerHTML.trim();
    // An empty logo or the old placeholder gets the library's own name; a deck's own brand is kept
    const logoText = logoBrandEl.textContent.replace(/\s+/g, ' ').trim();
    if (['', 'Slide Library', 'Lousix'].includes(logoText) && !logoBrandEl.querySelector('img, svg')) {
      defaultLogoHtml = '<a class="logo-link" href="https://github.com/fchicout/Lousix" target="_blank" rel="noopener"><span class="logo-accent">Lousix</span></a>';
    }

    const firstSlide = document.querySelector('.slides-deck .slide.title-slide, .slides-deck .slide');
    const titleHeading = firstSlide ? firstSlide.querySelector('h1, h2') : null;
    const fullTitle = titleHeading ? titleHeading.textContent.replace(/\s+/g, ' ').trim() : '';
    const shortTitle = shortenSlideTitle(fullTitle, 36);

    if (shortTitle) {
      if (!versionTagEl) {
        versionTagEl = document.createElement('span');
        versionTagEl.className = 'version-tag';
        topBarLogo.appendChild(versionTagEl);
      }
      const existingTag = versionTagEl.textContent.trim();
      if (!existingTag || /^v\.?\s*\d+/i.test(existingTag)) {
        versionTagEl.textContent = shortTitle;
        versionTagEl.title = fullTitle;
      }
    }
  }

  let currentThemeName = 'senac';
  let currentThemeMode = 'light';

  const btnTheme = document.getElementById('btn-theme') || document.getElementById('btn-toggle-theme');

  // Floating Toast Notification Container
  let themeToast = document.querySelector('.theme-toast-notify');
  if (!themeToast) {
    themeToast = document.createElement('div');
    themeToast.className = 'theme-toast-notify';
    document.body.appendChild(themeToast);
  }

  let toastTimeout = null;
  function showThemeToast(msg) {
    if (!themeToast) return;
    themeToast.innerHTML = msg;
    themeToast.classList.add('show');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      themeToast.classList.remove('show');
    }, 2200);
  }

  function applyTheme(themeName, mode, showNotification = false) {
    if (!THEMES.includes(themeName)) {
      themeName = 'senac';
    }
    if (mode !== 'light' && mode !== 'dark') {
      mode = 'dark';
    }

    currentThemeName = themeName;
    currentThemeMode = mode;

    document.documentElement.setAttribute('data-theme', themeName);
    document.documentElement.setAttribute('data-theme-mode', mode);

    if (logoBrandEl) {
      logoBrandEl.innerHTML = THEME_LOGOS[themeName] || defaultLogoHtml;
    }

    if (mode === 'light') {
      document.body.classList.add('light-theme');
      if (btnTheme) btnTheme.innerHTML = '🌙 Escuro (T)';
    } else {
      document.body.classList.remove('light-theme');
      if (btnTheme) btnTheme.innerHTML = '☀️ Claro (T)';
    }

    if (showNotification) {
      const modeLabel = mode === 'light' ? 'Modo Claro ☀️' : 'Modo Escuro 🌙';
      const label = THEME_LABELS[themeName] || themeName;
      showThemeToast(`🎨 <strong>${label}</strong> · ${modeLabel}`);
    }
  }

  function toggleThemeMode() {
    const newMode = currentThemeMode === 'light' ? 'dark' : 'light';
    applyTheme(currentThemeName, newMode, true);
    // Only a viewer's choice is saved; otherwise the deck's own default would stick to every deck
    savePreference(['slide_theme_mode', 'senac_theme', 'senac-slide-theme'], newMode);
  }

  function cycleTheme() {
    const currentIndex = THEMES.indexOf(currentThemeName);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    const nextTheme = THEMES[nextIndex];
    applyTheme(nextTheme, currentThemeMode, true);
    savePreference(['slide_theme_name'], nextTheme);
  }

  function savePreference(keys, value) {
    try {
      keys.forEach((key) => localStorage.setItem(key, value));
    } catch (e) {}
  }

  // Load initial theme and mode from DOM attributes or localStorage
  try {
    const savedTheme = localStorage.getItem('slide_theme_name') || 
      (THEMES.includes(document.documentElement.getAttribute('data-theme')) ? document.documentElement.getAttribute('data-theme') : 'senac');
    const savedMode = localStorage.getItem('slide_theme_mode') || localStorage.getItem('senac_theme') || 
      (document.documentElement.getAttribute('data-theme-mode') || 
      (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' :
      document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' :
      (savedTheme === 'senac' ? 'light' : 'dark')));
    applyTheme(savedTheme, savedMode, false);
  } catch (e) {
    applyTheme('senac', 'light', false);
  }

  // --------------------------------------------------------------------------
  // Slide Aspect Ratio Engine (Keyboard shortcut: A)
  // --------------------------------------------------------------------------
  const ASPECTS = ['auto', '4:3', '16:10', '16:9'];
  const ASPECT_LABELS = {
    'auto': 'Livre (acompanha a tela)',
    '4:3': '4:3 (Datashow)',
    '16:10': '16:10',
    '16:9': '16:9 (TV / Monitor)'
  };

  let currentAspect = 'auto';
  const btnAspect = document.getElementById('btn-aspect');

  function applyAspect(aspect, showNotification = false) {
    if (!ASPECTS.includes(aspect)) {
      aspect = 'auto';
    }
    currentAspect = aspect;

    if (aspect === 'auto') {
      document.documentElement.removeAttribute('data-aspect');
    } else {
      document.documentElement.setAttribute('data-aspect', aspect);
    }

    if (btnAspect) btnAspect.innerHTML = `▭ ${aspect === 'auto' ? 'Livre' : aspect} (A)`;

    if (showNotification) {
      showThemeToast(`▭ Proporção <strong>${ASPECT_LABELS[aspect]}</strong>`);
    }
  }

  function cycleAspect() {
    const nextIndex = (ASPECTS.indexOf(currentAspect) + 1) % ASPECTS.length;
    applyAspect(ASPECTS[nextIndex], true);
    savePreference(['slide_aspect'], currentAspect);
  }

  // Load initial aspect from localStorage or the <html data-aspect> attribute
  try {
    applyAspect(localStorage.getItem('slide_aspect') ||
      document.documentElement.getAttribute('data-aspect') || 'auto', false);
  } catch (e) {
    applyAspect(document.documentElement.getAttribute('data-aspect') || 'auto', false);
  }

  // Font Size Engine (Keyboard shortcuts: + / =, - / _, 0 and optional buttons)
  const MIN_FONT_SCALE = 0.8;
  const MAX_FONT_SCALE = 1.4;
  const FONT_STEP = 0.1;
  let currentFontScale = 1;
  const btnFontDown = document.getElementById('btn-font-down');
  const btnFontUp = document.getElementById('btn-font-up');
  const btnFontReset = document.getElementById('btn-font-reset');

  function applyFontScale(scale, showNotification = false) {
    const clamped = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, Number(scale) || 1));
    currentFontScale = Math.round(clamped * 10) / 10;

    if (currentFontScale === 1) {
      document.documentElement.style.removeProperty('--slide-font-scale');
    } else {
      document.documentElement.style.setProperty('--slide-font-scale', String(currentFontScale));
    }

    if (btnFontDown) btnFontDown.disabled = currentFontScale <= MIN_FONT_SCALE;
    if (btnFontUp) btnFontUp.disabled = currentFontScale >= MAX_FONT_SCALE;

    try {
      localStorage.setItem('slide_font_scale', String(currentFontScale));
    } catch (e) {}

    if (showNotification) {
      showThemeToast(`Aa Fonte <strong>${Math.round(currentFontScale * 100)}%</strong>`);
    }
  }

  function changeFontScale(delta) {
    applyFontScale(currentFontScale + delta, true);
  }

  function resetFontScale() {
    applyFontScale(1, true);
  }

  if (btnFontDown) btnFontDown.addEventListener('click', () => changeFontScale(-FONT_STEP));
  if (btnFontUp) btnFontUp.addEventListener('click', () => changeFontScale(FONT_STEP));
  if (btnFontReset) btnFontReset.addEventListener('click', resetFontScale);

  try {
    const savedScale = parseFloat(localStorage.getItem('slide_font_scale'));
    if (!Number.isNaN(savedScale)) {
      applyFontScale(savedScale, false);
    }
  } catch (e) {}

  // Toggle Black Screen (Period Key)
  function toggleBlackScreen() {
    if (shortcutsOverlay.classList.contains('active')) {
      shortcutsOverlay.classList.remove('active');
    }
    if (blackScreenOverlay.classList.toggle('active')) pauseVideos();
  }

  // Toggle Shortcuts Help Modal (?)
  function toggleHelpModal() {
    if (blackScreenOverlay.classList.contains('active')) {
      blackScreenOverlay.classList.remove('active');
    }
    shortcutsOverlay.classList.toggle('active');
  }

  // --------------------------------------------------------------------------
  // Go to slide by number (Shortcut 'G')
  // --------------------------------------------------------------------------
  const gotoOverlay = document.createElement('div');
  gotoOverlay.className = 'goto-overlay';
  gotoOverlay.innerHTML = `
    <form class="goto-box" novalidate>
      <label for="goto-input">Ir para o slide (1–${totalSlides})</label>
      <input id="goto-input" type="text" inputmode="numeric" autocomplete="off" maxlength="4">
      <div class="goto-error" role="alert"></div>
      <div class="goto-hint">Enter para ir · Esc para cancelar</div>
    </form>
  `;
  document.body.appendChild(gotoOverlay);
  const gotoForm = gotoOverlay.querySelector('form');
  const gotoInput = gotoOverlay.querySelector('input');
  const gotoError = gotoOverlay.querySelector('.goto-error');

  function openGoto() {
    if (!totalSlides || document.body.classList.contains('print-mode')) return;
    if (codeOverlay && codeOverlay.classList.contains('active')) return;
    if (lightboxModal && lightboxModal.classList.contains('active')) return;
    shortcutsOverlay.classList.remove('active');
    blackScreenOverlay.classList.remove('active');
    gotoInput.value = '';
    gotoError.textContent = '';
    gotoOverlay.classList.add('active');
    gotoInput.focus();
  }

  function closeGoto() {
    gotoOverlay.classList.remove('active');
    gotoInput.blur();
  }

  gotoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = gotoInput.value.trim();
    const number = Number(value);
    if (!/^\d+$/.test(value) || number < 1 || number > totalSlides) {
      gotoError.textContent = `Digite um número de 1 a ${totalSlides}.`;
      gotoInput.select();
      return;
    }
    closeGoto();
    updateSlide(number - 1, 0);
  });

  // Keys, clicks and swipes inside the overlay must not drive the deck behind it
  gotoOverlay.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      closeGoto();
    }
  });
  gotoOverlay.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target === gotoOverlay) closeGoto();
    else gotoInput.focus();
  });
  gotoOverlay.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
  });
  ['touchstart', 'touchmove', 'touchend'].forEach((type) => {
    gotoOverlay.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
  });

  // Get focusable blocks on a slide (.card, .flow-step, .matrix-table, .teams-code-box, .uml-box, .figure-container, figure, [data-zoomable])
  // data-video-step="off" (on <html>, a slide or a video's container) keeps videos out of the steps
  const videoStepsOn = (el) => !el.closest('[data-video-step="off"]');

  function getSlideBlocks(slide) {
    if (!slide) return [];
    const all = Array.from(slide.querySelectorAll('.card, .flow-step, .matrix-table, .teams-code-box, .uml-box, .figure-container, figure, [data-zoomable], video'))
      .filter((el) => el.tagName !== 'VIDEO' || videoStepsOn(el));
    return all.filter((el, idx, arr) => {
      return !arr.some((other) => other !== el && other.contains(el));
    });
  }

  // Clear zoom & spotlight focus states on a slide
  function resetSlideZoom(slide) {
    if (!slide) return;
    slide.classList.remove('zoom-mode');
    const blocks = getSlideBlocks(slide);
    blocks.forEach((block) => {
      block.classList.remove('focused-target');
      block.style.transform = '';
    });
  }

  // Get un-transformed static layout offset of an element relative to its container slide
  function getElementOffsetRelativeToSlide(element, slide) {
    let top = 0;
    let left = 0;
    let curr = element;
    while (curr && curr !== slide) {
      top += curr.offsetTop || 0;
      left += curr.offsetLeft || 0;
      curr = curr.offsetParent;
    }
    return {
      top: top,
      left: left,
      width: element.offsetWidth || element.clientWidth || 1,
      height: element.offsetHeight || element.clientHeight || 1
    };
  }

  // Apply Prezi Zoom Focus & Perfect Viewport Boundary Containment
  function applyBlockFocus(slide, blockIndex) {
    if (document.body.classList.contains('print-mode')) return;

    const blocks = getSlideBlocks(slide);

    // Reset all block transforms & focus states
    blocks.forEach((block) => {
      block.classList.remove('focused-target');
      block.style.transform = '';
    });

    if (blockIndex >= 0 && blockIndex < blocks.length) {
      const targetBlock = blocks[blockIndex];

      // Measure un-transformed layout metrics relative to slide container
      const blockOffset = getElementOffsetRelativeToSlide(targetBlock, slide);
      const slideWidth = slide.clientWidth || slide.offsetWidth || 1000;
      const slideHeight = slide.clientHeight || slide.offsetHeight || 600;

      if (blockOffset.width <= 0 || blockOffset.height <= 0) return;

      const isUML = targetBlock.classList.contains('uml-box');
      const isFig = targetBlock.classList.contains('figure-container') || targetBlock.tagName === 'FIGURE' || targetBlock.tagName === 'VIDEO' || targetBlock.hasAttribute('data-zoomable');
      const marginY = isUML ? 15 : (isFig ? 20 : 25);
      const marginX = isUML ? 20 : (isFig ? 25 : 35);

      const naturalWidth = Math.max(targetBlock.scrollWidth || 0, blockOffset.width);
      const naturalHeight = Math.max(targetBlock.scrollHeight || 0, blockOffset.height);
      const effectiveWidth = isUML ? naturalWidth : blockOffset.width;
      const effectiveHeight = isUML ? naturalHeight : blockOffset.height;

      const maxAvailableHeight = slideHeight - (2 * marginY);
      const maxAvailableWidth = slideWidth - (2 * marginX);

      const widthScale = maxAvailableWidth / effectiveWidth;
      const heightScale = maxAvailableHeight / effectiveHeight;

      let scaleFactor = 1.35;
      if (isUML) {
        // Generously enlarge UML classes so all methods, parameters and attributes are fully and easily readable
        scaleFactor = Math.min(2.1, widthScale * 0.96, heightScale * 0.96);
        scaleFactor = Math.max(1.25, scaleFactor);
      } else if (isFig) {
        // Generously scale figures and architectural diagrams to fit slide viewport
        scaleFactor = Math.min(1.7, widthScale * 0.98, heightScale * 0.98);
        scaleFactor = Math.max(1.05, scaleFactor);
      } else {
        scaleFactor = Math.min(scaleFactor, widthScale, heightScale);
        if (targetBlock.classList.contains('matrix-table')) {
          scaleFactor = Math.min(1.2, scaleFactor);
        }
        scaleFactor = Math.max(1.02, scaleFactor);
      }

      // Slide center coordinates in local slide space
      const slideCenterX = slideWidth / 2;
      const slideCenterY = slideHeight / 2;

      // Target block center coordinates in local slide space
      const blockCenterX = blockOffset.left + effectiveWidth / 2;
      const blockCenterY = blockOffset.top + effectiveHeight / 2;

      // Delta translation inside slide to align target block center with slide center
      let deltaX = slideCenterX - blockCenterX;
      let deltaY = slideCenterY - blockCenterY;

      // Boundary clamping to ensure scaled block stays within top/bottom & left/right margins
      const scaledHalfHeight = (effectiveHeight * scaleFactor) / 2;
      const scaledHalfWidth = (effectiveWidth * scaleFactor) / 2;

      const finalCenterY = blockCenterY + deltaY;
      const finalCenterX = blockCenterX + deltaX;

      const finalTop = finalCenterY - scaledHalfHeight;
      const finalBottom = finalCenterY + scaledHalfHeight;
      const finalLeft = finalCenterX - scaledHalfWidth;
      const finalRight = finalCenterX + scaledHalfWidth;

      const allowedMinTop = marginY;
      const allowedMaxBottom = slideHeight - marginY;
      const allowedMinLeft = marginX;
      const allowedMaxRight = slideWidth - marginX;

      if (finalTop < allowedMinTop) {
        deltaY += (allowedMinTop - finalTop);
      } else if (finalBottom > allowedMaxBottom) {
        deltaY -= (finalBottom - allowedMaxBottom);
      }

      if (finalLeft < allowedMinLeft) {
        deltaX += (allowedMinLeft - finalLeft);
      } else if (finalRight > allowedMaxRight) {
        deltaX -= (finalRight - allowedMaxRight);
      }

      // Re-enable zoom-mode & apply local 3D transform
      slide.classList.add('zoom-mode');
      targetBlock.classList.add('focused-target');
      targetBlock.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleFactor})`;
    } else {
      slide.classList.remove('zoom-mode');
    }
  }

  // --------------------------------------------------------------------------
  // Matomo analytics (opt-in)
  // <html data-matomo-url="https://matomo.example.com/" data-matomo-site-id="1">
  // Optional: data-matomo-hosts, data-matomo-cookies, data-matomo-slides
  // --------------------------------------------------------------------------
  const trackSlide = (() => {
    const off = () => {};
    const cfg = document.documentElement.dataset;
    const siteId = (cfg.matomoSiteId || '').trim();
    if (!cfg.matomoUrl && !siteId) return off;

    let base;
    try { base = new URL(cfg.matomoUrl.replace(/\/*$/, '/'), location.href); } catch (e) { base = null; }
    if (!base || !/^https?:$/.test(base.protocol) || !/^\d+$/.test(siteId)) {
      console.warn('Lousix: Matomo needs data-matomo-url (http or https) and a numeric data-matomo-site-id.');
      return off;
    }

    // Count published decks only: never file://, and localhost only when listed
    const host = location.hostname.toLowerCase();
    const listed = (cfg.matomoHosts || '').toLowerCase().split(',').map((h) => h.trim()).filter(Boolean);
    const local = host === 'localhost' || host.endsWith('.localhost') || host === '127.0.0.1' || host === '[::1]';
    if (!/^https?:$/.test(location.protocol) || (listed.length ? !listed.includes(host) : local)) return off;

    // A deck with its own Matomo snippet keeps it; counting twice would be worse
    if (window._paq) {
      console.warn('Lousix: this page already has a Matomo tracker, so data-matomo-* is ignored.');
      return off;
    }

    window._paq = [];
    if (cfg.matomoCookies !== 'true') window._paq.push(['disableCookies']);
    window._paq.push(['setTrackerUrl', new URL('matomo.php', base).href]);
    window._paq.push(['setSiteId', siteId]);
    window._paq.push(['trackPageView']);
    window._paq.push(['enableLinkTracking']);
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = new URL('matomo.js', base).href;
    document.head.appendChild(tag);

    if (cfg.matomoSlides === 'false') return off;

    // One event per slide the viewer stays on; slides flipped past are not counted
    let timer = null;
    let pending = -1;
    let sent = -1;
    return (slide, index) => {
      if (index === pending) return;
      clearTimeout(timer);
      pending = -1;
      if (index === sent || !slide) return;
      pending = index;
      timer = setTimeout(() => {
        pending = -1;
        sent = index;
        const heading = slide.querySelector('h1, h2, h3');
        const title = (heading ? heading.textContent : '').replace(/\s+/g, ' ').trim().slice(0, 100);
        const name = `${String(index + 1).padStart(2, '0')} ${title}`.trim();
        window._paq.push(['trackEvent', 'Slides', document.title, name]);
      }, 1000);
    };
  })();

  // Main UI & Active Slide State Updater
  function markScrollable(slide) {
    if (!slide) return;
    if (slide.scrollHeight > slide.clientHeight + 1 || slide.scrollWidth > slide.clientWidth + 1) slide.setAttribute('tabindex', '0');
    else slide.removeAttribute('tabindex');
  }
  window.addEventListener('resize', () => markScrollable(slides[currentSlideIndex]));

  function updateSlide(index, subStep = 0) {
    if (document.body.classList.contains('print-mode')) return;
    if (index < 0 || index >= totalSlides) return;

    if (currentSlideIndex !== index) {
      if (slides[currentSlideIndex]) {
        resetSlideZoom(slides[currentSlideIndex]);
      }
      if (notesPanel && notesPanel.classList.contains('active')) {
        notesPanel.classList.remove('active');
      }
    }

    const videoInView = stepVideo();
    currentSlideIndex = index;
    currentSubStep = subStep;
    leaveVideoStep(videoInView);

    slides.forEach((slide, i) => {
      slide.classList.remove('active', 'exit-forward', 'exit-backward');
      if (i === currentSlideIndex) {
        slide.classList.add('active');
      } else if (i < currentSlideIndex) {
        slide.classList.add('exit-forward');
      } else {
        slide.classList.add('exit-backward');
      }
    });

    window.scrollTo(0, 0);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    const activeSlide = slides[currentSlideIndex];
    if (activeSlide) {
      activeSlide.scrollTop = 0;
      applyBlockFocus(activeSlide, currentSubStep - 1);
      markScrollable(activeSlide);
    }

    if (slideCounter) {
      const slideNum = String(currentSlideIndex + 1).padStart(2, '0');
      const totalNum = String(totalSlides).padStart(2, '0');
      slideCounter.textContent = `${slideNum} / ${totalNum}`;
    }

    if (progressBarFill) {
      const percentage = ((currentSlideIndex + 1) / totalSlides) * 100;
      progressBarFill.style.width = `${percentage}%`;
    }

    pauseVideos(activeSlide);
    updateVideoBar();
    updatePresenterNotes(activeSlide);
    trackSlide(activeSlide, currentSlideIndex);

    if (history.replaceState && !document.body.classList.contains('print-mode')) {
      history.replaceState(null, '', `#${currentSlideIndex + 1}`);
    }
  }

  // --------------------------------------------------------------------------
  // Presenter Notes Support (Shortcut 'N')
  // --------------------------------------------------------------------------
  let notesPanel = document.querySelector('.notes-panel');
  if (!notesPanel) {
    notesPanel = document.createElement('div');
    notesPanel.className = 'notes-panel';
    notesPanel.innerHTML = `
      <div class="notes-panel-header">
        <div class="notes-panel-title">🎙️ Presenter Notes (N)</div>
        <button class="notes-panel-close" id="btn-close-notes" title="Fechar (Esc / N)">&times;</button>
      </div>
      <div class="notes-panel-content" id="notes-content">
        <em>Nenhuma nota de apresentador para este slide.</em>
      </div>
    `;
    document.body.appendChild(notesPanel);
  }

  const notesContent = document.getElementById('notes-content');
  const btnCloseNotes = document.getElementById('btn-close-notes');
  const btnNotesToggle = document.getElementById('btn-notes') || document.getElementById('btn-toggle-notes');

  if (btnCloseNotes) {
    btnCloseNotes.addEventListener('click', toggleNotesPanel);
  }
  if (btnNotesToggle) {
    btnNotesToggle.addEventListener('click', toggleNotesPanel);
  }

  function toggleNotesPanel() {
    notesPanel.classList.toggle('active');
  }

  // --------------------------------------------------------------------------
  // Fullscreen Figure & SVG Lightbox Engine (Click on Image / SVG to Zoom)
  // --------------------------------------------------------------------------
  let lightboxModal = document.querySelector('.image-lightbox-modal');
  if (!lightboxModal) {
    lightboxModal = document.createElement('div');
    lightboxModal.className = 'image-lightbox-modal';
    lightboxModal.innerHTML = `
      <button class="lightbox-close" id="btn-close-lightbox" title="Fechar (Esc / Clique fora)">&times;</button>
      <div class="lightbox-content" id="lightbox-content"></div>
      <div class="lightbox-caption" id="lightbox-caption"></div>
      <div class="magnifier-lens" id="magnifier-lens">
        <div class="magnifier-preview" id="magnifier-preview"></div>
        <div class="magnifier-badge" id="magnifier-badge">2.5×</div>
      </div>
    `;
    document.body.appendChild(lightboxModal);
  }

  const lightboxContent = document.getElementById('lightbox-content');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const btnCloseLightbox = document.getElementById('btn-close-lightbox');
  const magnifierLens = document.getElementById('magnifier-lens');
  const magnifierPreview = document.getElementById('magnifier-preview');
  const magnifierBadge = document.getElementById('magnifier-badge');

  let magnifierZoom = 2.5;
  let magnifierEnabled = true;

  function updateMagnifierBadge() {
    if (magnifierBadge) {
      magnifierBadge.textContent = `${magnifierZoom.toFixed(1)}×`;
    }
  }

  function setupMagnifierPreview(sourceElem) {
    if (!magnifierPreview || !sourceElem) return;
    magnifierPreview.innerHTML = '';
    const clone = sourceElem.cloneNode(true);
    clone.style.margin = '0';
    clone.style.padding = '0';
    clone.style.border = 'none';
    clone.style.boxShadow = 'none';
    clone.style.background = '#FFFFFF';
    magnifierPreview.appendChild(clone);
  }

  function hideMagnifier() {
    if (magnifierLens) {
      magnifierLens.classList.remove('active');
    }
  }

  function updateMagnifier(e) {
    if (!magnifierEnabled || !lightboxModal || !lightboxModal.classList.contains('active')) {
      hideMagnifier();
      return;
    }

    const target = lightboxContent ? lightboxContent.querySelector('img, svg') : null;
    if (!target) {
      hideMagnifier();
      return;
    }

    const rect = target.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;

    // Check if cursor is over the image bounds (with 5px boundary tolerance)
    if (x >= rect.left - 5 && x <= rect.right + 5 && y >= rect.top - 5 && y <= rect.bottom + 5) {
      const rx = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (y - rect.top) / rect.height));

      const previewWidth = rect.width * magnifierZoom;
      const previewHeight = rect.height * magnifierZoom;

      if (magnifierPreview) {
        magnifierPreview.style.width = `${previewWidth}px`;
        magnifierPreview.style.height = `${previewHeight}px`;

        // Center on the 480px circular lens center (240px radius)
        const lensRadius = 240;
        const posX = lensRadius - (rx * previewWidth);
        const posY = lensRadius - (ry * previewHeight);

        magnifierPreview.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
      }

      magnifierLens.style.left = `${x}px`;
      magnifierLens.style.top = `${y}px`;
      magnifierLens.classList.add('active');
    } else {
      hideMagnifier();
    }
  }

  // Wheel zoom adjustment over lightbox figure
  document.addEventListener('wheel', (e) => {
    if (lightboxModal && lightboxModal.classList.contains('active')) {
      const target = lightboxContent ? lightboxContent.querySelector('img, svg') : null;
      if (target) {
        const rect = target.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          e.preventDefault();
          const step = e.deltaY < 0 ? 0.25 : -0.25;
          magnifierZoom = Math.min(4.5, Math.max(1.5, magnifierZoom + step));
          updateMagnifierBadge();
          updateMagnifier(e);
        }
      }
    }
  }, { passive: false });

  document.addEventListener('mousemove', (e) => {
    if (lightboxModal && lightboxModal.classList.contains('active')) {
      requestAnimationFrame(() => updateMagnifier(e));
    } else {
      hideMagnifier();
    }
  });

  function openImageLightbox(src, alt) {
    if (!lightboxModal || !lightboxContent || !src) return;
    lightboxContent.innerHTML = '';
    if (lightboxCaption) {
      lightboxCaption.textContent = alt || '';
      lightboxCaption.style.display = alt ? 'block' : 'none';
    }
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt || 'Figura';
    img.className = 'lightbox-img-fullscreen';
    lightboxContent.appendChild(img);
    lightboxModal.classList.add('active');

    setupMagnifierPreview(img);
  }

  function openSvgLightbox(svgElem, captionText) {
    if (!lightboxModal || !lightboxContent || !svgElem) return;
    const clone = svgElem.cloneNode(true);
    clone.setAttribute('width', '100%');
    clone.setAttribute('height', '100%');
    clone.style.width = 'min(98vw, 1850px)';
    clone.style.maxHeight = '89vh';
    clone.style.height = 'auto';
    clone.style.overflow = 'visible';
    clone.style.display = 'block';
    clone.style.borderRadius = '12px';
    clone.style.background = '#FFFFFF';
    clone.style.padding = '8px';
    clone.style.boxShadow = '0 25px 65px rgba(0, 0, 0, 0.8), 0 0 30px var(--primary-teal-glow, rgba(14, 165, 233, 0.25))';

    lightboxContent.innerHTML = '';
    lightboxContent.appendChild(clone);
    if (lightboxCaption) {
      lightboxCaption.textContent = captionText || '';
      lightboxCaption.style.display = captionText ? 'block' : 'none';
    }
    lightboxModal.classList.add('active');

    setupMagnifierPreview(clone);
  }

  function closeImageLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('active');
    if (lightboxContent) lightboxContent.innerHTML = '';
    hideMagnifier();
  }

  if (btnCloseLightbox) {
    btnCloseLightbox.addEventListener('click', closeImageLightbox);
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal || e.target === btnCloseLightbox) {
        closeImageLightbox();
      }
    });
  }

  // Delegate click for images and SVGs in slides
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('drawing-mode') || document.body.classList.contains('laser-active')) return;

    // Ignore clicks on code zoom, interactive buttons, or modals
    if (e.target.closest('.btn-code-zoom, .code-container, .card pre, .controls-left, .controls-right, .top-bar, .bottom-bar, .code-fullscreen-overlay, .shortcuts-modal, .notes-panel')) return;

    const targetImg = e.target.closest('.slide img, img.zoomable');
    if (targetImg) {
      e.stopPropagation();
      openImageLightbox(targetImg.src, targetImg.alt);
      return;
    }

    const targetSvg = e.target.closest('svg');
    if (targetSvg && targetSvg.closest('.slide') && !targetSvg.closest('.btn-ctrl, .top-bar, .bottom-bar, .shortcuts-modal, .code-fullscreen-modal')) {
      e.stopPropagation();
      const fig = targetSvg.closest('figure, .figure-container');
      const figcaption = fig ? fig.querySelector('figcaption, .figure-caption') : null;
      const captionText = figcaption ? figcaption.textContent.trim() : '';
      openSvgLightbox(targetSvg, captionText);
      return;
    }

    const targetFig = e.target.closest('.slide .figure-container, .slide figure, [data-zoomable]');
    if (targetFig) {
      const img = targetFig.querySelector('img');
      if (img) {
        e.stopPropagation();
        openImageLightbox(img.src, img.alt);
        return;
      }
      const svg = targetFig.querySelector('svg');
      if (svg) {
        e.stopPropagation();
        const figcaption = targetFig.querySelector('figcaption, .figure-caption');
        const captionText = figcaption ? figcaption.textContent.trim() : '';
        openSvgLightbox(svg, captionText);
      }
    }
  });

  // --------------------------------------------------------------------------
  // Laser Pointer Engine (Shortcut 'L')
  // --------------------------------------------------------------------------
  let laserPointer = document.querySelector('.laser-pointer');
  if (!laserPointer) {
    laserPointer = document.createElement('div');
    laserPointer.className = 'laser-pointer';
    document.body.appendChild(laserPointer);
  }

  const btnLaserToggle = document.getElementById('btn-laser') || document.getElementById('btn-toggle-laser');
  if (btnLaserToggle) {
    btnLaserToggle.addEventListener('click', toggleLaserPointer);
  }

  function toggleLaserPointer() {
    document.body.classList.toggle('laser-active');
  }

  document.addEventListener('mousemove', (e) => {
    if (document.body.classList.contains('laser-active')) {
      laserPointer.style.left = `${e.clientX}px`;
      laserPointer.style.top = `${e.clientY}px`;
    }
  });

  // --------------------------------------------------------------------------
  // Pencil Drawing Engine (Shortcut 'D')
  // --------------------------------------------------------------------------
  let annotationCanvas = document.getElementById('annotationCanvas');
  if (!annotationCanvas) {
    annotationCanvas = document.createElement('canvas');
    annotationCanvas.id = 'annotationCanvas';
    annotationCanvas.className = 'annotation-canvas';
    document.body.appendChild(annotationCanvas);
  }
  annotationCanvas.setAttribute('aria-hidden', 'true'); // ink carries no text for a screen reader

  // The blank screen ('.') has its own ink layer, stacked above it, so slide
  // annotations stay hidden while blanked and each surface keeps its drawing.
  const blankCanvas = document.createElement('canvas');
  blankCanvas.className = 'annotation-canvas annotation-canvas-blank';
  blankCanvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(blankCanvas);

  const inkCanvases = [annotationCanvas, blankCanvas];
  const isBlanked = () => blackScreenOverlay.classList.contains('active');
  const visibleCanvas = () => (isBlanked() ? blankCanvas : annotationCanvas);

  // Ink is kept as lines, not just pixels, so the eraser can remove a whole line.
  // Points are fractions of the window, so drawings follow a resize.
  const inkLines = new Map(inkCanvases.map((canvas) => [canvas, []]));
  let currentLine = null;

  function drawSegment(canvas, color, from, to) {
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from[0] * canvas.width, from[1] * canvas.height);
    ctx.lineTo(to[0] * canvas.width, to[1] * canvas.height);
    ctx.stroke();
  }

  function redrawCanvas(canvas) {
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    inkLines.get(canvas).forEach(({ color, points }) => {
      for (let i = 1; i < points.length; i++) drawSegment(canvas, color, points[i - 1], points[i]);
    });
  }

  function resizeAnnotationCanvas(canvas) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    redrawCanvas(canvas);
  }
  inkCanvases.forEach(resizeAnnotationCanvas);
  window.addEventListener('resize', () => inkCanvases.forEach(resizeAnnotationCanvas));

  const btnDrawToggle = document.getElementById('btn-draw') || document.getElementById('btn-toggle-draw');
  if (btnDrawToggle) {
    btnDrawToggle.addEventListener('click', toggleDrawingMode);
  }

  function toggleDrawingMode() {
    document.body.classList.toggle('drawing-mode');
  }

  // --------------------------------------------------------------------------
  // Pen colors: taken from the active theme (Shortcut 'K' or pen right button)
  // --------------------------------------------------------------------------
  let penColorIndex = 0;

  function getPenColors() {
    const root = document.documentElement;
    const blanked = isBlanked();
    const wasLight = document.body.classList.contains('light-theme');
    const mode = root.getAttribute('data-theme-mode');
    // The blank screen is black in every theme: read the theme's dark palette.
    // The attributes are restored before the browser paints.
    if (blanked) {
      root.setAttribute('data-theme-mode', 'dark');
      document.body.classList.remove('light-theme');
    }
    const style = getComputedStyle(document.body);
    const names = ['--primary-teal', '--secondary-amber', '--secondary-emerald',
      '--accent-purple', '--danger-red', '--text-main'];
    // On a dark surface the accent color comes first, as the pen always has
    if (blanked || !wasLight) [names[0], names[1]] = [names[1], names[0]];
    const colors = [...new Set(names.map((n) => style.getPropertyValue(n).trim()).filter(Boolean))];
    if (blanked) {
      root.setAttribute('data-theme-mode', mode);
      document.body.classList.toggle('light-theme', wasLight);
    }
    return colors.length ? colors : ['#F59E0B'];
  }

  function getStrokeColor() {
    const colors = getPenColors();
    return colors[penColorIndex % colors.length];
  }

  function cyclePenColor() {
    const colors = getPenColors();
    penColorIndex = (penColorIndex + 1) % colors.length;
    showThemeToast(`🖊️ Cor da caneta <span style="display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;background:${colors[penColorIndex]}"></span> ${penColorIndex + 1}/${colors.length}`);
  }

  // --------------------------------------------------------------------------
  // Pen input. A tablet pen reports its tip as the left button (bit 1), one
  // barrel button as right (bit 2) and the other as middle (bit 4).
  // --------------------------------------------------------------------------
  const ERASER_RADIUS = 10; // px
  let lastButtons = 0;
  let lastPoint = null;

  // Distance from point p to the segment a-b
  function segmentDistance(p, a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const lengthSq = dx * dx + dy * dy;
    const t = lengthSq ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSq)) : 0;
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }

  // Remove every line the cursor touched on its way from one position to the next
  function eraseAlong(canvas, from, to) {
    const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / (ERASER_RADIUS / 2)));
    const path = Array.from({ length: steps + 1 }, (_, i) =>
      [from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps]);
    const px = ([x, y]) => [x * canvas.width, y * canvas.height];
    const lines = inkLines.get(canvas);
    const kept = lines.filter(({ points }) => !points.some((point, i) =>
      i > 0 && path.some((p) => segmentDistance(p, px(points[i - 1]), px(point)) <= ERASER_RADIUS)));
    if (kept.length === lines.length) return;
    inkLines.set(canvas, kept);
    redrawCanvas(canvas);
  }

  function handlePen(canvas, e) {
    if (!document.body.classList.contains('drawing-mode')) return;
    const pressed = e.buttons & ~lastButtons;
    lastButtons = e.buttons;
    const here = [e.clientX, e.clientY];
    const point = [e.clientX / canvas.width, e.clientY / canvas.height];

    if (pressed & 2) cyclePenColor();

    if (e.buttons & 4) { // eraser: works hovering or touching
      currentLine = null;
      eraseAlong(canvas, pressed & 4 || !lastPoint ? here : lastPoint, here);
    } else if (e.type === 'pointerdown' && e.button === 0) {
      currentLine = { canvas, color: getStrokeColor(), points: [point] };
    } else if (currentLine && currentLine.canvas === canvas && e.buttons & 1) {
      const { color, points } = currentLine;
      if (points.length === 1) inkLines.get(canvas).push(currentLine);
      points.push(point);
      drawSegment(canvas, color, points[points.length - 2], point);
    } else {
      currentLine = null;
    }
    lastPoint = here;
  }

  inkCanvases.forEach((canvas) => {
    ['pointerdown', 'pointermove', 'pointerup'].forEach((type) => {
      canvas.addEventListener(type, (e) => handlePen(canvas, e));
    });
    canvas.addEventListener('pointerleave', () => {
      currentLine = null;
      lastPoint = null;
      lastButtons = 0;
    });
    // Keep the middle button from starting the browser's autoscroll
    canvas.addEventListener('mousedown', (e) => e.preventDefault());
  });

  // --------------------------------------------------------------------------
  // Screenshot (Shortcut 'S'): the browser asks once which tab to capture, then
  // every later shot reuses that permission until the page is closed.
  // --------------------------------------------------------------------------
  let captureVideo = null;
  let capturing = false;

  async function saveScreenshot() {
    if (capturing) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      showThemeToast('📷 Este navegador não permite captura de tela');
      return;
    }
    capturing = true;
    try {
      if (!captureVideo || !captureVideo.srcObject.active) {
        // Without a size request the browser may hand over a downscaled picture
        const video = {
          width: { ideal: Math.round(window.innerWidth * window.devicePixelRatio) },
          height: { ideal: Math.round(window.innerHeight * window.devicePixelRatio) }
        };
        const stream = await navigator.mediaDevices.getDisplayMedia({ video, audio: false, preferCurrentTab: true });
        captureVideo = document.createElement('video');
        captureVideo.muted = true;
        captureVideo.srcObject = stream;
        await captureVideo.play();
      }
      themeToast.classList.remove('show');
      await new Promise((resolve) => setTimeout(resolve, 500)); // let the notice fade out of the picture
      const shot = document.createElement('canvas');
      shot.width = captureVideo.videoWidth;
      shot.height = captureVideo.videoHeight;
      shot.getContext('2d').drawImage(captureVideo, 0, 0);
      const blob = await new Promise((resolve) => shot.toBlob(resolve, 'image/png'));
      const stamp = new Date().toLocaleString('sv').replace(/\D/g, '');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `slide-${String(currentSlideIndex + 1).padStart(2, '0')}-${stamp}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      showThemeToast(`📷 <strong>${link.download}</strong> salvo`);
    } catch (e) {
      console.warn(`Screenshot failed: ${e.message}`);
      showThemeToast('📷 Captura cancelada ou não permitida');
    } finally {
      capturing = false;
    }
  }

  const btnClearDraw = document.getElementById('btn-clear') || document.getElementById('btn-clear-draw');
  if (btnClearDraw) {
    btnClearDraw.addEventListener('click', clearCanvas);
  }

  // Clears only the surface in view
  function clearCanvas() {
    const canvas = visibleCanvas();
    currentLine = null;
    inkLines.set(canvas, []);
    redrawCanvas(canvas);
  }

  // --------------------------------------------------------------------------
  // Video Controls (Next/Previous at the video's step, or 'V'): a bar shown while the
  // slide in view has a <video>. Keys and buttons act on one video at a time.
  // --------------------------------------------------------------------------
  const VIDEO_SEEK = 5; // seconds
  const VIDEO_SPEEDS = [1, 1.25, 1.5, 2, 0.75];
  let lastVideo = null;

  const slideVideos = () => (slides[currentSlideIndex] ? Array.from(slides[currentSlideIndex].querySelectorAll('video')) : []);
  const fullscreenVideo = () => (document.fullscreenElement && document.fullscreenElement.tagName === 'VIDEO' ? document.fullscreenElement : null);

  // The video of the zoom step in view, if that step holds one
  function stepVideo() {
    if (currentSubStep < 1) return null;
    const block = getSlideBlocks(slides[currentSlideIndex])[currentSubStep - 1];
    if (!block) return null;
    const video = block.tagName === 'VIDEO' ? block : block.querySelector('video');
    return video && videoStepsOn(video) ? video : null;
  }

  function currentVideo() {
    const videos = slideVideos();
    return fullscreenVideo() || videos.find((v) => !v.paused) || stepVideo() || (videos.includes(lastVideo) ? lastVideo : videos[0]) || null;
  }

  // Next and Previous are all a presenter remote has, so at a video step they
  // drive the video first: Next plays, then pauses, then moves on; Previous
  // rewinds, then moves back. Each returns true when it used the press.
  const playedVideos = new WeakSet();

  function advanceVideo() {
    const video = stepVideo();
    if (!video) return false;
    if (!video.paused) {
      video.pause();
      return true;
    }
    if (playedVideos.has(video)) return false;
    playedVideos.add(video); // even if playing fails, the next press moves on
    video.play().catch(videoRefused);
    return true;
  }

  function rewindVideo() {
    const video = stepVideo();
    if (!video || !playedVideos.has(video)) return false;
    playedVideos.delete(video);
    video.pause();
    video.currentTime = 0;
    return true;
  }

  function videoRefused(error) {
    if (error.name !== 'AbortError') showThemeToast('▶ O vídeo não pôde ser reproduzido');
  }

  function toggleVideo() {
    const video = currentVideo();
    if (!video) return;
    if (video.paused) video.play().catch(videoRefused);
    else video.pause();
  }

  function seekVideo(seconds) {
    const video = currentVideo();
    if (video) video.currentTime = Math.min(video.duration || Infinity, Math.max(0, video.currentTime + seconds));
  }

  function restartVideo() {
    const video = currentVideo();
    if (video) video.currentTime = 0;
  }

  function cycleVideoSpeed() {
    const video = currentVideo();
    if (video) video.playbackRate = VIDEO_SPEEDS[(VIDEO_SPEEDS.indexOf(video.playbackRate) + 1) % VIDEO_SPEEDS.length];
  }

  function fullscreenCurrentVideo() {
    const video = currentVideo();
    if (video && video.requestFullscreen) video.requestFullscreen().catch(fullscreenRefused);
  }

  let videoBar = null;
  const bottomBar = document.querySelector('.bottom-bar');
  if (bottomBar && document.querySelector('.slide video')) {
    videoBar = document.createElement('div');
    videoBar.className = 'video-controls';
    videoBar.setAttribute('role', 'group');
    videoBar.setAttribute('aria-label', 'Controles de vídeo');
    videoBar.hidden = true;
    const button = (name, label, title, action) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `btn-ctrl video-${name}`;
      el.textContent = label;
      el.title = title;
      el.setAttribute('aria-label', title.replace(/ \(.*\)$/, '')); // the label is a symbol
      el.addEventListener('click', () => { action(); updateVideoBar(); });
      videoBar.appendChild(el);
    };
    button('restart', '⏮', 'Reiniciar vídeo', restartVideo);
    button('back', `−${VIDEO_SEEK}s`, 'Voltar 5s', () => seekVideo(-VIDEO_SEEK));
    button('play', '▶', 'Reproduzir / Pausar (V)', toggleVideo);
    button('forward', `+${VIDEO_SEEK}s`, 'Avançar 5s', () => seekVideo(VIDEO_SEEK));
    const time = document.createElement('span');
    time.className = 'video-time';
    videoBar.appendChild(time);
    button('speed', '1×', 'Velocidade', cycleVideoSpeed);
    button('fullscreen', '⛶', 'Vídeo em tela cheia (Z)', fullscreenCurrentVideo);
    bottomBar.insertBefore(videoBar, bottomBar.querySelector('.controls-right'));
  }

  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

  function updateVideoBar() {
    if (!videoBar) return;
    const video = currentVideo();
    videoBar.hidden = !video;
    if (!video) return;
    // A server without range requests (python -m http.server) leaves a video unseekable
    const stuck = video.readyState > 0 && !(video.seekable.length && video.seekable.end(video.seekable.length - 1) > 0);
    videoBar.querySelectorAll('.video-back, .video-forward').forEach((el) => { el.disabled = stuck; });
    const play = videoBar.querySelector('.video-play');
    play.textContent = video.paused ? '▶' : '⏸';
    play.setAttribute('aria-label', video.paused ? 'Reproduzir' : 'Pausar');
    const speed = videoBar.querySelector('.video-speed');
    speed.textContent = `${video.playbackRate}×`;
    speed.setAttribute('aria-label', `Velocidade ${video.playbackRate}×`);
    videoBar.querySelector('.video-time').textContent = `${clock(video.currentTime)} / ${clock(video.duration || 0)}`;
  }

  // A video left behind must not keep playing (and talking) out of sight
  function pauseVideos(except) {
    document.querySelectorAll('.slide video').forEach((video) => {
      if (except && except.contains(video)) return;
      video.pause();
      playedVideos.delete(video);
    });
  }

  // Leaving a video's zoom step stops it too
  function leaveVideoStep(video) {
    if (!video || video === stepVideo()) return;
    video.pause();
    playedVideos.delete(video);
  }

  // Media events do not bubble, so they are caught on the way down
  ['play', 'pause', 'timeupdate', 'ratechange', 'loadedmetadata'].forEach((type) => {
    document.addEventListener(type, (e) => {
      if (e.target.tagName !== 'VIDEO') return;
      if (type === 'play') {
        lastVideo = e.target;
        playedVideos.add(e.target);
      }
      updateVideoBar();
    }, true);
  });

  // --------------------------------------------------------------------------
  // Presenter Notes Mic Indicator (Hint outside slide card)
  // --------------------------------------------------------------------------
  let notesIndicator = document.querySelector('.notes-indicator-hint');
  if (!notesIndicator) {
    notesIndicator = document.createElement('button');
    notesIndicator.type = 'button';
    notesIndicator.className = 'notes-indicator-hint';
    notesIndicator.setAttribute('title', 'Notas do Apresentador disponíveis (Pressione N)');
    notesIndicator.setAttribute('aria-label', 'Abrir notas do apresentador');
    notesIndicator.innerHTML = '<span class="mic-icon" aria-hidden="true">🎙️</span>';
    notesIndicator.addEventListener('click', toggleNotesPanel);
    const viewport = document.querySelector('.slide-viewport') || document.querySelector('.presentation-container') || document.body;
    // A landmark of its own, so the control is not loose content on the page
    const landmark = document.createElement('aside');
    landmark.className = 'notes-indicator-landmark';
    landmark.setAttribute('aria-label', 'Notas do apresentador');
    landmark.appendChild(notesIndicator);
    viewport.appendChild(landmark);
  }

  function updatePresenterNotes(slide) {
    if (!notesContent) return;
    if (!slide) {
      notesContent.innerHTML = '<em>Nenhuma nota de apresentador para este slide.</em>';
      if (notesIndicator) notesIndicator.classList.remove('visible');
      return;
    }

    const notesElem = slide.querySelector('.notes, aside.notes, div.notes');
    const dataNotes = slide.getAttribute('data-notes');

    if (notesElem) {
      notesContent.innerHTML = notesElem.innerHTML;
      if (notesIndicator) notesIndicator.classList.add('visible');
    } else if (dataNotes) {
      notesContent.innerHTML = `<p>${dataNotes}</p>`;
      if (notesIndicator) notesIndicator.classList.add('visible');
    } else {
      notesContent.innerHTML = '<em>Nenhuma nota de apresentador para este slide.</em>';
      if (notesIndicator) notesIndicator.classList.remove('visible');
    }
  }

  // Next Step / Sub-Step Navigation Handler
  function nextStep() {
    if (document.body.classList.contains('print-mode')) return;
    if (advanceVideo()) return;
    const activeSlide = slides[currentSlideIndex];
    const blocks = getSlideBlocks(activeSlide);

    if (currentSubStep < blocks.length) {
      updateSlide(currentSlideIndex, currentSubStep + 1);
    } else {
      if (currentSlideIndex < totalSlides - 1) {
        updateSlide(currentSlideIndex + 1, 0);
      }
    }
  }

  // Previous Step / Sub-Step Navigation Handler
  function prevStep() {
    if (document.body.classList.contains('print-mode')) return;
    if (rewindVideo()) return;
    if (currentSubStep > 0) {
      updateSlide(currentSlideIndex, currentSubStep - 1);
    } else {
      if (currentSlideIndex > 0) {
        const prevSlide = slides[currentSlideIndex - 1];
        const prevBlocks = getSlideBlocks(prevSlide);
        updateSlide(currentSlideIndex - 1, prevBlocks.length);
      }
    }
  }

  // Print Mode Toggle Functionality
  function togglePrintMode() {
    const isPrint = document.body.classList.toggle('print-mode');
    if (isPrint) {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      pauseVideos();
      slides.forEach((slide) => {
        slide.classList.add('active');
        resetSlideZoom(slide);
      });
    } else {
      updateSlide(currentSlideIndex, currentSubStep);
    }
  }

  // Told on screen, where the presenter can act on it, not in the console
  function fullscreenRefused() {
    showThemeToast('⛶ O navegador não permitiu a tela cheia');
  }

  // Fullscreen Toggle Functionality
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(fullscreenRefused);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  // Print Fit: shrink slides taller than the printed page, so each slide
  // (with its notes) stays on one page. Page sizes mirror the @page rules.
  const PRINT_PAGE_WIDTH_IN = { '4:3': 12, '16:10': 14.4 };
  const PRINT_FIT_PROPS = ['zoom', 'width', 'max-width', 'min-height'];

  function clearPrintFit() {
    slides.forEach((slide) => {
      PRINT_FIT_PROPS.forEach((prop) => slide.style.removeProperty(prop));
    });
  }

  function fitSlidesToPrintPage() {
    clearPrintFit();
    const aspect = document.documentElement.getAttribute('data-aspect');
    const pageWidth = (PRINT_PAGE_WIDTH_IN[aspect] || 16) * 96;
    const pageHeight = 9 * 96;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    // body.print-mode .slide: width 90vw (max 1200px), margin 3rem auto
    const cardWidth = Math.min(pageWidth * 0.9, 1200);
    const cardHeight = pageHeight - 6 * rem - 8;

    slides.forEach((slide) => {
      // Measure at the printed width, not the screen width
      slide.style.setProperty('width', `${cardWidth}px`, 'important');
      slide.style.setProperty('max-width', 'none', 'important');
      slide.style.setProperty('min-height', '0', 'important');
      const scale = cardHeight / slide.scrollHeight;
      if (scale >= 1) {
        PRINT_FIT_PROPS.forEach((prop) => slide.style.removeProperty(prop));
        return;
      }
      slide.style.setProperty('zoom', scale.toFixed(3), 'important');
      slide.style.setProperty('width', `${cardWidth / scale}px`, 'important');
      slide.style.setProperty('min-height', `${cardHeight / scale}px`, 'important');
    });
  }

  // Native browser print events handler
  // print-mode may already be on (preview opened with P); only undo it afterwards
  // if the native print (Ctrl+P / File > Print) is what turned it on.
  let printModeSetByNativePrint = false;

  window.addEventListener('beforeprint', () => {
    printModeSetByNativePrint = !document.body.classList.contains('print-mode');
    document.body.classList.add('print-mode');
    slides.forEach((slide) => {
      slide.classList.add('active');
      resetSlideZoom(slide);
    });
    fitSlidesToPrintPage();
  });

  window.addEventListener('afterprint', () => {
    clearPrintFit();
    if (!printModeSetByNativePrint) return;
    printModeSetByNativePrint = false;
    document.body.classList.remove('print-mode');
    updateSlide(currentSlideIndex, currentSubStep);
  });

  // Mouse Right Click Handler: Move Forward (Prevent Context Menu)
  document.addEventListener('contextmenu', (e) => {
    if (document.body.classList.contains('print-mode')) return;
    e.preventDefault();
    // With the pen on, its right button changes color instead of advancing
    if (document.body.classList.contains('drawing-mode') && e.target.closest('.annotation-canvas')) return;
    nextStep();
  });

  // Mouse Left Click Handler: Move Backward (Ignore clicks on controls, cards, and diagrams)
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('print-mode')) return;
    if (e.button !== 0) return;
    if (e.target.closest('video, .annotation-canvas, .shortcuts-modal-overlay, .black-screen-overlay, .code-fullscreen-overlay, .nav-controls, .bottom-bar, .top-bar, .print-controls-overlay, .card, .uml-container, .uml-box, .code-container, .btn-ctrl, button, a, input, select, textarea')) return;

    prevStep();
  });

  // Touch Interactions
  let touchStartX = 0;
  let touchEndX = 0;
  let initialPinchDistance = 0;
  let isPinching = false;

  function getTouchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      isPinching = false;
    } else if (e.touches.length === 2) {
      initialPinchDistance = getTouchDistance(e.touches);
      isPinching = true;
    }
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (isPinching && e.touches.length === 2) {
      const currentDistance = getTouchDistance(e.touches);
      if (initialPinchDistance > 0) {
        const ratio = currentDistance / initialPinchDistance;

        if (ratio > 1.35) {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
          isPinching = false;
        } else if (ratio < 0.65) {
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
          isPinching = false;
        }
      }
    }
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (document.body.classList.contains('print-mode')) return;
    if (e.target.closest('video, .video-controls')) return; // dragging the seek bar is not a swipe
    if (!isPinching && e.changedTouches.length === 1) {
      touchEndX = e.changedTouches[0].clientX;
      const swipeThreshold = 50;
      if (touchEndX < touchStartX - swipeThreshold) {
        nextStep();
      } else if (touchEndX > touchStartX + swipeThreshold) {
        prevStep();
      }
    }
  }, { passive: true });

  // Event Listeners for UI Buttons
  if (btnNext) btnNext.addEventListener('click', nextStep);
  if (btnPrev) btnPrev.addEventListener('click', prevStep);
  if (btnFullscreen) btnFullscreen.addEventListener('click', toggleFullscreen);
  if (btnHelp) btnHelp.addEventListener('click', toggleHelpModal);

  if (btnPrint) btnPrint.addEventListener('click', togglePrintMode);
  if (btnDoPrint) btnDoPrint.addEventListener('click', () => window.print());
  if (btnExitPrint) btnExitPrint.addEventListener('click', togglePrintMode);
  if (btnTheme) btnTheme.addEventListener('click', toggleThemeMode);
  if (btnAspect) btnAspect.addEventListener('click', cycleAspect);

  // --------------------------------------------------------------------------
  // Code Card Fullscreen & Line Scroll Engine (Dongle Clicker Optimized)
  // --------------------------------------------------------------------------
  let activeCodeFullscreenBody = null;
  let codeOverlay = document.getElementById('code-fullscreen-overlay');

  function initCodeFullscreenOverlay() {
    if (!codeOverlay) {
      codeOverlay = document.createElement('div');
      codeOverlay.id = 'code-fullscreen-overlay';
      codeOverlay.className = 'code-fullscreen-overlay';
      codeOverlay.innerHTML = `
        <div class="code-fullscreen-modal">
          <div class="code-fullscreen-header">
            <div class="code-fullscreen-title">
              <span class="code-lang-tag" id="code-fs-lang-tag">☕ CÓDIGO FONTE (TELA CHEIA)</span>
              <span class="code-file-name" id="code-fs-title">Visualização de Código</span>
            </div>
            <div class="code-fullscreen-hint">
              <span class="code-fs-kbd-hint">⌨️ Use o Passador (PgDn/PgUp/Setas) para rolar linha a linha</span>
              <button class="btn-close-code-fs" id="btn-close-code-fs" title="Fechar (Esc / Z)">✕ Fechar (Esc)</button>
            </div>
          </div>
          <div class="code-fullscreen-body" id="code-fullscreen-body">
            <pre class="code-fullscreen-pre"><code id="code-fullscreen-content" class="language-java"></code></pre>
          </div>
        </div>
      `;
      document.body.appendChild(codeOverlay);
      asDialog(codeOverlay, 'Código em tela cheia');
      // focusable so a keyboard can scroll long code
      codeOverlay.querySelector('.code-fullscreen-body').setAttribute('tabindex', '0');

      const btnClose = document.getElementById('btn-close-code-fs');
      if (btnClose) {
        btnClose.addEventListener('click', exitCodeFullscreen);
      }

      codeOverlay.addEventListener('click', (e) => {
        if (e.target === codeOverlay) {
          exitCodeFullscreen();
        }
      });
    }
  }

  function enterCodeFullscreen(preElem) {
    if (!preElem) return;
    initCodeFullscreenOverlay();

    const card = preElem.closest('.card') || preElem.closest('.code-container') || preElem.closest('.slide') || preElem.parentElement;
    const titleElem = card ? card.querySelector('h3, h4, .card-title, h2, .code-header span') : null;
    const titleText = titleElem ? titleElem.textContent.trim() : 'Código Fonte';

    const codeElem = preElem.querySelector('code') || preElem;
    const fsTitle = document.getElementById('code-fs-title');
    const fsCode = document.getElementById('code-fullscreen-content');
    const fsBody = document.getElementById('code-fullscreen-body');

    if (fsTitle) fsTitle.textContent = titleText;
    if (fsCode) {
      const origClass = codeElem.getAttribute('class') || preElem.getAttribute('class') || '';
      const langMatch = origClass.match(/language-[\w-]+/);
      fsCode.className = langMatch ? langMatch[0] : 'language-java';

      fsCode.innerHTML = codeElem.innerHTML;
      if (window.Prism) {
        Prism.highlightElement(fsCode);
      }
    }

    codeOverlay.classList.add('active');
    activeCodeFullscreenBody = fsBody;
    if (activeCodeFullscreenBody) {
      activeCodeFullscreenBody.scrollTop = 0;
    }
  }

  function exitCodeFullscreen() {
    if (codeOverlay) {
      codeOverlay.classList.remove('active');
    }
    activeCodeFullscreenBody = null;
  }

  function scrollCodeFullscreen(direction, delta = 80) {
    if (!activeCodeFullscreenBody) return;
    activeCodeFullscreenBody.scrollBy({
      top: direction * delta,
      behavior: 'smooth'
    });
  }

  function initCodeCards() {
    initCodeFullscreenOverlay();
    const allCodeBlocks = document.querySelectorAll('pre.code-block, .code-container pre, .card pre');
    allCodeBlocks.forEach((pre) => {
      const card = pre.closest('.card') || pre.parentElement;
      const parent = pre.parentElement;

      if (card) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          enterCodeFullscreen(pre);
        });
      }

      if (parent && !parent.querySelector('.btn-code-zoom')) {
        const btnZoom = document.createElement('button');
        btnZoom.className = 'btn-code-zoom';
        btnZoom.setAttribute('title', 'Expandir Código em Tela Cheia (Z / Clique)');
        btnZoom.innerHTML = '⛶ Zoom';
        btnZoom.addEventListener('click', (e) => {
          e.stopPropagation();
          enterCodeFullscreen(pre);
        });

        if (parent.classList.contains('code-container') || parent.classList.contains('card')) {
          parent.style.position = 'relative';
          parent.insertBefore(btnZoom, parent.firstChild);
        } else {
          pre.style.position = 'relative';
          pre.appendChild(btnZoom);
        }
      }
    });
  }

  function initUMLBoxes() {
    document.querySelectorAll('.uml-box').forEach((umlBox) => {
      umlBox.style.cursor = 'zoom-in';
      umlBox.addEventListener('click', (e) => {
        e.stopPropagation();
        const slide = umlBox.closest('.slide');
        if (!slide) return;
        const slideIndex = Array.from(slides).indexOf(slide);
        if (slideIndex === -1) return;

        const blocks = getSlideBlocks(slide);
        const blockIndex = blocks.indexOf(umlBox);
        if (blockIndex !== -1) {
          if (currentSlideIndex === slideIndex && currentSubStep === blockIndex + 1) {
            updateSlide(slideIndex, 0);
          } else {
            updateSlide(slideIndex, blockIndex + 1);
          }
        }
      });
    });
  }

  // Global Keyboard Controls
  // --------------------------------------------------------------------------
  // Keyboard and screen reader access
  // --------------------------------------------------------------------------
  // Only a control reached with Tab keeps Space for itself: after a mouse click
  // the button stays focused, and Space must go on advancing the slides
  let tabbing = false;
  let tabbedControl = null;
  document.addEventListener('keydown', (e) => { if (e.key === 'Tab') tabbing = true; }, true);
  document.addEventListener('mousedown', () => { tabbing = false; tabbedControl = null; }, true);
  document.addEventListener('focusin', (e) => { tabbedControl = tabbing ? e.target : null; });

  // Symbol-only buttons written in decks get a name, unless the author gave one
  const BUTTON_NAMES = {
    'btn-prev': 'Anterior', 'btn-next': 'Próximo', 'btn-help': 'Atalhos do teclado',
    'btn-font-down': 'A- diminuir fonte', 'btn-font-up': 'A+ aumentar fonte'
  };
  Object.entries(BUTTON_NAMES).forEach(([id, name]) => {
    const button = document.getElementById(id);
    if (button && !button.hasAttribute('aria-label')) button.setAttribute('aria-label', name);
  });

  // A dialog takes focus when it opens, keeps Tab inside and gives focus back
  function asDialog(element, label) {
    if (!element) return;
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-modal', 'true');
    element.setAttribute('aria-label', label);
    const controls = () => [...element.querySelectorAll('button, input, a[href], [tabindex="0"]')]
      .filter((control) => control.offsetParent !== null || control.getClientRects().length);
    let open = false;
    let returnTo = null;
    new MutationObserver(() => {
      if (element.classList.contains('active') === open) return;
      open = !open;
      if (open) {
        returnTo = document.activeElement;
        if (!element.contains(returnTo)) controls()[0]?.focus({ preventScroll: true });
      } else {
        if (element.contains(document.activeElement)) document.activeElement.blur();
        if (returnTo && returnTo !== document.body && tabbedControl !== null) returnTo.focus({ preventScroll: true });
        returnTo = null;
      }
    }).observe(element, { attributes: true, attributeFilter: ['class'] });
    element.addEventListener('keydown', (e) => {
      const list = controls();
      if (e.key !== 'Tab' || !list.length) return;
      const step = e.shiftKey ? -1 : 1;
      const next = list[(list.indexOf(document.activeElement) + step + list.length) % list.length];
      e.preventDefault();
      next.focus();
    }, true);
  }
  asDialog(shortcutsOverlay, 'Atalhos do teclado');
  asDialog(gotoOverlay, 'Ir para o slide');
  asDialog(lightboxModal, 'Figura ampliada');
  notesPanel.setAttribute('role', 'region');
  notesPanel.setAttribute('aria-label', 'Notas do apresentador');
  btnCloseNotes?.setAttribute('aria-label', 'Fechar notas');
  btnCloseLightbox?.setAttribute('aria-label', 'Fechar figura');
  document.getElementById('btn-close-modal')?.setAttribute('aria-label', 'Fechar atalhos');
  printControlsOverlay.setAttribute('role', 'region');
  printControlsOverlay.setAttribute('aria-label', 'Modo de impressão');
  themeToast.setAttribute('role', 'status');

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    // Space on a control reached with Tab presses it, as it does anywhere else
    if (e.key === ' ' && e.target === tabbedControl && e.target.matches('button, summary, video')) return;
    // Ctrl, Cmd and Alt combinations belong to the browser. AltGr is only how some layouts type a character
    if ((e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState('AltGraph')) return;

    // Handle Code Fullscreen Mode navigation (Dongle-friendly line/page scrolling)
    if (activeCodeFullscreenBody && codeOverlay && codeOverlay.classList.contains('active')) {
      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          e.preventDefault();
          scrollCodeFullscreen(1, 75);
          return;
        case 'PageDown':
        case ' ':
          e.preventDefault();
          scrollCodeFullscreen(1, 240);
          return;
        case 'ArrowUp':
        case 'ArrowLeft':
          e.preventDefault();
          scrollCodeFullscreen(-1, 75);
          return;
        case 'PageUp':
          e.preventDefault();
          scrollCodeFullscreen(-1, 240);
          return;
        case 'Escape':
        case 'z':
        case 'Z':
          e.preventDefault();
          exitCodeFullscreen();
          return;
        default:
          return;
      }
    }

    // A video in fullscreen takes the keys, like fullscreen code: the deck is not in view
    if (fullscreenVideo()) {
      const leave = () => document.exitFullscreen();
      const actions = {
        ' ': toggleVideo, v: toggleVideo, V: toggleVideo,
        ArrowLeft: () => seekVideo(-VIDEO_SEEK), ArrowRight: () => seekVideo(VIDEO_SEEK),
        PageDown: () => { if (!advanceVideo()) leave(); },
        PageUp: () => { if (!rewindVideo()) leave(); },
        z: leave, Z: leave
      };
      if (actions[e.key]) {
        e.preventDefault();
        actions[e.key]();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case ' ':
      case 'PageDown':
        e.preventDefault();
        nextStep();
        break;

      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        prevStep();
        break;

      case 'Home':
        e.preventDefault();
        updateSlide(0, 0);
        break;

      case 'End':
        e.preventDefault();
        updateSlide(totalSlides - 1, 0);
        break;

      case 'F5':
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFullscreen();
        break;

      case 'z':
      case 'Z':
        e.preventDefault();
        // 1. If code fullscreen overlay is active, close it
        if (codeOverlay && codeOverlay.classList.contains('active')) {
          exitCodeFullscreen();
          return;
        }
        // 2. If figure lightbox modal is active, close it
        if (lightboxModal && lightboxModal.classList.contains('active')) {
          closeImageLightbox();
          return;
        }

        const activeSlide = slides[currentSlideIndex];
        if (!activeSlide) return;

        // 3. Priority A: If a specific block is currently focused in sub-step zoom mode
        const focusedBlock = activeSlide.querySelector('.focused-target');
        if (focusedBlock) {
          if (focusedBlock.tagName === 'VIDEO' || focusedBlock.querySelector('video')) {
            fullscreenCurrentVideo();
            return;
          }
          const focusedImg = focusedBlock.tagName === 'IMG' ? focusedBlock : focusedBlock.querySelector('img');
          if (focusedImg) {
            openImageLightbox(focusedImg.src, focusedImg.alt);
            return;
          }
          const focusedSvg = focusedBlock.tagName.toLowerCase() === 'svg' ? focusedBlock : focusedBlock.querySelector('svg');
          if (focusedSvg && !focusedSvg.closest('.btn-ctrl, .top-bar, .bottom-bar, .shortcuts-modal, .code-fullscreen-modal')) {
            const figcaption = focusedBlock.querySelector('figcaption, .figure-caption');
            const captionText = figcaption ? figcaption.textContent.trim() : '';
            openSvgLightbox(focusedSvg, captionText);
            return;
          }
          const focusedPre = focusedBlock.querySelector('pre') || (focusedBlock.tagName === 'PRE' ? focusedBlock : null);
          if (focusedPre) {
            enterCodeFullscreen(focusedPre);
            return;
          }
        }

        // 4. Priority B: No sub-step focused target, but slide has a figure/image
        const figImg = activeSlide.querySelector('.figure-container img, figure img, img.zoomable, img:not(.logo):not(.icon)');
        if (figImg) {
          openImageLightbox(figImg.src, figImg.alt);
          return;
        }

        // before SVGs: typeset formulas are SVGs too, and would win over the video
        if (slideVideos().length) {
          fullscreenCurrentVideo();
          return;
        }

        const figSvg = activeSlide.querySelector('.figure-container svg, figure svg, svg[viewBox]');
        if (figSvg && !figSvg.closest('.btn-ctrl, .top-bar, .bottom-bar, .shortcuts-modal, .code-fullscreen-modal')) {
          const fig = figSvg.closest('figure, .figure-container');
          const figcaption = fig ? fig.querySelector('figcaption, .figure-caption') : null;
          const captionText = figcaption ? figcaption.textContent.trim() : '';
          openSvgLightbox(figSvg, captionText);
          return;
        }

        // 5. Priority C: Slide has a code block
        const codePre = activeSlide.querySelector('pre');
        if (codePre) {
          enterCodeFullscreen(codePre);
          return;
        }
        break;

      case 'v':
      case 'V':
        if (!currentVideo()) break;
        e.preventDefault();
        toggleVideo();
        break;

      case 'm':
      case 'M':
        e.preventDefault();
        if (lightboxModal && lightboxModal.classList.contains('active')) {
          magnifierEnabled = !magnifierEnabled;
          if (!magnifierEnabled) {
            hideMagnifier();
          }
        }
        break;

      case '.':
        e.preventDefault();
        toggleBlackScreen();
        break;

      case '?':
        e.preventDefault();
        toggleHelpModal();
        break;

      case 'g':
      case 'G':
        e.preventDefault();
        openGoto();
        break;

      case 'p':
      case 'P':
        e.preventDefault();
        togglePrintMode();
        break;

      case 'n':
      case 'N':
        e.preventDefault();
        toggleNotesPanel();
        break;

      case 'l':
      case 'L':
        e.preventDefault();
        toggleLaserPointer();
        break;

      case 'd':
      case 'D':
        e.preventDefault();
        toggleDrawingMode();
        break;

      case 'c':
      case 'C':
        e.preventDefault();
        clearCanvas();
        break;

      case 'k':
      case 'K':
        e.preventDefault();
        cyclePenColor();
        break;

      case 's':
      case 'S':
        e.preventDefault();
        saveScreenshot();
        break;

      case 'a':
      case 'A':
        e.preventDefault();
        cycleAspect();
        break;

      case '+':
      case '=':
        e.preventDefault();
        changeFontScale(FONT_STEP);
        break;

      case '-':
      case '_':
        e.preventDefault();
        changeFontScale(-FONT_STEP);
        break;

      case '0':
        e.preventDefault();
        resetFontScale();
        break;

      case 't':
      case 'T':
        e.preventDefault();
        if (e.shiftKey) {
          cycleTheme();
        } else {
          toggleThemeMode();
        }
        break;

      case 'Escape':
        e.preventDefault();
        if (codeOverlay && codeOverlay.classList.contains('active')) {
          exitCodeFullscreen();
        } else if (lightboxModal && lightboxModal.classList.contains('active')) {
          closeImageLightbox();
        } else if (shortcutsOverlay.classList.contains('active')) {
          shortcutsOverlay.classList.remove('active');
        } else if (notesPanel && notesPanel.classList.contains('active')) {
          notesPanel.classList.remove('active');
        } else if (blackScreenOverlay.classList.contains('active')) {
          blackScreenOverlay.classList.remove('active');
        } else if (document.body.classList.contains('print-mode')) {
          togglePrintMode();
        } else if (document.body.classList.contains('laser-active') || document.body.classList.contains('drawing-mode')) {
          document.body.classList.remove('laser-active', 'drawing-mode');
        } else if (currentSubStep > 0) {
          const activeSlide = slides[currentSlideIndex];
          const videoInView = stepVideo();
          resetSlideZoom(activeSlide);
          currentSubStep = 0;
          leaveVideoStep(videoInView);
        } else if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        break;
    }
  });

  
  // Auto-assign language-javascript to unclassed code blocks & trigger Prism
  function runOfflinePrism() {
    document.querySelectorAll('pre code, .code-block code, .code-container code').forEach((block) => {
      if (!block.className || !block.className.includes('language-')) {
        block.classList.add('language-javascript');
      }
      if (block.parentElement && (!block.parentElement.className || !block.parentElement.className.includes('language-'))) {
        block.parentElement.classList.add('language-javascript');
      }
    });

    if (window.Prism) {
      Prism.highlightAll();
    }
  }

  initCodeCards();
  initUMLBoxes();
  runOfflinePrism();

  // Prevent browser native anchor jumping
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  // Initialize Slide based on URL hash or default to first slide
  function getSlideIndexFromHash() {
    const hash = window.location.hash;
    if (hash) {
      const match = hash.match(/(?:#|\/|slide-?)(\d+)/i);
      if (match) {
        const idx = parseInt(match[1], 10) - 1;
        if (idx >= 0 && idx < totalSlides) return idx;
      }
    }
    return 0;
  }

  updateSlide(getSlideIndexFromHash(), 0);

  window.addEventListener('hashchange', () => {
    const targetIdx = getSlideIndexFromHash();
    if (targetIdx !== currentSlideIndex) {
      updateSlide(targetIdx, 0);
    }
  });
});


/* ==========================================================================
   Prism.js Offline Bundled Syntax Highlighting Engine (JS, C#, C, CLike)
   ========================================================================== */
var _self="undefined"!=typeof window?window:"undefined"!=typeof WorkerGlobalScope&&self instanceof WorkerGlobalScope?self:{},Prism=function(l){var n=/(?:^|\s)lang(?:uage)?-([\w-]+)(?=\s|$)/i,t=0,e={},j={manual:l.Prism&&l.Prism.manual,disableWorkerMessageHandler:l.Prism&&l.Prism.disableWorkerMessageHandler,util:{encode:function e(t){return t instanceof C?new C(t.type,e(t.content),t.alias):Array.isArray(t)?t.map(e):t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\u00a0/g," ")},type:function(e){return Object.prototype.toString.call(e).slice(8,-1)},objId:function(e){return e.__id||Object.defineProperty(e,"__id",{value:++t}),e.__id},clone:function n(e,a){var r,t;switch(a=a||{},j.util.type(e)){case"Object":if(t=j.util.objId(e),a[t])return a[t];for(var s in r={},a[t]=r,e)e.hasOwnProperty(s)&&(r[s]=n(e[s],a));return r;case"Array":return(t=j.util.objId(e),a[t])?a[t]:(r=[],a[t]=r,e.forEach(function(e,t){r[t]=n(e,a)}),r);default:return e}},getLanguage:function(e){for(;e;){var t=n.exec(e.className);if(t)return t[1].toLowerCase();e=e.parentElement}return"none"},setLanguage:function(e,t){e.className=e.className.replace(RegExp(n,"gi"),""),e.classList.add("language-"+t)},currentScript:function(){if("undefined"==typeof document)return null;if("currentScript"in document)return document.currentScript;try{throw new Error}catch(e){var t=(/at [^(\r\n]*\((.*):[^:]+:[^:]+\)$/i.exec(e.stack)||[])[1];if(t){var n,a=document.getElementsByTagName("script");for(n in a)if(a[n].src==t)return a[n]}return null}},isActive:function(e,t,n){for(var a="no-"+t;e;){var r=e.classList;if(r.contains(t))return!0;if(r.contains(a))return!1;e=e.parentElement}return!!n}},languages:{plain:e,plaintext:e,text:e,txt:e,extend:function(e,t){var n,a=j.util.clone(j.languages[e]);for(n in t)a[n]=t[n];return a},insertBefore:function(n,e,t,a){var r,s=(a=a||j.languages)[n],i={};for(r in s)if(s.hasOwnProperty(r)){if(r==e)for(var o in t)t.hasOwnProperty(o)&&(i[o]=t[o]);t.hasOwnProperty(r)||(i[r]=s[r])}var l=a[n];return a[n]=i,j.languages.DFS(j.languages,function(e,t){t===l&&e!=n&&(this[e]=i)}),i},DFS:function e(t,n,a,r){r=r||{};var s,i,o,l=j.util.objId;for(s in t)t.hasOwnProperty(s)&&(n.call(t,s,t[s],a||s),i=t[s],"Object"!==(o=j.util.type(i))||r[l(i)]?"Array"!==o||r[l(i)]||(r[l(i)]=!0,e(i,n,s,r)):(r[l(i)]=!0,e(i,n,null,r)))}},plugins:{},highlightAll:function(e,t){j.highlightAllUnder(document,e,t)},highlightAllUnder:function(e,t,n){var a={callback:n,container:e,selector:'code[class*="language-"], [class*="language-"] code, code[class*="lang-"], [class*="lang-"] code'};j.hooks.run("before-highlightall",a),a.elements=Array.prototype.slice.apply(a.container.querySelectorAll(a.selector)),j.hooks.run("before-all-elements-highlight",a);for(var r,s=0;r=a.elements[s++];)j.highlightElement(r,!0===t,a.callback)},highlightElement:function(e,t,n){var a=j.util.getLanguage(e),r=j.languages[a],s=(j.util.setLanguage(e,a),e.parentElement);s&&"pre"===s.nodeName.toLowerCase()&&j.util.setLanguage(s,a);var i={element:e,language:a,grammar:r,code:e.textContent};function o(e){i.highlightedCode=e,j.hooks.run("before-insert",i),i.element.innerHTML=i.highlightedCode,j.hooks.run("after-highlight",i),j.hooks.run("complete",i),n&&n.call(i.element)}if(j.hooks.run("before-sanity-check",i),(s=i.element.parentElement)&&"pre"===s.nodeName.toLowerCase()&&!s.hasAttribute("tabindex")&&s.setAttribute("tabindex","0"),!i.code)return j.hooks.run("complete",i),void(n&&n.call(i.element));j.hooks.run("before-highlight",i),i.grammar?t&&l.Worker?((a=new Worker(j.filename)).onmessage=function(e){o(e.data)},a.postMessage(JSON.stringify({language:i.language,code:i.code,immediateClose:!0}))):o(j.highlight(i.code,i.grammar,i.language)):o(j.util.encode(i.code))},highlight:function(e,t,n){e={code:e,grammar:t,language:n};if(j.hooks.run("before-tokenize",e),e.grammar)return e.tokens=j.tokenize(e.code,e.grammar),j.hooks.run("after-tokenize",e),C.stringify(j.util.encode(e.tokens),e.language);throw new Error('The language "'+e.language+'" has no grammar.')},tokenize:function(e,t){var n=t.rest;if(n){for(var a in n)t[a]=n[a];delete t.rest}for(var r=new u,s=(z(r,r.head,e),!function e(t,n,a,r,s,i){for(var o in a)if(a.hasOwnProperty(o)&&a[o]){var l=a[o];l=Array.isArray(l)?l:[l];for(var u=0;u<l.length;++u){if(i&&i.cause==o+","+u)return;for(var g,c=l[u],d=c.inside,p=!!c.lookbehind,m=!!c.greedy,h=c.alias,f=(m&&!c.pattern.global&&(g=c.pattern.toString().match(/[imsuy]*$/)[0],c.pattern=RegExp(c.pattern.source,g+"g")),c.pattern||c),b=r.next,y=s;b!==n.tail&&!(i&&y>=i.reach);y+=b.value.length,b=b.next){var v=b.value;if(n.length>t.length)return;if(!(v instanceof C)){var F,x=1;if(m){if(!(F=L(f,y,t,p))||F.index>=t.length)break;var k=F.index,w=F.index+F[0].length,A=y;for(A+=b.value.length;A<=k;)b=b.next,A+=b.value.length;if(A-=b.value.length,y=A,b.value instanceof C)continue;for(var P=b;P!==n.tail&&(A<w||"string"==typeof P.value);P=P.next)x++,A+=P.value.length;x--,v=t.slice(y,A),F.index-=y}else if(!(F=L(f,0,v,p)))continue;var k=F.index,$=F[0],S=v.slice(0,k),E=v.slice(k+$.length),v=y+v.length,_=(i&&v>i.reach&&(i.reach=v),b.prev),S=(S&&(_=z(n,_,S),y+=S.length),O(n,_,x),new C(o,d?j.tokenize($,d):$,h,$));b=z(n,_,S),E&&z(n,b,E),1<x&&($={cause:o+","+u,reach:v},e(t,n,a,b.prev,y,$),i&&$.reach>i.reach&&(i.reach=$.reach))}}}}}(e,r,t,r.head,0),r),i=[],o=s.head.next;o!==s.tail;)i.push(o.value),o=o.next;return i},hooks:{all:{},add:function(e,t){var n=j.hooks.all;n[e]=n[e]||[],n[e].push(t)},run:function(e,t){var n=j.hooks.all[e];if(n&&n.length)for(var a,r=0;a=n[r++];)a(t)}},Token:C};function C(e,t,n,a){this.type=e,this.content=t,this.alias=n,this.length=0|(a||"").length}function L(e,t,n,a){e.lastIndex=t;t=e.exec(n);return t&&a&&t[1]&&(e=t[1].length,t.index+=e,t[0]=t[0].slice(e)),t}function u(){var e={value:null,prev:null,next:null},t={value:null,prev:e,next:null};e.next=t,this.head=e,this.tail=t,this.length=0}function z(e,t,n){var a=t.next,n={value:n,prev:t,next:a};return t.next=n,a.prev=n,e.length++,n}function O(e,t,n){for(var a=t.next,r=0;r<n&&a!==e.tail;r++)a=a.next;(t.next=a).prev=t,e.length-=r}if(l.Prism=j,C.stringify=function t(e,n){if("string"==typeof e)return e;var a;if(Array.isArray(e))return a="",e.forEach(function(e){a+=t(e,n)}),a;var r,s={type:e.type,content:t(e.content,n),tag:"span",classes:["token",e.type],attributes:{},language:n},e=e.alias,i=(e&&(Array.isArray(e)?Array.prototype.push.apply(s.classes,e):s.classes.push(e)),j.hooks.run("wrap",s),"");for(r in s.attributes)i+=" "+r+'="'+(s.attributes[r]||"").replace(/"/g,"&quot;")+'"';return"<"+s.tag+' class="'+s.classes.join(" ")+'"'+i+">"+s.content+"</"+s.tag+">"},!l.document)return l.addEventListener&&(j.disableWorkerMessageHandler||l.addEventListener("message",function(e){var e=JSON.parse(e.data),t=e.language,n=e.code,e=e.immediateClose;l.postMessage(j.highlight(n,j.languages[t],t)),e&&l.close()},!1)),j;var a,e=j.util.currentScript();function r(){j.manual||j.highlightAll()}return e&&(j.filename=e.src,e.hasAttribute("data-manual")&&(j.manual=!0)),j.manual||("loading"===(a=document.readyState)||"interactive"===a&&e&&e.defer?document.addEventListener("DOMContentLoaded",r):window.requestAnimationFrame?window.requestAnimationFrame(r):window.setTimeout(r,16)),j}(_self);"undefined"!=typeof module&&module.exports&&(module.exports=Prism),"undefined"!=typeof global&&(global.Prism=Prism),Prism.languages.markup={comment:{pattern:/<!--(?:(?!<!--)[\s\S])*?-->/,greedy:!0},prolog:{pattern:/<\?[\s\S]+?\?>/,greedy:!0},doctype:{pattern:/<!DOCTYPE(?:[^>"'[\]]|"[^"]*"|'[^']*')+(?:\[(?:[^<"'\]]|"[^"]*"|'[^']*'|<(?!!--)|<!--(?:[^-]|-(?!->))*-->)*\]\s*)?>/i,greedy:!0,inside:{"internal-subset":{pattern:/(^[^\[]*\[)[\s\S]+(?=\]>$)/,lookbehind:!0,greedy:!0,inside:null},string:{pattern:/"[^"]*"|'[^']*'/,greedy:!0},punctuation:/^<!|>$|[[\]]/,"doctype-tag":/^DOCTYPE/i,name:/[^\s<>'"]+/}},cdata:{pattern:/<!\[CDATA\[[\s\S]*?\]\]>/i,greedy:!0},tag:{pattern:/<\/?(?!\d)[^\s>\/=$<%]+(?:\s(?:\s*[^\s>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+(?=[\s>]))|(?=[\s/>])))+)?\s*\/?>/,greedy:!0,inside:{tag:{pattern:/^<\/?[^\s>\/]+/,inside:{punctuation:/^<\/?/,namespace:/^[^\s>\/:]+:/}},"special-attr":[],"attr-value":{pattern:/=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+)/,inside:{punctuation:[{pattern:/^=/,alias:"attr-equals"},{pattern:/^(\s*)["']|["']$/,lookbehind:!0}]}},punctuation:/\/?>/,"attr-name":{pattern:/[^\s>\/]+/,inside:{namespace:/^[^\s>\/:]+:/}}}},entity:[{pattern:/&[\da-z]{1,8};/i,alias:"named-entity"},/&#x?[\da-f]{1,8};/i]},Prism.languages.markup.tag.inside["attr-value"].inside.entity=Prism.languages.markup.entity,Prism.languages.markup.doctype.inside["internal-subset"].inside=Prism.languages.markup,Prism.hooks.add("wrap",function(e){"entity"===e.type&&(e.attributes.title=e.content.replace(/&amp;/,"&"))}),Object.defineProperty(Prism.languages.markup.tag,"addInlined",{value:function(e,t){var n={},n=(n["language-"+t]={pattern:/(^<!\[CDATA\[)[\s\S]+?(?=\]\]>$)/i,lookbehind:!0,inside:Prism.languages[t]},n.cdata=/^<!\[CDATA\[|\]\]>$/i,{"included-cdata":{pattern:/<!\[CDATA\[[\s\S]*?\]\]>/i,inside:n}}),t=(n["language-"+t]={pattern:/[\s\S]+/,inside:Prism.languages[t]},{});t[e]={pattern:RegExp(/(<__[^>]*>)(?:<!\[CDATA\[(?:[^\]]|\](?!\]>))*\]\]>|(?!<!\[CDATA\[)[\s\S])*?(?=<\/__>)/.source.replace(/__/g,function(){return e}),"i"),lookbehind:!0,greedy:!0,inside:n},Prism.languages.insertBefore("markup","cdata",t)}}),Object.defineProperty(Prism.languages.markup.tag,"addAttribute",{value:function(e,t){Prism.languages.markup.tag.inside["special-attr"].push({pattern:RegExp(/(^|["'\s])/.source+"(?:"+e+")"+/\s*=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+(?=[\s>]))/.source,"i"),lookbehind:!0,inside:{"attr-name":/^[^\s=]+/,"attr-value":{pattern:/=[\s\S]+/,inside:{value:{pattern:/(^=\s*(["']|(?!["'])))\S[\s\S]*(?=\2$)/,lookbehind:!0,alias:[t,"language-"+t],inside:Prism.languages[t]},punctuation:[{pattern:/^=/,alias:"attr-equals"},/"|'/]}}}})}}),Prism.languages.html=Prism.languages.markup,Prism.languages.mathml=Prism.languages.markup,Prism.languages.svg=Prism.languages.markup,Prism.languages.xml=Prism.languages.extend("markup",{}),Prism.languages.ssml=Prism.languages.xml,Prism.languages.atom=Prism.languages.xml,Prism.languages.rss=Prism.languages.xml,function(e){var t=/(?:"(?:\\(?:\r\n|[\s\S])|[^"\\\r\n])*"|'(?:\\(?:\r\n|[\s\S])|[^'\\\r\n])*')/,t=(e.languages.css={comment:/\/\*[\s\S]*?\*\//,atrule:{pattern:RegExp("@[\\w-](?:"+/[^;{\s"']|\s+(?!\s)/.source+"|"+t.source+")*?"+/(?:;|(?=\s*\{))/.source),inside:{rule:/^@[\w-]+/,"selector-function-argument":{pattern:/(\bselector\s*\(\s*(?![\s)]))(?:[^()\s]|\s+(?![\s)])|\((?:[^()]|\([^()]*\))*\))+(?=\s*\))/,lookbehind:!0,alias:"selector"},keyword:{pattern:/(^|[^\w-])(?:and|not|only|or)(?![\w-])/,lookbehind:!0}}},url:{pattern:RegExp("\\burl\\((?:"+t.source+"|"+/(?:[^\\\r\n()"']|\\[\s\S])*/.source+")\\)","i"),greedy:!0,inside:{function:/^url/i,punctuation:/^\(|\)$/,string:{pattern:RegExp("^"+t.source+"$"),alias:"url"}}},selector:{pattern:RegExp("(^|[{}\\s])[^{}\\s](?:[^{};\"'\\s]|\\s+(?![\\s{])|"+t.source+")*(?=\\s*\\{)"),lookbehind:!0},string:{pattern:t,greedy:!0},property:{pattern:/(^|[^-\w\xA0-\uFFFF])(?!\s)[-_a-z\xA0-\uFFFF](?:(?!\s)[-\w\xA0-\uFFFF])*(?=\s*:)/i,lookbehind:!0},important:/!important\b/i,function:{pattern:/(^|[^-a-z0-9])[-a-z0-9]+(?=\()/i,lookbehind:!0},punctuation:/[(){};:,]/},e.languages.css.atrule.inside.rest=e.languages.css,e.languages.markup);t&&(t.tag.addInlined("style","css"),t.tag.addAttribute("style","css"))}(Prism),Prism.languages.clike={comment:[{pattern:/(^|[^\\])\/\*[\s\S]*?(?:\*\/|$)/,lookbehind:!0,greedy:!0},{pattern:/(^|[^\\:])\/\/.*/,lookbehind:!0,greedy:!0}],string:{pattern:/(["'])(?:\\(?:\r\n|[\s\S])|(?!\1)[^\\\r\n])*\1/,greedy:!0},"class-name":{pattern:/(\b(?:class|extends|implements|instanceof|interface|new|trait)\s+|\bcatch\s+\()[\w.\\]+/i,lookbehind:!0,inside:{punctuation:/[.\\]/}},keyword:/\b(?:break|catch|continue|do|else|finally|for|function|if|in|instanceof|new|null|return|throw|try|while)\b/,boolean:/\b(?:false|true)\b/,function:/\b\w+(?=\()/,number:/\b0x[\da-f]+\b|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:e[+-]?\d+)?/i,operator:/[<>]=?|[!=]=?=?|--?|\+\+?|&&?|\|\|?|[?*/~^%]/,punctuation:/[{}[\];(),.:]/},Prism.languages.javascript=Prism.languages.extend("clike",{"class-name":[Prism.languages.clike["class-name"],{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$A-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\.(?:constructor|prototype))/,lookbehind:!0}],keyword:[{pattern:/((?:^|\})\s*)catch\b/,lookbehind:!0},{pattern:/(^|[^.]|\.\.\.\s*)\b(?:as|assert(?=\s*\{)|async(?=\s*(?:function\b|\(|[$\w\xA0-\uFFFF]|$))|await|break|case|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally(?=\s*(?:\{|$))|for|from(?=\s*(?:['"]|$))|function|(?:get|set)(?=\s*(?:[#\[$\w\xA0-\uFFFF]|$))|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)\b/,lookbehind:!0}],function:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*(?:\.\s*(?:apply|bind|call)\s*)?\()/,number:{pattern:RegExp(/(^|[^\w$])/.source+"(?:"+/NaN|Infinity/.source+"|"+/0[bB][01]+(?:_[01]+)*n?/.source+"|"+/0[oO][0-7]+(?:_[0-7]+)*n?/.source+"|"+/0[xX][\dA-Fa-f]+(?:_[\dA-Fa-f]+)*n?/.source+"|"+/\d+(?:_\d+)*n/.source+"|"+/(?:\d+(?:_\d+)*(?:\.(?:\d+(?:_\d+)*)?)?|\.\d+(?:_\d+)*)(?:[Ee][+-]?\d+(?:_\d+)*)?/.source+")"+/(?![\w$])/.source),lookbehind:!0},operator:/--|\+\+|\*\*=?|=>|&&=?|\|\|=?|[!=]==|<<=?|>>>?=?|[-+*/%&|^!=<>]=?|\.{3}|\?\?=?|\?\.?|[~:]/}),Prism.languages.javascript["class-name"][0].pattern=/(\b(?:class|extends|implements|instanceof|interface|new)\s+)[\w.\\]+/,Prism.languages.insertBefore("javascript","keyword",{regex:{pattern:RegExp(/((?:^|[^$\w\xA0-\uFFFF."'\])\s]|\b(?:return|yield))\s*)/.source+/\//.source+"(?:"+/(?:\[(?:[^\]\\\r\n]|\\.)*\]|\\.|[^/\\\[\r\n])+\/[dgimyus]{0,7}/.source+"|"+/(?:\[(?:[^[\]\\\r\n]|\\.|\[(?:[^[\]\\\r\n]|\\.|\[(?:[^[\]\\\r\n]|\\.)*\])*\])*\]|\\.|[^/\\\[\r\n])+\/[dgimyus]{0,7}v[dgimyus]{0,7}/.source+")"+/(?=(?:\s|\/\*(?:[^*]|\*(?!\/))*\*\/)*(?:$|[\r\n,.;:})\]]|\/\/))/.source),lookbehind:!0,greedy:!0,inside:{"regex-source":{pattern:/^(\/)[\s\S]+(?=\/[a-z]*$)/,lookbehind:!0,alias:"language-regex",inside:Prism.languages.regex},"regex-delimiter":/^\/|\/$/,"regex-flags":/^[a-z]+$/}},"function-variable":{pattern:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*[=:]\s*(?:async\s*)?(?:\bfunction\b|(?:\((?:[^()]|\([^()]*\))*\)|(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)\s*=>))/,alias:"function"},parameter:[{pattern:/(function(?:\s+(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)?\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\))/,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$a-z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*=>)/i,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/(\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*=>)/,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/((?:\b|\s|^)(?!(?:as|async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|set|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)(?![$\w\xA0-\uFFFF]))(?:(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*\s*)\(\s*|\]\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*\{)/,lookbehind:!0,inside:Prism.languages.javascript}],constant:/\b[A-Z](?:[A-Z_]|\dx?)*\b/}),Prism.languages.insertBefore("javascript","string",{hashbang:{pattern:/^#!.*/,greedy:!0,alias:"comment"},"template-string":{pattern:/`(?:\\[\s\S]|\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}|(?!\$\{)[^\\`])*`/,greedy:!0,inside:{"template-punctuation":{pattern:/^`|`$/,alias:"string"},interpolation:{pattern:/((?:^|[^\\])(?:\\{2})*)\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}/,lookbehind:!0,inside:{"interpolation-punctuation":{pattern:/^\$\{|\}$/,alias:"punctuation"},rest:Prism.languages.javascript}},string:/[\s\S]+/}},"string-property":{pattern:/((?:^|[,{])[ \t]*)(["'])(?:\\(?:\r\n|[\s\S])|(?!\2)[^\\\r\n])*\2(?=\s*:)/m,lookbehind:!0,greedy:!0,alias:"property"}}),Prism.languages.insertBefore("javascript","operator",{"literal-property":{pattern:/((?:^|[,{])[ \t]*)(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*:)/m,lookbehind:!0,alias:"property"}}),Prism.languages.markup&&(Prism.languages.markup.tag.addInlined("script","javascript"),Prism.languages.markup.tag.addAttribute(/on(?:abort|blur|change|click|composition(?:end|start|update)|dblclick|error|focus(?:in|out)?|key(?:down|up)|load|mouse(?:down|enter|leave|move|out|over|up)|reset|resize|scroll|select|slotchange|submit|unload|wheel)/.source,"javascript")),Prism.languages.js=Prism.languages.javascript,function(){var l,u,g,c,e;void 0!==Prism&&"undefined"!=typeof document&&(Element.prototype.matches||(Element.prototype.matches=Element.prototype.msMatchesSelector||Element.prototype.webkitMatchesSelector),l={js:"javascript",py:"python",rb:"ruby",ps1:"powershell",psm1:"powershell",sh:"bash",bat:"batch",h:"c",tex:"latex"},c="pre[data-src]:not(["+(u="data-src-status")+'="loaded"]):not(['+u+'="'+(g="loading")+'"])',Prism.hooks.add("before-highlightall",function(e){e.selector+=", "+c}),Prism.hooks.add("before-sanity-check",function(e){var r,t,n,a,s,i,o=e.element;o.matches(c)&&(e.code="",o.setAttribute(u,g),(r=o.appendChild(document.createElement("CODE"))).textContent="Loading…",t=o.getAttribute("data-src"),"none"===(e=e.language)&&(n=(/\.(\w+)$/.exec(t)||[,"none"])[1],e=l[n]||n),Prism.util.setLanguage(r,e),Prism.util.setLanguage(o,e),(n=Prism.plugins.autoloader)&&n.loadLanguages(e),n=t,a=function(e){o.setAttribute(u,"loaded");var t,n,a=function(e){var t,n;if(e=/^\s*(\d+)\s*(?:(,)\s*(?:(\d+)\s*)?)?$/.exec(e||""))return t=Number(e[1]),n=e[2],e=e[3],n?e?[t,Number(e)]:[t,void 0]:[t,t]}(o.getAttribute("data-range"));a&&(t=e.split(/\r\n?|\n/g),n=a[0],a=null==a[1]?t.length:a[1],n<0&&(n+=t.length),n=Math.max(0,Math.min(n-1,t.length)),a<0&&(a+=t.length),a=Math.max(0,Math.min(a,t.length)),e=t.slice(n,a).join("\n"),o.hasAttribute("data-start")||o.setAttribute("data-start",String(n+1))),r.textContent=e,Prism.highlightElement(r)},s=function(e){o.setAttribute(u,"failed"),r.textContent=e},(i=new XMLHttpRequest).open("GET",n,!0),i.onreadystatechange=function(){4==i.readyState&&(i.status<400&&i.responseText?a(i.responseText):400<=i.status?s("✖ Error "+i.status+" while fetching file: "+i.statusText):s("✖ Error: File does not exist or is empty"))},i.send(null))}),e=!(Prism.plugins.fileHighlight={highlight:function(e){for(var t,n=(e||document).querySelectorAll(c),a=0;t=n[a++];)Prism.highlightElement(t)}}),Prism.fileHighlight=function(){e||(console.warn("Prism.fileHighlight is deprecated. Use `Prism.plugins.fileHighlight.highlight` instead."),e=!0),Prism.plugins.fileHighlight.highlight.apply(this,arguments)})}();
Prism.languages.clike={comment:[{pattern:/(^|[^\\])\/\*[\s\S]*?(?:\*\/|$)/,lookbehind:!0,greedy:!0},{pattern:/(^|[^\\:])\/\/.*/,lookbehind:!0,greedy:!0}],string:{pattern:/(["'])(?:\\(?:\r\n|[\s\S])|(?!\1)[^\\\r\n])*\1/,greedy:!0},"class-name":{pattern:/(\b(?:class|extends|implements|instanceof|interface|new|trait)\s+|\bcatch\s+\()[\w.\\]+/i,lookbehind:!0,inside:{punctuation:/[.\\]/}},keyword:/\b(?:break|catch|continue|do|else|finally|for|function|if|in|instanceof|new|null|return|throw|try|while)\b/,boolean:/\b(?:false|true)\b/,function:/\b\w+(?=\()/,number:/\b0x[\da-f]+\b|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:e[+-]?\d+)?/i,operator:/[<>]=?|[!=]=?=?|--?|\+\+?|&&?|\|\|?|[?*/~^%]/,punctuation:/[{}[\];(),.:]/};
Prism.languages.javascript=Prism.languages.extend("clike",{"class-name":[Prism.languages.clike["class-name"],{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$A-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\.(?:constructor|prototype))/,lookbehind:!0}],keyword:[{pattern:/((?:^|\})\s*)catch\b/,lookbehind:!0},{pattern:/(^|[^.]|\.\.\.\s*)\b(?:as|assert(?=\s*\{)|async(?=\s*(?:function\b|\(|[$\w\xA0-\uFFFF]|$))|await|break|case|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally(?=\s*(?:\{|$))|for|from(?=\s*(?:['"]|$))|function|(?:get|set)(?=\s*(?:[#\[$\w\xA0-\uFFFF]|$))|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)\b/,lookbehind:!0}],function:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*(?:\.\s*(?:apply|bind|call)\s*)?\()/,number:{pattern:RegExp("(^|[^\\w$])(?:NaN|Infinity|0[bB][01]+(?:_[01]+)*n?|0[oO][0-7]+(?:_[0-7]+)*n?|0[xX][\\dA-Fa-f]+(?:_[\\dA-Fa-f]+)*n?|\\d+(?:_\\d+)*n|(?:\\d+(?:_\\d+)*(?:\\.(?:\\d+(?:_\\d+)*)?)?|\\.\\d+(?:_\\d+)*)(?:[Ee][+-]?\\d+(?:_\\d+)*)?)(?![\\w$])"),lookbehind:!0},operator:/--|\+\+|\*\*=?|=>|&&=?|\|\|=?|[!=]==|<<=?|>>>?=?|[-+*/%&|^!=<>]=?|\.{3}|\?\?=?|\?\.?|[~:]/}),Prism.languages.javascript["class-name"][0].pattern=/(\b(?:class|extends|implements|instanceof|interface|new)\s+)[\w.\\]+/,Prism.languages.insertBefore("javascript","keyword",{regex:{pattern:RegExp("((?:^|[^$\\w\\xA0-\\uFFFF.\"'\\])\\s]|\\b(?:return|yield))\\s*)/(?:(?:\\[(?:[^\\]\\\\\r\n]|\\\\.)*\\]|\\\\.|[^/\\\\\\[\r\n])+/[dgimyus]{0,7}|(?:\\[(?:[^[\\]\\\\\r\n]|\\\\.|\\[(?:[^[\\]\\\\\r\n]|\\\\.|\\[(?:[^[\\]\\\\\r\n]|\\\\.)*\\])*\\])*\\]|\\\\.|[^/\\\\\\[\r\n])+/[dgimyus]{0,7}v[dgimyus]{0,7})(?=(?:\\s|/\\*(?:[^*]|\\*(?!/))*\\*/)*(?:$|[\r\n,.;:})\\]]|//))"),lookbehind:!0,greedy:!0,inside:{"regex-source":{pattern:/^(\/)[\s\S]+(?=\/[a-z]*$)/,lookbehind:!0,alias:"language-regex",inside:Prism.languages.regex},"regex-delimiter":/^\/|\/$/,"regex-flags":/^[a-z]+$/}},"function-variable":{pattern:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*[=:]\s*(?:async\s*)?(?:\bfunction\b|(?:\((?:[^()]|\([^()]*\))*\)|(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)\s*=>))/,alias:"function"},parameter:[{pattern:/(function(?:\s+(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)?\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\))/,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$a-z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*=>)/i,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/(\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*=>)/,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/((?:\b|\s|^)(?!(?:as|async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|set|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)(?![$\w\xA0-\uFFFF]))(?:(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*\s*)\(\s*|\]\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*\{)/,lookbehind:!0,inside:Prism.languages.javascript}],constant:/\b[A-Z](?:[A-Z_]|\dx?)*\b/}),Prism.languages.insertBefore("javascript","string",{hashbang:{pattern:/^#!.*/,greedy:!0,alias:"comment"},"template-string":{pattern:/`(?:\\[\s\S]|\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}|(?!\$\{)[^\\`])*`/,greedy:!0,inside:{"template-punctuation":{pattern:/^`|`$/,alias:"string"},interpolation:{pattern:/((?:^|[^\\])(?:\\{2})*)\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}/,lookbehind:!0,inside:{"interpolation-punctuation":{pattern:/^\$\{|\}$/,alias:"punctuation"},rest:Prism.languages.javascript}},string:/[\s\S]+/}},"string-property":{pattern:/((?:^|[,{])[ \t]*)(["'])(?:\\(?:\r\n|[\s\S])|(?!\2)[^\\\r\n])*\2(?=\s*:)/m,lookbehind:!0,greedy:!0,alias:"property"}}),Prism.languages.insertBefore("javascript","operator",{"literal-property":{pattern:/((?:^|[,{])[ \t]*)(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*:)/m,lookbehind:!0,alias:"property"}}),Prism.languages.markup&&(Prism.languages.markup.tag.addInlined("script","javascript"),Prism.languages.markup.tag.addAttribute("on(?:abort|blur|change|click|composition(?:end|start|update)|dblclick|error|focus(?:in|out)?|key(?:down|up)|load|mouse(?:down|enter|leave|move|out|over|up)|reset|resize|scroll|select|slotchange|submit|unload|wheel)","javascript")),Prism.languages.js=Prism.languages.javascript;
Prism.languages.c=Prism.languages.extend("clike",{comment:{pattern:/\/\/(?:[^\r\n\\]|\\(?:\r\n?|\n|(?![\r\n])))*|\/\*[\s\S]*?(?:\*\/|$)/,greedy:!0},string:{pattern:/"(?:\\(?:\r\n|[\s\S])|[^"\\\r\n])*"/,greedy:!0},"class-name":{pattern:/(\b(?:enum|struct)\s+(?:__attribute__\s*\(\([\s\S]*?\)\)\s*)?)\w+|\b[a-z]\w*_t\b/,lookbehind:!0},keyword:/\b(?:_Alignas|_Alignof|_Atomic|_Bool|_Complex|_Generic|_Imaginary|_Noreturn|_Static_assert|_Thread_local|__attribute__|asm|auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|return|short|signed|sizeof|static|struct|switch|typedef|typeof|union|unsigned|void|volatile|while)\b/,function:/\b[a-z_]\w*(?=\s*\()/i,number:/(?:\b0x(?:[\da-f]+(?:\.[\da-f]*)?|\.[\da-f]+)(?:p[+-]?\d+)?|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:e[+-]?\d+)?)[ful]{0,4}/i,operator:/>>=?|<<=?|->|([-+&|:])\1|[?:~]|[-+*/%&|^!=<>]=?/}),Prism.languages.insertBefore("c","string",{char:{pattern:/'(?:\\(?:\r\n|[\s\S])|[^'\\\r\n]){0,32}'/,greedy:!0}}),Prism.languages.insertBefore("c","string",{macro:{pattern:/(^[\t ]*)#\s*[a-z](?:[^\r\n\\/]|\/(?!\*)|\/\*(?:[^*]|\*(?!\/))*\*\/|\\(?:\r\n|[\s\S]))*/im,lookbehind:!0,greedy:!0,alias:"property",inside:{string:[{pattern:/^(#\s*include\s*)<[^>]+>/,lookbehind:!0},Prism.languages.c.string],char:Prism.languages.c.char,comment:Prism.languages.c.comment,"macro-name":[{pattern:/(^#\s*define\s+)\w+\b(?!\()/i,lookbehind:!0},{pattern:/(^#\s*define\s+)\w+\b(?=\()/i,lookbehind:!0,alias:"function"}],directive:{pattern:/^(#\s*)[a-z]+/,lookbehind:!0,alias:"keyword"},"directive-hash":/^#/,punctuation:/##|\\(?=[\r\n])/,expression:{pattern:/\S[\s\S]*/,inside:Prism.languages.c}}}}),Prism.languages.insertBefore("c","function",{constant:/\b(?:EOF|NULL|SEEK_CUR|SEEK_END|SEEK_SET|__DATE__|__FILE__|__LINE__|__TIMESTAMP__|__TIME__|__func__|stderr|stdin|stdout)\b/}),delete Prism.languages.c.boolean;
Prism.languages.java=Prism.languages.extend("clike",{"class-name":[Prism.languages.clike["class-name"],{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$A-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\.(?:class))/,lookbehind:!0}],keyword:/\b(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|exports|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|module|native|new|non-sealed|null|open|opens|package|permits|private|protected|provides|public|record|requires|return|sealed|short|static|strictfp|super|switch|synchronized|this|throw|throws|to|transient|transitive|try|uses|var|void|volatile|while|with|yield)\b/,number:/\b0b[01][01_]*L?\b|\b0x(?:\.[\da-f_p+-]+|[\da-f_]+(?:\.[\da-f_]+)?(?:p[+-]?\d+)?)[dfl]?\b|(?:\b\d[\d_]*(?:\.[\d_]+)?|\B\.\d[\d_]*)(?:e[+-]?\d[\d_]*)?[dfl]?/i,operator:{pattern:/(^|[^.])(?:<<=?|>>>?=?|->|--|\+\+|&&|\|\||::|[?:~]|[-+*/%&|^!=<>]=?)/m,lookbehind:!0}});

Prism.languages.csharp = Prism.languages.extend("clike", {
  keyword: /\b(?:abstract|as|async|await|base|bool|break|byte|case|catch|char|checked|class|const|continue|decimal|default|delegate|do|double|dynamic|else|enum|event|explicit|extern|false|finally|fixed|float|for|foreach|goto|if|implicit|in|int|interface|internal|is|lock|long|namespace|new|null|object|operator|out|override|params|private|protected|public|readonly|ref|return|sbyte|sealed|short|sizeof|stackalloc|static|string|struct|switch|this|throw|true|try|typeof|uint|ulong|unchecked|unsafe|ushort|using|virtual|void|volatile|while|yield|record|init|nint|nuint|scoped)\b/,
  string: [
    { pattern: /@"[^"]*"/, greedy: true },
    { pattern: /\$@"(?:""|[^"])*"/, greedy: true },
    { pattern: /\$?"(?:\\.|[^\\"\r\n])*"/, greedy: true }
  ],
  "class-name": [
    { pattern: /\b[A-Z]\w*(?:\s*<[\w\s,<>]+>)?(?=\s+\w+)/, inside: { punctuation: /[<>,]/ } },
    { pattern: /(\b(?:class|interface|struct|record|enum|new|is|as)\s+)[A-Z]\w*(?:\s*<[\w\s,<>]+>)?/, lookbehind: true, inside: { punctuation: /[<>,]/ } },
    { pattern: /((?:public|private|protected|internal|static|readonly|virtual|override|async)\s+)[A-Z]\w*(?:\s*<[\w\s,<>]+>)?/, lookbehind: true, inside: { punctuation: /[<>,]/ } }
  ],
  number: /\b0x[\da-f]+(?:\.[\da-f]+)?(?:p[+-]?\d+)?\b|\b\d+(?:\.\d+)?(?:e[+-]?\d+)?[fuldsm]?\b/i
});
Prism.languages.cs = Prism.languages.csharp;
Prism.languages.dotnet = Prism.languages.csharp;

Prism.languages.python = {
  comment: { pattern: /(^|[^\\])#.*/, lookbehind: true, greedy: true },
  "string-interpolation": {
    pattern: /(?:f|fr|rf)(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^\\"\r\n])*"|'(?:\\.|[^\\'\r\n])*')/i,
    greedy: true,
    inside: {
      interpolation: {
        pattern: /((?:^|[^{])(?:\{\{)*)\{(?!\{)(?:[^{}]|\{(?!\{)(?:[^{}]|\{[^}]*\})*\})+\}/,
        lookbehind: true,
        inside: {
          "interpolation-punctuation": { pattern: /^\{|\}$/, alias: "punctuation" },
          rest: null
        }
      },
      string: /[\s\S]+/
    }
  },
  "triple-quoted-string": {
    pattern: /(?:[rub]|rb|br)?(?:"""[\s\S]*?"""|'''[\s\S]*?''')/i,
    greedy: true,
    alias: "string"
  },
  string: {
    pattern: /(?:[rub]|rb|br)?(?:"(?:\\.|[^\\"\r\n])*"|'(?:\\.|[^\\'\r\n])*')/i,
    greedy: true
  },
  function: {
    pattern: /((?:def|async def)\s+)[a-zA-Z_]\w*(?=\s*\()/i,
    lookbehind: true
  },
  "class-name": {
    pattern: /(\bclass\s+)[a-zA-Z_]\w*/i,
    lookbehind: true
  },
  decorator: {
    pattern: /(^\s*)@\w+(?:\.\w+)*/im,
    lookbehind: true,
    alias: "annotation",
    inside: { punctuation: /\./ }
  },
  keyword: /\b(?:and|as|assert|async|await|break|case|class|continue|def|del|elif|else|except|exec|finally|for|from|global|if|import|in|is|lambda|match|nonlocal|not|or|pass|print|raise|return|try|while|with|yield)\b/,
  builtin: /\b(?:__import__|abs|all|any|apply|ascii|basestring|bin|bool|buffer|bytearray|bytes|callable|chr|classmethod|cmp|coerce|compile|complex|delattr|dict|dir|divmod|enumerate|eval|execfile|file|filter|float|format|frozenset|getattr|globals|hasattr|hash|help|hex|id|input|int|intern|isinstance|issubclass|iter|len|list|locals|long|map|max|memoryview|min|next|object|oct|open|ord|pow|property|range|raw_input|reduce|reload|repr|reversed|round|set|setattr|slice|sorted|staticmethod|str|sum|super|tuple|type|unichr|unicode|vars|xrange|zip)\b/,
  boolean: /\b(?:False|None|True)\b/,
  number: /\b0(?:b(?:_?[01])+|o(?:_?[0-7])+|x(?:_?[a-f0-9])+)\b|(?:\b\d+(?:_\d+)*(?:\.(?:\d+(?:_\d+)*)?)?|\B\.\d+(?:_\d+)*)(?:e[+-]?\d+(?:_\d+)*)?j?\b/i,
  operator: /[-+%=]=?|!=|\*\*?=?|\/\/?=?|<[<=>]?|>[=>]?|[&|^~]/,
  punctuation: /[{}[\];(),.:]/
};
Prism.languages.py = Prism.languages.python;

Prism.languages.cpp = Prism.languages.extend("c", {
  "class-name": [
    { pattern: /(\b(?:class|concept|enum|struct|union)\s+)\w+/, lookbehind: true },
    { pattern: /\b[A-Z]\w*(?=\s*::\s*\w+)/ },
    { pattern: /\b[A-Z]\w*(?=\s*<[\w\s,<>]+>)/ }
  ],
  keyword: /\b(?:alignas|alignof|asm|auto|bool|break|case|catch|char|char16_t|char32_t|char8_t|class|co_await|co_return|co_yield|compl|concept|const|const_cast|consteval|constexpr|constinit|continue|decltype|default|delete|do|double|dynamic_cast|else|enum|explicit|export|extern|false|final|float|for|friend|goto|if|import|inline|int|long|module|mutable|namespace|new|noexcept|nullptr|operator|override|private|protected|public|register|reinterpret_cast|requires|return|short|signed|sizeof|static|static_assert|static_cast|struct|switch|template|this|thread_local|throw|true|try|typedef|typeid|typename|union|unsigned|using|virtual|void|volatile|wchar_t|while)\b/,
  number: {
    pattern: /(?:\b0b[01']+|\b0x(?:[\da-f']+(?:\.[\da-f']*)?|\.[\da-f']+)(?:p[+-]?[\d']+)?|(?:\b[\d']+(?:\.[\d']*)?|\B\.[\d']+)(?:e[+-]?[\d']+)?)[ful]{0,4}/i,
    greedy: true
  },
  operator: />>=?|<<=?|->\*?|\+\+|--|&&|\|\||[?:~]|<=>|[-+*/%&|^!=<>]=?|\b(?:and|and_eq|bitand|bitor|not|not_eq|or|or_eq|xor|xor_eq)\b/
});
Prism.languages["c++"] = Prism.languages.cpp;

