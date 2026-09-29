import { emit, identity, uid } from './utils.js';

export function collapsibleData({ open = false, disabled = false } = {}) {
  return {
    ...identity(),
    open,
    disabled,
    toggle() {
      if (this.disabled) return;
      this.open = !this.open;
      emit(this, 'collapsible-change', { open: this.open });
    },
    root: {
      ':data-state'() {
        return this.open ? 'open' : 'closed';
      },
    },
    trigger: {
      type: 'button',
      ':id'() {
        return uid(this, 'collapsible-trigger');
      },
      ':disabled'() {
        return this.disabled;
      },
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-controls'() {
        return uid(this, 'collapsible-panel');
      },
      '@click'() {
        this.toggle();
      },
    },
    panel: {
      ':id'() {
        return uid(this, 'collapsible-panel');
      },
      'x-show'() {
        return this.open;
      },
    },
  };
}
export default function collapsible(Alpine) {
  Alpine.data('ghostCollapsible', collapsibleData);
}
