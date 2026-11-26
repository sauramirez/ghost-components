import { afterShow, emit, uid } from './utils.js';

function parse(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return format(date) === value ? date : null;
}

function format(date) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function datePickerData({
  value = '',
  min = '',
  max = '',
  locale = 'en-US',
  weekStartsOn = 0,
  disabled = false,
} = {}) {
  if ((min && !parse(min)) || (max && !parse(max)) || (min && max && min > max))
    throw new RangeError('Invalid date picker bounds. Use YYYY-MM-DD with min <= max.');
  if (!Number.isInteger(weekStartsOn) || weekStartsOn < 0 || weekStartsOn > 6)
    throw new RangeError('weekStartsOn must be 0–6.');
  const valid = (date) => !!parse(date) && (!min || date >= min) && (!max || date <= max);
  const initial = valid(value) ? value : '';
  let today = format(new Date());
  if (min && today < min) today = min;
  if (max && today > max) today = max;
  return {
    _ghostId: null,
    value: initial,
    min,
    max,
    locale,
    weekStartsOn,
    disabled,
    open: false,
    focused: initial || today,
    month: (initial || today).slice(0, 7) + '-01',
    init() {
      this._ghostId = this.$id('ghost');
    },
    get monthLabel() {
      return new Intl.DateTimeFormat(this.locale, { month: 'long', year: 'numeric' }).format(
        parse(this.month),
      );
    },
    get weekdays() {
      return Array.from({ length: 7 }, (_, index) =>
        new Intl.DateTimeFormat(this.locale, { weekday: 'short' }).format(
          new Date(2023, 0, 1 + ((index + this.weekStartsOn) % 7)),
        ),
      );
    },
    get days() {
      const start = parse(this.month);
      start.setDate(1 - ((start.getDay() - this.weekStartsOn + 7) % 7));
      return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(start);
        date.setDate(start.getDate() + index);
        const key = format(date);
        return {
          value: key,
          day: date.getDate(),
          currentMonth: key.slice(0, 7) === this.month.slice(0, 7),
          disabled: !this.isAllowed(key),
          label: new Intl.DateTimeFormat(this.locale, { dateStyle: 'full' }).format(date),
        };
      });
    },
    isAllowed(date) {
      return !!parse(date) && (!this.min || date >= this.min) && (!this.max || date <= this.max);
    },
    show() {
      if (this.disabled) return;
      this.open = true;
      this.focused = this.isAllowed(this.value) ? this.value : this.focused;
      this.month = this.focused.slice(0, 7) + '-01';
      this.focusDay();
    },
    close(restoreFocus = true) {
      this.open = false;
      if (restoreFocus) this.$refs.trigger?.focus();
    },
    focusDay() {
      afterShow(
        this,
        () => this.$refs.calendar,
        (panel) => panel?.querySelector(`[data-date="${this.focused}"]`)?.focus(),
      );
    },
    choose(value) {
      if (this.disabled || !this.isAllowed(value)) return;
      this.value = value;
      this.focused = value;
      this.close();
      emit(this, 'date-change', { value });
    },
    clear() {
      if (this.disabled) return;
      this.value = '';
      this.close();
      emit(this, 'date-change', { value: '' });
    },
    moveMonth(amount, focus = false) {
      const date = parse(this.focused);
      const day = date.getDate();
      date.setDate(1);
      date.setMonth(date.getMonth() + amount);
      const end = new Date(date);
      end.setMonth(end.getMonth() + 1, 0);
      date.setDate(Math.min(day, end.getDate()));
      this.moveTo(format(date), focus);
    },
    moveTo(value, focus = true) {
      if (this.min && value < this.min) value = this.min;
      if (this.max && value > this.max) value = this.max;
      this.focused = value;
      this.month = value.slice(0, 7) + '-01';
      if (focus) this.focusDay();
    },
    onKey(event) {
      const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
      const date = parse(this.focused);
      if (offset) date.setDate(date.getDate() + offset);
      else if (event.key === 'Home')
        date.setDate(date.getDate() - ((date.getDay() - this.weekStartsOn + 7) % 7));
      else if (event.key === 'End')
        date.setDate(date.getDate() + 6 - ((date.getDay() - this.weekStartsOn + 7) % 7));
      else if (event.key === 'PageUp' || event.key === 'PageDown') {
        event.preventDefault();
        this.moveMonth((event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1), true);
        return;
      } else return;
      event.preventDefault();
      this.moveTo(format(date));
    },
    root: {
      '@click.outside'() {
        this.close(false);
      },
      '@focusout'(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) this.close(false);
      },
      '@keydown.escape'(event) {
        if (this.open) {
          event.preventDefault();
          event.stopPropagation();
          this.close();
        }
      },
    },
    trigger: {
      type: 'button',
      'aria-haspopup': 'dialog',
      ':id'() {
        return uid(this, 'date-trigger');
      },
      ':disabled'() {
        return this.disabled;
      },
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-controls'() {
        return uid(this, 'calendar');
      },
      '@click'() {
        if (this.open) this.close();
        else this.show();
      },
    },
    calendar: {
      role: 'dialog',
      ':aria-labelledby'() {
        return uid(this, 'date-trigger');
      },
      ':id'() {
        return uid(this, 'calendar');
      },
      'x-show'() {
        return this.open;
      },
    },
    day(date) {
      return {
        type: 'button',
        ':data-date': () => date.value,
        ':disabled': () => this.disabled || !this.isAllowed(date.value),
        ':aria-label': () => date.label,
        ':aria-pressed': () => this.value === date.value,
        ':aria-current': () => (date.value === format(new Date()) ? 'date' : null),
        ':tabindex': () => (date.value === this.focused ? 0 : -1),
        ':data-outside': () => (date.value.slice(0, 7) === this.month.slice(0, 7) ? null : ''),
        '@click': () => this.choose(date.value),
        '@focus': () => {
          this.focused = date.value;
        },
        '@keydown': (event) => this.onKey(event),
      };
    },
  };
}

export default function datePicker(Alpine) {
  Alpine.data('ghostDatePicker', datePickerData);
}
