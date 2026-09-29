import { emit, uid } from './utils.js';

// Native <dialog> provides top-layer rendering, focus containment, and inertness.
export function dialogData({ open = false, dismissible = true } = {}) {
  let element;
  let opener;
  let disposed = false;
  return {
    _ghostId: null,
    open: !!open,
    dismissible,
    init() {
      this._ghostId = this.$id('ghost');
      this.$watch('open', () => this.sync());
      this.$nextTick(() => {
        if (!disposed) this.sync();
      });
    },
    sync() {
      element = this.$refs.dialog;
      if (!element)
        throw new Error('Ghost dialog requires <dialog x-ref="dialog" x-bind="panel">.');
      if (this.open && !element.open) {
        opener = element.ownerDocument.activeElement;
        element.showModal();
      } else if (!this.open && element.open) {
        element.close();
        if (opener?.isConnected) opener.focus();
      }
    },
    show() {
      this.open = true;
    },
    close(value = '') {
      this.open = false;
      if (element?.open) element.close(String(value));
      if (opener?.isConnected) opener.focus();
    },
    destroy() {
      disposed = true;
      if (element?.open) element.close();
    },
    trigger: {
      type: 'button',
      'aria-haspopup': 'dialog',
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-controls'() {
        return uid(this, 'dialog');
      },
      '@click'() {
        this.show();
      },
    },
    closeButton: {
      type: 'button',
      '@click'() {
        this.close();
      },
    },
    panel: {
      'aria-modal': 'true',
      ':id'() {
        return uid(this, 'dialog');
      },
      '@cancel'(event) {
        event.preventDefault();
        if (this.dismissible) this.close();
      },
      '@close'(event) {
        if (event.target.open) return;
        this.open = false;
        emit(this, 'dialog-close', { value: event.target.returnValue });
      },
      '@click'(event) {
        if (!this.dismissible || event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          this.close();
      },
    },
  };
}

export default function dialog(Alpine) {
  Alpine.data('ghostDialog', dialogData);
}
