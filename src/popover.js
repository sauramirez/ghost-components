import { afterShow, emit, identity, uid } from './utils.js';

const FOCUSABLE =
  '[autofocus], button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function popoverData({ open = false, disabled = false } = {}) {
  return {
    ...identity(),
    open: !!open,
    disabled,
    show() {
      if (this.disabled || this.open) return;
      this.open = true;
      afterShow(
        this,
        () => this.$refs.panel,
        (panel) => (panel?.querySelector(FOCUSABLE) ?? panel)?.focus(),
      );
      emit(this, 'popover-change', { open: true });
    },
    close(restoreFocus = true) {
      if (!this.open) return;
      this.open = false;
      if (restoreFocus) this.$refs.trigger?.focus();
      emit(this, 'popover-change', { open: false });
    },
    toggle() {
      if (this.open) this.close();
      else this.show();
    },
    root: {
      ':data-state'() {
        return this.open ? 'open' : 'closed';
      },
      '@click.outside'() {
        this.close(false);
      },
      '@focusout'(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) this.close(false);
      },
      '@keydown.escape'(event) {
        if (!this.open) return;
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
      },
    },
    trigger: {
      type: 'button',
      'aria-haspopup': 'dialog',
      ':id'() {
        return uid(this, 'popover-trigger');
      },
      ':disabled'() {
        return this.disabled;
      },
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-controls'() {
        return uid(this, 'popover-panel');
      },
      '@click'() {
        this.toggle();
      },
    },
    panel: {
      role: 'dialog',
      tabindex: '-1',
      ':id'() {
        return uid(this, 'popover-panel');
      },
      ':aria-labelledby'() {
        return uid(this, 'popover-trigger');
      },
      ':data-state'() {
        return this.open ? 'open' : 'closed';
      },
      'x-show'() {
        return this.open;
      },
    },
    closeButton: {
      type: 'button',
      '@click'() {
        this.close(true);
      },
    },
  };
}

export default function popover(Alpine) {
  Alpine.data('ghostPopover', popoverData);
}
