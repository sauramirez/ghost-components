import { emit, uid, identity } from './utils.js';

export function radioGroupData({ value = null, name = null, disabled = false } = {}) {
  return {
    ...identity(),
    value,
    name,
    disabled,
    option(key, optionDisabled = false) {
      return {
        type: 'radio',
        ':name': () => this.name || uid(this, 'radio'),
        ':value': () => key,
        ':checked': () => this.value === key,
        ':disabled': () => this.disabled || optionDisabled,
        '@change': (event) => {
          if (!event.target.checked || this.disabled || optionDisabled) return;
          this.value = key;
          emit(this, 'radio-change', { value: key });
        },
      };
    },
  };
}

export default function radioGroup(Alpine) {
  Alpine.data('ghostRadioGroup', radioGroupData);
}
