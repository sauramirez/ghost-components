import { emit, identity } from './utils.js';

export function pinInputData({
  length = 6,
  value = '',
  disabled = false,
  type = 'text',
  mask = false,
  numeric = false,
} = {}) {
  if (!Number.isInteger(length) || length < 1)
    throw new RangeError('PIN input length must be a positive integer.');
  const allow = (char) => char.length === 1 && (!numeric || /^\d$/.test(char));
  const initialChars = [...String(value ?? '')].filter(allow);
  return {
    ...identity(),
    length,
    disabled,
    type,
    mask,
    numeric,
    chars: Array.from({ length }, (_, index) => initialChars[index] ?? ''),
    get value() {
      return this.chars.join('');
    },
    get isComplete() {
      return this.chars.every((char) => char.length === 1);
    },
    get slots() {
      return Array.from({ length: this.length }, (_, index) => index);
    },
    focusInput(index) {
      const clamped = Math.max(0, Math.min(this.length - 1, index));
      this.$nextTick(() => this.$root?.querySelector(`[data-pin-index="${clamped}"]`)?.focus());
    },
    setChar(index, raw) {
      if (this.disabled || index < 0 || index >= this.length) return;
      const text = String(raw ?? '');
      const char = text ? text.slice(-1) : '';
      if (char && this.numeric && !/^\d$/.test(char)) return;
      this.chars[index] = char;
      emit(this, 'pin-input-change', { value: this.value, complete: this.isComplete });
      if (char && index < this.length - 1) this.focusInput(index + 1);
      if (this.isComplete) emit(this, 'pin-input-complete', { value: this.value });
    },
    paste(text, startIndex = 0) {
      if (this.disabled) return;
      const valid = [...String(text ?? '').replace(/\s+/g, '')].filter(
        (char) => !this.numeric || /^\d$/.test(char),
      );
      if (!valid.length) return;
      let cursor = Math.max(0, Math.min(this.length - 1, startIndex));
      for (const char of valid) {
        if (cursor >= this.length) break;
        this.chars[cursor] = char;
        cursor++;
      }
      emit(this, 'pin-input-change', { value: this.value, complete: this.isComplete });
      this.focusInput(Math.min(this.length - 1, cursor));
      if (this.isComplete) emit(this, 'pin-input-complete', { value: this.value });
    },
    clear() {
      if (this.disabled) return;
      this.chars = Array.from({ length: this.length }, () => '');
      emit(this, 'pin-input-change', { value: '', complete: false });
      this.focusInput(0);
    },
    root: {
      role: 'group',
      ':data-complete'() {
        return this.isComplete ? '' : null;
      },
    },
    input(index) {
      return {
        ':type': () => (this.mask ? 'password' : this.type),
        ':inputmode': () => (this.numeric ? 'numeric' : 'text'),
        autocomplete: 'one-time-code',
        maxlength: '1',
        ':data-pin-index': () => index,
        ':aria-label': () => `Character ${index + 1} of ${this.length}`,
        ':value': () => this.chars[index] ?? '',
        ':disabled': () => this.disabled,
        '@input': (event) => {
          const val = event.target.value;
          if (val.length > 1) this.paste(val, index);
          else this.setChar(index, val);
          event.target.value = this.chars[index] ?? '';
        },
        '@keydown': (event) => {
          if (this.disabled) return;
          if (event.key === 'Backspace') {
            event.preventDefault();
            if (this.chars[index]) {
              this.setChar(index, '');
            } else if (index > 0) {
              this.setChar(index - 1, '');
              this.focusInput(index - 1);
            }
          } else if (event.key === 'Delete') {
            event.preventDefault();
            this.setChar(index, '');
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            this.focusInput(index - 1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            this.focusInput(index + 1);
          } else if (event.key === 'Home') {
            event.preventDefault();
            this.focusInput(0);
          } else if (event.key === 'End') {
            event.preventDefault();
            this.focusInput(this.length - 1);
          }
        },
        '@paste': (event) => {
          event.preventDefault();
          this.paste(event.clipboardData?.getData('text') ?? '', index);
        },
      };
    },
    hiddenInput: {
      type: 'hidden',
      ':value'() {
        return this.value;
      },
    },
  };
}

export default function pinInput(Alpine) {
  Alpine.data('ghostPinInput', pinInputData);
}
