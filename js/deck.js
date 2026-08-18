/* ==========================================================================
   Slide Deck Presentation Engine - Hypatia Modular Deck
   ========================================================================== */

class SlideDeck {
  constructor() {
    this.slides = Array.from(document.querySelectorAll('.slide'));
    this.currentSlideIndex = 0;

    this.progressBar = document.getElementById('progressBar');
    this.slideCounter = document.getElementById('slideCounter');
    this.btnPrev = document.getElementById('btnPrev');
    this.btnNext = document.getElementById('btnNext');
    this.btnFullscreen = document.getElementById('btnFullscreen');

    this.init();
  }

  init() {
    if (this.slides.length === 0) return;

    // Check URL Hash (#slide-3)
    const hash = window.location.hash;
    if (hash && hash.startsWith('#slide-')) {
      const parsedIndex = parseInt(hash.replace('#slide-', ''), 10) - 1;
      if (!isNaN(parsedIndex) && parsedIndex >= 0 && parsedIndex < this.slides.length) {
        this.currentSlideIndex = parsedIndex;
      }
    }

    this.updateDeck();
    this.bindEvents();
  }

  updateDeck() {
    // Hide all slides, activate current
    this.slides.forEach((slide, idx) => {
      if (idx === this.currentSlideIndex) {
        slide.classList.add('active');
        slide.scrollTop = 0;
      } else {
        slide.classList.remove('active');
      }
    });

    // Update Counter
    if (this.slideCounter) {
      this.slideCounter.textContent = `${this.currentSlideIndex + 1} / ${this.slides.length}`;
    }

    // Update Progress Bar
    if (this.progressBar) {
      const percentage = ((this.currentSlideIndex + 1) / this.slides.length) * 100;
      this.progressBar.style.width = `${percentage}%`;
    }

    // Update Buttons State
    if (this.btnPrev) this.btnPrev.disabled = this.currentSlideIndex === 0;
    if (this.btnNext) this.btnNext.disabled = this.currentSlideIndex === this.slides.length - 1;

    // Sync Hash
    window.location.hash = `slide-${this.currentSlideIndex + 1}`;
  }

  nextSlide() {
    if (this.currentSlideIndex < this.slides.length - 1) {
      this.currentSlideIndex++;
      this.updateDeck();
    }
  }

  prevSlide() {
    if (this.currentSlideIndex > 0) {
      this.currentSlideIndex--;
      this.updateDeck();
    }
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => console.log(err));
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  bindEvents() {
    // Button clicks
    if (this.btnPrev) this.btnPrev.addEventListener('click', () => this.prevSlide());
    if (this.btnNext) this.btnNext.addEventListener('click', () => this.nextSlide());
    if (this.btnFullscreen) this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'PageDown':
          e.preventDefault();
          this.nextSlide();
          break;

        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          this.prevSlide();
          break;

        case 'Home':
          e.preventDefault();
          this.currentSlideIndex = 0;
          this.updateDeck();
          break;

        case 'End':
          e.preventDefault();
          this.currentSlideIndex = this.slides.length - 1;
          this.updateDeck();
          break;

        case 'f':
        case 'F':
          e.preventDefault();
          this.toggleFullscreen();
          break;
      }
    });

    // Touch Swipe Support
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, false);

    document.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    }, false);

    const handleSwipe = () => {
      if (touchEndX < touchStartX - 50) this.nextSlide();
      if (touchEndX > touchStartX + 50) this.prevSlide();
    };
    this.handleSwipe = handleSwipe;
  }
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.deck = new SlideDeck();
});
