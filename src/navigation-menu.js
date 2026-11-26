import { afterShow, emit, identity, navigate, uid } from './utils.js';

export function navigationMenuData({ value = null, disabled = false } = {}) {
  return {
    ...identity(),
    value,
    disabled,
    _lastTrigger: null,
    toggle(key) {
      if (this.disabled) return;
      this.value = this.value === key ? null : key;
      this._lastTrigger = key;
      emit(this, 'navigation-menu-change', { value: this.value });
    },
    close(restoreFocus = false) {
      if (this.value === null) return;
      this.value = null;
      if (restoreFocus)
        this.$root.querySelector(`[id="${uid(this, 'nav-trigger', this._lastTrigger)}"]`)?.focus();
      emit(this, 'navigation-menu-change', { value: null });
    },
    root: {
      role: 'navigation',
      '@click.outside'() {
        this.close();
      },
      '@focusout'(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) this.close();
      },
      '@keydown.escape'(event) {
        if (this.value === null) return;
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
      },
    },
    trigger(key, disabled = false) {
      return {
        type: 'button',
        'data-ghost-nav-trigger': '',
        ':id': () => uid(this, 'nav-trigger', key),
        ':disabled': () => this.disabled || disabled,
        ':aria-expanded': () => this.value === key,
        ':aria-controls': () => uid(this, 'nav-panel', key),
        '@click': () => {
          if (!disabled) this.toggle(key);
        },
        '@keydown': (event) => {
          if (this.disabled || disabled) return;
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (this.value !== key) this.toggle(key);
            afterShow(
              this,
              () => this.$root.querySelector(`[id="${uid(this, 'nav-panel', key)}"]`),
              (panel) => panel?.querySelector('a[href]')?.focus(),
            );
          } else navigate(event, '[data-ghost-nav-trigger]');
        },
      };
    },
    panel(key) {
      return {
        ':id': () => uid(this, 'nav-panel', key),
        ':aria-labelledby': () => uid(this, 'nav-trigger', key),
        'x-show': () => this.value === key,
      };
    },
    link: {
      '@click'() {
        this.close();
      },
    },
  };
}

export default function navigationMenu(Alpine) {
  Alpine.data('ghostNavigationMenu', navigationMenuData);
}
