import { navigate } from './utils.js';

export function toolbarData({ orientation = 'horizontal', disabled = false } = {}) {
  return {
    orientation,
    disabled,
    focusedItem: null,
    root: {
      role: 'toolbar',
      ':aria-orientation'() {
        return this.orientation;
      },
      ':aria-disabled'() {
        return this.disabled;
      },
    },
    item(key, disabled = false) {
      return {
        type: 'button',
        'data-ghost-toolbar-item': '',
        'x-init': () => {
          if (this.focusedItem === null && !disabled) this.focusedItem = key;
        },
        ':disabled': () => this.disabled || disabled,
        ':tabindex': () => (!this.disabled && !disabled && this.focusedItem === key ? 0 : -1),
        '@focus': () => {
          this.focusedItem = key;
        },
        '@keydown': (event) => navigate(event, '[data-ghost-toolbar-item]', this.orientation),
      };
    },
  };
}

export default function toolbar(Alpine) {
  Alpine.data('ghostToolbar', toolbarData);
}
