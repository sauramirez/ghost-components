import { emit } from './utils.js';

export function inputData({
  value = '',
  disabled = false,
  required = false,
  validate = null,
} = {}) {
  return {
    value,
    disabled,
    required,
    touched: false,
    error: '',
    check(element) {
      this.error = String(
        validate?.(this.value) ||
          (element && !element.validity.valid ? element.validationMessage : ''),
      );
      return !this.error;
    },
    set(value, element) {
      this.value = value;
      if (this.touched) this.check(element);
      emit(this, 'input-change', { value });
    },
    control: {
      ':value'() {
        return this.value;
      },
      ':disabled'() {
        return this.disabled;
      },
      ':required'() {
        return this.required;
      },
      ':aria-invalid'() {
        return this.touched && !!this.error;
      },
      '@input'(event) {
        this.set(event.target.value, event.target);
      },
      '@blur'(event) {
        this.touched = true;
        this.check(event.target);
      },
    },
  };
}

export default function input(Alpine) {
  Alpine.data('ghostInput', inputData);
}
