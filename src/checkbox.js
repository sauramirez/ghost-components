import { emit } from './utils.js';

export function checkboxData({
  value = false,
  indeterminate = false,
  disabled = false,
  required = false,
} = {}) {
  const initialIndeterminate = value === 'indeterminate' || !!indeterminate;
  const initialValue = value === 'indeterminate' ? false : !!value;
  return {
    value: initialValue,
    indeterminate: initialIndeterminate,
    disabled,
    required,
    get state() {
      return this.indeterminate ? 'indeterminate' : this.value ? 'checked' : 'unchecked';
    },
    toggle() {
      if (this.disabled) return;
      if (this.indeterminate) {
        this.indeterminate = false;
        this.value = true;
      } else {
        this.value = !this.value;
      }
      emit(this, 'checkbox-change', { value: this.value, indeterminate: this.indeterminate });
    },
    setIndeterminate(flag = true) {
      if (this.disabled) return;
      this.indeterminate = !!flag;
      emit(this, 'checkbox-change', { value: this.value, indeterminate: this.indeterminate });
    },
    control: {
      type: 'button',
      role: 'checkbox',
      ':aria-checked'() {
        return this.indeterminate ? 'mixed' : this.value;
      },
      ':aria-required'() {
        return this.required ? 'true' : null;
      },
      ':disabled'() {
        return this.disabled;
      },
      ':data-state'() {
        return this.state;
      },
      '@click'() {
        this.toggle();
      },
    },
  };
}

export default function checkbox(Alpine) {
  Alpine.data('ghostCheckbox', checkboxData);
}
