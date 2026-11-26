import { emit, identity, uid } from './utils.js';

export function linkPreviewData({ openDelay = 300, closeDelay = 150, disabled = false } = {}) {
  let timer;
  return {
    ...identity(),
    open: false,
    openDelay,
    closeDelay,
    disabled,
    show() {
      clearTimeout(timer);
      if (this.disabled) return;
      timer = setTimeout(() => {
        if (!this.open) {
          this.open = true;
          emit(this, 'link-preview-change', { open: true });
        }
      }, this.openDelay);
    },
    hide(immediate = false) {
      clearTimeout(timer);
      if (immediate) {
        if (this.open) {
          this.open = false;
          emit(this, 'link-preview-change', { open: false });
        }
        return;
      }
      timer = setTimeout(() => {
        if (this.open) {
          this.open = false;
          emit(this, 'link-preview-change', { open: false });
        }
      }, this.closeDelay);
    },
    destroy() {
      clearTimeout(timer);
    },
    root: {
      ':data-state'() {
        return this.open ? 'open' : 'closed';
      },
      '@mouseenter'() {
        this.show();
      },
      '@mouseleave'() {
        this.hide();
      },
      '@focusout'(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) this.hide(true);
      },
      '@keydown.escape'(event) {
        if (!this.open) return;
        event.preventDefault();
        event.stopPropagation();
        this.hide(true);
      },
    },
    trigger: {
      ':id'() {
        return uid(this, 'link-preview-trigger');
      },
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-controls'() {
        return uid(this, 'link-preview-content');
      },
      '@focus'() {
        this.show();
      },
    },
    content: {
      ':id'() {
        return uid(this, 'link-preview-content');
      },
      ':data-state'() {
        return this.open ? 'open' : 'closed';
      },
      'x-show'() {
        return this.open;
      },
    },
  };
}

export default function linkPreview(Alpine) {
  Alpine.data('ghostLinkPreview', linkPreviewData);
}
