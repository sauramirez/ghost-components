import { emit, identity } from './utils.js';

export function ratingGroupData({
  value = 0,
  max = 5,
  disabled = false,
  readOnly = false,
  allowClear = true,
} = {}) {
  if (!Number.isInteger(max) || max < 1 || !Number.isFinite(value) || value < 0 || value > max)
    throw new RangeError('Rating group requires a positive integer max and 0 <= value <= max.');
  const initial = Math.round(value);
  return {
    ...identity(),
    value: initial,
    max,
    disabled,
    readOnly,
    allowClear,
    hovered: null,
    focused: Math.max(1, initial || 1),
    get displayValue() {
      return this.hovered ?? this.value;
    },
    get items() {
      return Array.from({ length: this.max }, (_, index) => index + 1);
    },
    focusItem(rating) {
      this.focused = Math.max(1, Math.min(this.max, rating));
      this.$nextTick(() =>
        this.$root?.querySelector(`[data-rating-value="${this.focused}"]`)?.focus(),
      );
    },
    select(rating) {
      if (this.disabled || this.readOnly) return;
      const next = rating <= 0 ? 0 : Math.max(1, Math.min(this.max, Math.round(rating)));
      this.value = next === this.value && this.allowClear ? 0 : next;
      if (this.value > 0) this.focused = this.value;
      emit(this, 'rating-change', { value: this.value });
    },
    clear() {
      if (this.disabled || this.readOnly || !this.allowClear) return;
      if (this.value === 0) return;
      this.value = 0;
      emit(this, 'rating-change', { value: 0 });
    },
    root: {
      role: 'radiogroup',
      ':aria-disabled'() {
        return this.disabled;
      },
      ':aria-readonly'() {
        return this.readOnly ? 'true' : null;
      },
      '@mouseleave'() {
        this.hovered = null;
      },
    },
    item(rating) {
      return {
        type: 'button',
        role: 'radio',
        ':data-rating-value': () => rating,
        ':data-highlighted': () => (rating <= this.displayValue ? '' : null),
        ':aria-checked': () => this.value === rating,
        ':aria-label': () => `${rating} of ${this.max} ${rating === 1 ? 'star' : 'stars'}`,
        ':disabled': () => this.disabled,
        ':tabindex': () => (!this.disabled && this.focused === rating ? 0 : -1),
        '@mouseenter': () => {
          if (!this.disabled && !this.readOnly) this.hovered = rating;
        },
        '@focus': () => {
          this.focused = rating;
        },
        '@click': () => {
          this.select(rating);
        },
        '@keydown': (event) => {
          if (this.disabled || this.readOnly) return;
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            const next = this.value === 0 ? 1 : Math.min(this.max, rating + 1);
            this.value = next;
            this.focusItem(next);
            emit(this, 'rating-change', { value: this.value });
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            if (rating <= 1 && this.allowClear) {
              this.value = 0;
              this.focusItem(1);
              emit(this, 'rating-change', { value: 0 });
            } else {
              const prev = Math.max(1, rating - 1);
              this.value = prev;
              this.focusItem(prev);
              emit(this, 'rating-change', { value: this.value });
            }
          } else if (event.key === 'Home') {
            event.preventDefault();
            this.value = 1;
            this.focusItem(1);
            emit(this, 'rating-change', { value: 1 });
          } else if (event.key === 'End') {
            event.preventDefault();
            this.value = this.max;
            this.focusItem(this.max);
            emit(this, 'rating-change', { value: this.max });
          }
        },
      };
    },
  };
}

export default function ratingGroup(Alpine) {
  Alpine.data('ghostRatingGroup', ratingGroupData);
}
