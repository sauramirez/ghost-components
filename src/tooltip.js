import { uid } from './utils.js';

export function tooltipData({ delay = 200 } = {}) {
  let timer;
  let hovered = false;
  let focused = false;
  return {
    _ghostId: null,
    open: false,
    delay,
    init() {
      this._ghostId = this.$id('ghost');
    },
    show() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        this.open = true;
      }, this.delay);
    },
    hide() {
      clearTimeout(timer);
      this.open = false;
    },
    destroy() {
      clearTimeout(timer);
    },
    root: {
      '@mouseenter'() {
        hovered = true;
        this.show();
      },
      '@mouseleave'() {
        hovered = false;
        if (!focused) this.hide();
      },
      '@keydown.escape.stop'() {
        this.hide();
      },
    },
    trigger: {
      ':aria-describedby'() {
        return this.open ? uid(this, 'tooltip') : null;
      },
      '@focus'() {
        focused = true;
        this.show();
      },
      '@blur'() {
        focused = false;
        if (!hovered) this.hide();
      },
    },
    content: {
      role: 'tooltip',
      ':id'() {
        return uid(this, 'tooltip');
      },
      'x-show'() {
        return this.open;
      },
    },
  };
}

export default function tooltip(Alpine) {
  Alpine.data('ghostTooltip', tooltipData);
}
