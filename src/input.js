import { emit, identity, uid } from './utils.js';

export function inputData({
  value = '',
  disabled = false,
  required = false,
  validate = null,
  describedBy = '',
} = {}) {
  return {
    ...identity(),
    describedBy,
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
    errorMessage: {
      ':id'() {
        return uid(this, 'error');
      },
      'aria-live': 'polite',
      'aria-atomic': 'true',
      'x-text'() {
        return this.touched ? this.error : '';
      },
    },
    control: {
      'x-init'() {
        if (!this.describedBy) this.describedBy = this.$el.getAttribute('aria-describedby') || '';
      },
      ':aria-describedby'() {
        const errorId = this.touched && this.error ? this.$refs.error?.id : '';
        return [this.describedBy, errorId].filter(Boolean).join(' ') || null;
      },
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
