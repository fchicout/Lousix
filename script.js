/**
 * SENAC HTML Presentation Engine - Script JS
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
  const btnDoPrint = document.getElementById('btn-do-print');
  const btnExitPrint = document.getElementById('btn-exit-print');
  const btnHelp = document.getElementById('btn-help') || document.getElementById('btn-shortcuts');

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

  let shortcutsOverlay = document.querySelector('.shortcuts-modal-overlay');
  if (!shortcutsOverlay) {
    shortcutsOverlay = document.createElement('div');
    shortcutsOverlay.className = 'shortcuts-modal-overlay';
    shortcutsOverlay.innerHTML = `
      <div class="shortcuts-modal">
        <div class="shortcuts-modal-header">
          <h3>⌨️ Atalhos do Teclado — Apresentação</h3>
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
            <td class="shortcut-desc">Primeiro / Último Slide</td>
            <td class="shortcut-keys"><kbd>Home</kbd><kbd>End</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Alternar Tela Cheia (Fullscreen)</td>
            <td class="shortcut-keys"><kbd>F5</kbd><kbd>F</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Tela Preta (Modo Blackout)</td>
            <td class="shortcut-keys"><kbd>.</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Modo Impressão / Exportar PDF</td>
            <td class="shortcut-keys"><kbd>P</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Alternar Tema Claro / Escuro (Sol)</td>
            <td class="shortcut-keys"><kbd>T</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Exibir Ajuda de Atalhos</td>
            <td class="shortcut-keys"><kbd>?</kbd></td>
          </tr>
          <tr>
            <td class="shortcut-desc">Sair / Voltar (Fechar Modais, Tela Preta e Zoom)</td>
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
  // Theme Toggle Support (Light vs Dark Mode for Sunlit Classrooms)
  // --------------------------------------------------------------------------
  const btnTheme = document.getElementById('btn-theme') || document.getElementById('btn-toggle-theme');

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      document.body.classList.add('light-theme');
      if (btnTheme) btnTheme.innerHTML = '🌙 Escuro (T)';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.remove('light-theme');
      if (btnTheme) btnTheme.innerHTML = '☀️ Claro (T)';
    }
    try {
      localStorage.setItem('senac-slide-theme', theme);
    } catch (e) {}
  }

  function toggleTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light' || document.body.classList.contains('light-theme');
    applyTheme(isLight ? 'dark' : 'light');
  }

  // Load initial theme from localStorage or attribute
  let initialTheme = 'dark';
  try {
    initialTheme = localStorage.getItem('senac-slide-theme') || 
      (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  } catch (e) {
    if (document.documentElement.getAttribute('data-theme') === 'light') initialTheme = 'light';
  }
  applyTheme(initialTheme);

  // Toggle Black Screen (Period Key)
  function toggleBlackScreen() {
    if (shortcutsOverlay.classList.contains('active')) {
      shortcutsOverlay.classList.remove('active');
    }
    blackScreenOverlay.classList.toggle('active');
  }

  // Toggle Shortcuts Help Modal (?)
  function toggleHelpModal() {
    if (blackScreenOverlay.classList.contains('active')) {
      blackScreenOverlay.classList.remove('active');
    }
    shortcutsOverlay.classList.toggle('active');
  }

  // Get focusable blocks on a slide (.card, .flow-step, .matrix-table, .teams-code-box)
  function getSlideBlocks(slide) {
    if (!slide) return [];
    return Array.from(slide.querySelectorAll('.card, .flow-step, .matrix-table, .teams-code-box'));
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

      const marginY = 25;
      const marginX = 35;

      const maxAvailableHeight = slideHeight - (2 * marginY);
      const maxAvailableWidth = slideWidth - (2 * marginX);

      let scaleFactor = 1.3;
      const widthScale = maxAvailableWidth / blockOffset.width;
      const heightScale = maxAvailableHeight / blockOffset.height;

      scaleFactor = Math.min(scaleFactor, widthScale, heightScale);

      if (targetBlock.classList.contains('matrix-table')) {
        scaleFactor = Math.min(1.2, scaleFactor);
      }
      scaleFactor = Math.max(1.02, scaleFactor);

      // Slide center coordinates in local slide space
      const slideCenterX = slideWidth / 2;
      const slideCenterY = slideHeight / 2;

      // Target block center coordinates in local slide space
      const blockCenterX = blockOffset.left + blockOffset.width / 2;
      const blockCenterY = blockOffset.top + blockOffset.height / 2;

      // Delta translation inside slide to align target block center with slide center
      let deltaX = slideCenterX - blockCenterX;
      let deltaY = slideCenterY - blockCenterY;

      // Boundary clamping to ensure scaled block stays within top/bottom margins
      const scaledHalfHeight = (blockOffset.height * scaleFactor) / 2;
      const finalCenterY = blockCenterY + deltaY;

      const finalTop = finalCenterY - scaledHalfHeight;
      const finalBottom = finalCenterY + scaledHalfHeight;

      const allowedMinTop = marginY;
      const allowedMaxBottom = slideHeight - marginY;

      if (finalTop < allowedMinTop) {
        deltaY += (allowedMinTop - finalTop);
      } else if (finalBottom > allowedMaxBottom) {
        deltaY -= (finalBottom - allowedMaxBottom);
      }

      // Re-enable zoom-mode & apply local 3D transform
      slide.classList.add('zoom-mode');
      targetBlock.classList.add('focused-target');
      targetBlock.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleFactor})`;
    } else {
      slide.classList.remove('zoom-mode');
    }
  }

  // Main UI & Active Slide State Updater
  function updateSlide(index, subStep = 0) {
    if (document.body.classList.contains('print-mode')) return;
    if (index < 0 || index >= totalSlides) return;

    if (currentSlideIndex !== index && slides[currentSlideIndex]) {
      resetSlideZoom(slides[currentSlideIndex]);
    }

    currentSlideIndex = index;
    currentSubStep = subStep;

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

    const activeSlide = slides[currentSlideIndex];
    if (activeSlide) {
      applyBlockFocus(activeSlide, currentSubStep - 1);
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
  }

  // Next Step / Sub-Step Navigation Handler
  function nextStep() {
    if (document.body.classList.contains('print-mode')) return;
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
      slides.forEach((slide) => {
        slide.classList.add('active');
        resetSlideZoom(slide);
      });
    } else {
      updateSlide(currentSlideIndex, currentSubStep);
    }
  }

  // Fullscreen Toggle Functionality
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  // Native browser print events handler
  window.addEventListener('beforeprint', () => {
    document.body.classList.add('print-mode');
    slides.forEach((slide) => {
      slide.classList.add('active');
      resetSlideZoom(slide);
    });
  });

  window.addEventListener('afterprint', () => {
    if (!document.body.classList.contains('print-mode')) {
      updateSlide(currentSlideIndex, currentSubStep);
    }
  });

  // Mouse Right Click Handler: Move Forward (Prevent Context Menu)
  document.addEventListener('contextmenu', (e) => {
    if (document.body.classList.contains('print-mode')) return;
    e.preventDefault();
    nextStep();
  });

  // Mouse Left Click Handler: Move Backward (Ignore clicks on controls)
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('print-mode')) return;
    if (e.button !== 0) return;
    if (e.target.closest('.shortcuts-modal-overlay, .black-screen-overlay, .nav-controls, .bottom-bar, .top-bar, .print-controls-overlay, button, a, input, select, textarea')) return;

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

  // Global Keyboard Controls
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('.shortcuts-modal-overlay input, textarea, select')) return;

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

      case '.':
        e.preventDefault();
        toggleBlackScreen();
        break;

      case '?':
        e.preventDefault();
        toggleHelpModal();
        break;

      case 'p':
      case 'P':
        e.preventDefault();
        togglePrintMode();
        break;

      case 't':
      case 'T':
        e.preventDefault();
        toggleTheme();
        break;

      case 'Escape':
        e.preventDefault();
        if (shortcutsOverlay.classList.contains('active')) {
          shortcutsOverlay.classList.remove('active');
        } else if (blackScreenOverlay.classList.contains('active')) {
          blackScreenOverlay.classList.remove('active');
        } else if (document.body.classList.contains('print-mode')) {
          togglePrintMode();
        } else if (currentSubStep > 0) {
          const activeSlide = slides[currentSlideIndex];
          resetSlideZoom(activeSlide);
          currentSubStep = 0;
        } else if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        break;
    }
  });

  // Automatic Code Syntax Highlighting Engine
  function highlightCodeBlocks() {
    const codeBlocks = document.querySelectorAll('pre code, .code-block code');
    codeBlocks.forEach((block) => {
      if (block.dataset.highlighted) return;
      let text = block.innerText;
      
      let html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      html = html
        .replace(/(\/\*[\s\S]*?\*\/|\/\/.+$)/gm, '___COMM___$1___ENDCOMM___')
        .replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g, '<span class="tok-string">$1</span>')
        .replace(/\b(const|let|var|function|return|if|else|for|while|switch|case|break|continue|new|class|import|export|from|async|await|try|catch|throw|typeof|void|public|private|protected|static|override|using|namespace|int|float|double|bool|string)\b/g, '<span class="tok-keyword">$1</span>')
        .replace(/\b(true|false|null|undefined|NaN|this)\b/g, '<span class="tok-boolean">$1</span>')
        .replace(/\b([0-9]+(?:\.[0-9]+)?)\b/g, '<span class="tok-number">$1</span>')
        .replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span class="tok-function">$1</span>')
        .replace(/___COMM___([\s\S]*?)___ENDCOMM___/g, '<span class="tok-comment">$1</span>');

      block.innerHTML = html;
      block.dataset.highlighted = 'true';
    });
  }

  highlightCodeBlocks();

  // Initialize First Slide
  updateSlide(0, 0);
});
