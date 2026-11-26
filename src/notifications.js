import { emit } from './utils.js';

export function notificationsData({
  duration = 5000,
  max = 5,
  stacked = true,
  visible = 3,
  expanded = false,
} = {}) {
  const timers = new Map();
  let sequence = 0;
  let regionHovered = false;
  let regionFocused = false;
  return {
    items: [],
    duration,
    max: Math.max(1, Math.floor(max)),
    stacked: !!stacked,
    visible: Math.max(1, Math.floor(visible)),
    expanded: !!expanded,
    stackIndex(id) {
      const index = this.items.findIndex((item) => item.id === id);
      return index === -1 ? -1 : this.items.length - 1 - index;
    },
    isVisible(id) {
      const offset = this.stackIndex(id);
      if (offset === -1) return false;
      return !this.stacked || this.expanded || offset < this.visible;
    },
    push(message, options = {}) {
      const id = ++sequence;
      const item = {
        id,
        message: String(message),
        type: options.type ?? 'info',
        duration: options.duration ?? this.duration,
      };
      this.items = [...this.items, item];
      while (this.items.length > this.max) this.dismiss(this.items[0].id);
      if (!regionHovered && !regionFocused && !this.expanded) this.resume(id);
      emit(this, 'notification-show', { ...item });
      return id;
    },
    dismiss(id) {
      this.pause(id);
      this.items = this.items.filter((item) => item.id !== id);
      if (this.items.length === 0) {
        regionHovered = false;
        regionFocused = false;
        this.expanded = false;
      }
    },
    pause(id) {
      clearTimeout(timers.get(id));
      timers.delete(id);
    },
    resume(id) {
      this.pause(id);
      const item = this.items.find((item) => item.id === id);
      if (item?.duration > 0)
        timers.set(
          id,
          setTimeout(() => this.dismiss(id), item.duration),
        );
    },
    pauseAll() {
      for (const item of this.items) this.pause(item.id);
    },
    resumeAll() {
      for (const item of this.items) this.resume(item.id);
    },
    expand() {
      this.expanded = true;
      this.pauseAll();
    },
    collapse() {
      this.expanded = false;
      this.resumeAll();
    },
    clear() {
      [...timers.keys()].forEach((id) => this.pause(id));
      this.items = [];
      regionHovered = false;
      regionFocused = false;
      this.expanded = false;
    },
    destroy() {
      this.clear();
    },
    root: {
      '@ghost:notify.window'(event) {
        if (event.detail?.message != null) this.push(event.detail.message, event.detail);
      },
    },
    region: {
      role: 'status',
      'aria-live': 'polite',
      'aria-relevant': 'additions',
      'aria-atomic': 'false',
      ':data-stacked'() {
        return this.stacked ? '' : null;
      },
      ':data-expanded'() {
        return this.expanded ? '' : null;
      },
      ':data-count'() {
        return this.items.length;
      },
      ':style'() {
        return {
          '--toast-count': String(this.items.length),
          '--toast-visible': String(Math.min(this.items.length, this.visible)),
        };
      },
      '@mouseenter'() {
        regionHovered = true;
        if (this.stacked && this.items.length > 0) this.expand();
      },
      '@mouseleave'() {
        regionHovered = false;
        if (!regionFocused) this.collapse();
      },
      '@focusin'() {
        regionFocused = true;
        if (this.stacked && this.items.length > 0) this.expand();
      },
      '@focusout'(event) {
        if (event.currentTarget?.contains?.(event.relatedTarget)) return;
        regionFocused = false;
        if (!regionHovered) this.collapse();
      },
      '@keydown.escape'() {
        if (this.items.length > 0) this.dismiss(this.items.at(-1).id);
      },
    },
    notification(id) {
      let hovered = false;
      let focused = false;
      return {
        ':data-type': () => this.items.find((item) => item.id === id)?.type ?? 'info',
        ':data-stack-index': () => {
          const offset = this.stackIndex(id);
          return offset >= 0 ? offset : null;
        },
        ':data-front': () => (this.stackIndex(id) === 0 ? '' : null),
        ':data-stacked': () => (this.stacked && !this.expanded ? '' : null),
        ':data-expanded': () => (this.expanded ? '' : null),
        ':data-hidden': () => (this.isVisible(id) ? null : ''),
        ':aria-hidden': () => (this.isVisible(id) ? null : 'true'),
        ':style': () => {
          const offset = Math.max(0, this.stackIndex(id));
          return {
            '--toast-index': String(offset),
            zIndex: String(this.items.length - offset),
          };
        },
        '@mouseenter': () => {
          hovered = true;
          this.pause(id);
        },
        '@mouseleave': () => {
          hovered = false;
          if (!focused && !regionHovered && !regionFocused) this.resume(id);
        },
        '@focusin': () => {
          focused = true;
          this.pause(id);
        },
        '@focusout': (event) => {
          if (event.currentTarget?.contains?.(event.relatedTarget)) return;
          focused = false;
          if (!hovered && !regionHovered && !regionFocused) this.resume(id);
        },
      };
    },
  };
}

export default function notifications(Alpine) {
  Alpine.data('ghostNotifications', notificationsData);
}
