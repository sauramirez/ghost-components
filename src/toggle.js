import { emit } from './utils.js';

export function toggleData({ value = false, disabled = false } = {}) {
  return {
    value: !!value,
    disabled,
    toggle() {
      if (this.disabled) return;
      this.value = !this.value;
      emit(this, 'toggle-change', { value: this.value });
    },
    control: {
      type: 'button',
      role: 'switch',
      ':aria-checked'() {
        return this.value;
      },
      ':disabled'() {
        return this.disabled;
      },
      '@click'() {
        this.toggle();
      },
    },
  };
}

export default function toggle(Alpine) {
  Alpine.data('ghostToggle', toggleData);
}
