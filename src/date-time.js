import { datePickerData } from './date-picker.js';
import { emit } from './utils.js';

const validTime = (value) => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

export function dateTimeData({ value = '', ...options } = {}) {
  const parts = typeof value === 'string' ? value.split('T') : [];
  const calendar = datePickerData({ ...options, value: parts[0] });
  const initial = parts.length === 2 && calendar.value && validTime(parts[1]) ? value : '';
  const bindDay = calendar.day;
  Object.assign(calendar, {
    value: initial,
    selectedDate: initial ? parts[0] : '',
    time: initial ? parts[1] : '',
    show() {
      if (this.disabled) return;
      const [date, time] = this.value.split('T');
      this.selectedDate = this.isAllowed(date) ? date : '';
      this.time = validTime(time) ? time : '';
      this.open = true;
      this.moveTo(this.selectedDate || this.focused);
    },
    choose(date) {
      if (this.disabled || !this.isAllowed(date)) return;
      this.selectedDate = date;
      this.moveTo(date, false);
      this.$nextTick(() => this.$refs.time?.focus());
    },
    setTime(time) {
      if (this.disabled) return;
      this.time = validTime(time) ? time : '';
    },
    confirm() {
      if (!this.canConfirm) return;
      this.value = `${this.selectedDate}T${this.time}`;
      this.close();
      emit(this, 'date-time-change', { value: this.value });
    },
    clear() {
      if (this.disabled) return;
      this.value = '';
      this.selectedDate = '';
      this.time = '';
      this.close();
      emit(this, 'date-time-change', { value: '' });
    },
    day(date) {
      return {
        ...bindDay.call(this, date),
        ':aria-pressed': () => this.selectedDate === date.value,
      };
    },
    timeControl: {
      type: 'time',
      step: 60,
      ':value'() {
        return this.time;
      },
      ':disabled'() {
        return this.disabled;
      },
      '@input'(event) {
        this.setTime(event.target.value);
      },
      '@keydown.enter'(event) {
        event.preventDefault();
        this.confirm();
      },
    },
    confirmButton: {
      type: 'button',
      ':disabled'() {
        return !this.canConfirm;
      },
      '@click'() {
        this.confirm();
      },
    },
  });
  Object.defineProperty(calendar, 'canConfirm', {
    enumerable: true,
    configurable: true,
    get() {
      return !this.disabled && this.isAllowed(this.selectedDate) && validTime(this.time);
    },
  });
  return calendar;
}

export default function dateTime(Alpine) {
  Alpine.data('ghostDateTime', dateTimeData);
}
