import { datePickerData } from './date-picker.js';
import { emit } from './utils.js';

export function dateRangeData({ value = { start: '', end: '' }, ...options } = {}) {
  const calendar = datePickerData({ ...options, value: value.start });
  const start = calendar.value;
  const end = start && calendar.isAllowed(value.end) ? value.end : '';
  const bindDay = calendar.day;

  // Extend the calendar in place so its computed getters remain reactive.
  return Object.assign(calendar, {
    value: end && end < start ? { start: end, end: start } : { start, end },
    show() {
      if (this.disabled) return;
      this.open = true;
      this.focused = this.isAllowed(this.value.start) ? this.value.start : this.focused;
      this.month = this.focused.slice(0, 7) + '-01';
      this.focusDay();
    },
    choose(date) {
      if (this.disabled || !this.isAllowed(date)) return;
      const start = this.value.start;
      if (!this.isAllowed(start) || this.value.end) {
        this.value = { start: date, end: '' };
        this.moveTo(date);
      } else {
        this.value = date < start ? { start: date, end: start } : { start, end: date };
        this.focused = date;
        this.close();
      }
      emit(this, 'date-range-change', { value: { ...this.value } });
    },
    clear() {
      if (this.disabled) return;
      this.value = { start: '', end: '' };
      this.close();
      emit(this, 'date-range-change', { value: { ...this.value } });
    },
    isSelected(date) {
      return date === this.value.start || date === this.value.end || this.isInRange(date);
    },
    isInRange(date) {
      return (
        !!this.value.start && !!this.value.end && date > this.value.start && date < this.value.end
      );
    },
    day(date) {
      return {
        ...bindDay.call(this, date),
        ':aria-pressed': () => this.isSelected(date.value),
        ':data-range-start': () => (date.value === this.value.start ? '' : null),
        ':data-range-end': () => (date.value === this.value.end ? '' : null),
        ':data-in-range': () => (this.isInRange(date.value) ? '' : null),
      };
    },
  });
}

export default function dateRange(Alpine) {
  Alpine.data('ghostDateRange', dateRangeData);
}
