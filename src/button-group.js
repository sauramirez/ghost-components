import { emit, navigate } from './utils.js';

export function buttonGroupData({
  value = null,
  multiple = false,
  disabled = false,
  orientation = 'horizontal',
} = {}) {
  return {
    value: multiple ? (value === null ? [] : [value].flat()) : value,
    multiple,
    disabled,
    orientation,
    focusedItem: null,
    isSelected(key) {
      return this.multiple ? this.value.includes(key) : this.value === key;
    },
    select(key) {
      if (this.disabled) return;
      this.value = this.multiple
        ? this.isSelected(key)
          ? this.value.filter((v) => v !== key)
          : [...this.value, key]
        : key;
      emit(this, 'button-group-change', { value: this.multiple ? [...this.value] : this.value });
    },
    group: {
      role: 'group',
      ':aria-disabled'() {
        return this.disabled;
      },
    },
    item(key, disabled = false) {
      return {
        type: 'button',
        'data-ghost-group-item': '',
        'x-init': () => {
          if (this.focusedItem === null && !disabled) this.focusedItem = key;
        },
        ':tabindex': () => (!this.disabled && !disabled && this.focusedItem === key ? 0 : -1),
        '@focus': () => {
          this.focusedItem = key;
        },
        ':aria-pressed': () => this.isSelected(key),
        ':disabled': () => this.disabled || disabled,
        '@click': () => {
          if (!disabled) this.select(key);
        },
        '@keydown': (event) => navigate(event, '[data-ghost-group-item]', this.orientation),
      };
    },
  };
}

export default function buttonGroup(Alpine) {
  Alpine.data('ghostButtonGroup', buttonGroupData);
}
