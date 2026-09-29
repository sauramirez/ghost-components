import { emit } from './utils.js';

export function carouselData({ count = 0, value = 0, loop = true, interval = 0 } = {}) {
  let timer;
  return {
    count: Math.max(0, Math.floor(count)),
    value: 0,
    loop,
    interval,
    playing: false,
    init() {
      this.go(value);
      if (this.interval > 0 && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
        this.play();
    },
    get canPrevious() {
      return this.count > 1 && (this.loop || this.value > 0);
    },
    get canNext() {
      return this.count > 1 && (this.loop || this.value < this.count - 1);
    },
    go(index) {
      const next =
        this.count === 0
          ? 0
          : this.loop
            ? ((index % this.count) + this.count) % this.count
            : Math.max(0, Math.min(index, this.count - 1));
      if (this.value === next) return;
      this.value = next;
      emit(this, 'carousel-change', { value: next });
    },
    next() {
      this.go(this.value + 1);
    },
    previous() {
      this.go(this.value - 1);
    },
    pause() {
      clearInterval(timer);
      timer = undefined;
      this.playing = false;
    },
    play() {
      this.pause();
      if (this.interval <= 0 || this.count < 2) return;
      this.playing = true;
      timer = setInterval(() => {
        if (!this.canNext) {
          this.pause();
          return;
        }
        this.next();
      }, this.interval);
    },
    destroy() {
      this.pause();
    },
    root: {
      role: 'region',
      'aria-roledescription': 'carousel',
      '@mouseenter'() {
        this.pause();
      },
      '@focusin'() {
        this.pause();
      },
      '@keydown'(event) {
        if (event.target.matches('input, textarea, select, [contenteditable]')) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          this.previous();
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          this.next();
        }
      },
    },
    track: {
      'aria-atomic': 'false',
      ':aria-live'() {
        return this.playing ? 'off' : 'polite';
      },
    },
    previousButton: {
      type: 'button',
      'aria-label': 'Previous slide',
      ':disabled'() {
        return !this.canPrevious;
      },
      '@click'() {
        this.previous();
      },
    },
    nextButton: {
      type: 'button',
      'aria-label': 'Next slide',
      ':disabled'() {
        return !this.canNext;
      },
      '@click'() {
        this.next();
      },
    },
    slide(index) {
      return {
        role: 'group',
        'aria-roledescription': 'slide',
        ':aria-label': () => `${index + 1} of ${this.count}`,
        'x-show': () => this.value === index,
      };
    },
    indicator(index) {
      return {
        type: 'button',
        ':aria-label': () => `Go to slide ${index + 1}`,
        ':aria-current': () => (this.value === index ? 'true' : null),
        '@click': () => this.go(index),
      };
    },
  };
}

export default function carousel(Alpine) {
  Alpine.data('ghostCarousel', carouselData);
}
