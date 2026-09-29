import { emit } from './utils.js';

export function notificationsData({ duration = 5000, max = 5 } = {}) {
  const timers = new Map();
  let sequence = 0;
  return {
    items: [],
    duration,
    max: Math.max(1, Math.floor(max)),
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
      this.resume(id);
      emit(this, 'notification-show', { ...item });
      return id;
    },
    dismiss(id) {
      this.pause(id);
      this.items = this.items.filter((item) => item.id !== id);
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
    clear() {
      [...timers.keys()].forEach((id) => this.pause(id));
      this.items = [];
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
    },
    notification(id) {
      let hovered = false;
      let focused = false;
      return {
        '@mouseenter': () => {
          hovered = true;
          this.pause(id);
        },
        '@mouseleave': () => {
          hovered = false;
          if (!focused) this.resume(id);
        },
        '@focusin': () => {
          focused = true;
          this.pause(id);
        },
        '@focusout': (event) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          focused = false;
          if (!hovered) this.resume(id);
        },
      };
    },
  };
}

export default function notifications(Alpine) {
  Alpine.data('ghostNotifications', notificationsData);
}
