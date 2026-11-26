import { emit } from './utils.js';

function decimals(value) {
  const text = String(value);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

function snap(value, min, max, step) {
  const clamped = Math.max(min, Math.min(max, value));
  const steps = Math.round((clamped - min) / step);
  const precision = Math.max(decimals(min), decimals(step));
  const snapped = Number((min + steps * step).toFixed(precision));
  return Math.max(min, Math.min(max, snapped));
}

export function sliderData({
  value = 0,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  orientation = 'horizontal',
  valueText = null,
} = {}) {
  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min >= max ||
    !Number.isFinite(step) ||
    step <= 0 ||
    !Number.isFinite(value)
  )
    throw new RangeError('Slider requires finite values, min < max, and step > 0.');
  return {
    value: snap(value, min, max, step),
    min,
    max,
    step,
    disabled,
    orientation,
    valueText,
    get currentValue() {
      return snap(this.value, this.min, this.max, this.step);
    },
    get percentage() {
      return ((this.currentValue - this.min) / (this.max - this.min)) * 100;
    },
    set(next) {
      if (this.disabled) return;
      const numeric = Number(next);
      if (!Number.isFinite(numeric)) return;
      const clamped = snap(numeric, this.min, this.max, this.step);
      if (clamped === this.value) return;
      this.value = clamped;
      emit(this, 'slider-change', { value: this.value });
    },
    increment(multiplier = 1) {
      this.set(this.currentValue + this.step * multiplier);
    },
    decrement(multiplier = 1) {
      this.set(this.currentValue - this.step * multiplier);
    },
    onKey(event) {
      if (this.disabled) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.increment(event.shiftKey ? 10 : 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault();
        this.decrement(event.shiftKey ? 10 : 1);
      } else if (event.key === 'PageUp') {
        event.preventDefault();
        this.increment(10);
      } else if (event.key === 'PageDown') {
        event.preventDefault();
        this.decrement(10);
      } else if (event.key === 'Home') {
        event.preventDefault();
        this.set(this.min);
      } else if (event.key === 'End') {
        event.preventDefault();
        this.set(this.max);
      }
    },
    root: {
      ':data-orientation'() {
        return this.orientation;
      },
      ':data-disabled'() {
        return this.disabled ? '' : null;
      },
    },
    control: {
      type: 'range',
      ':min'() {
        return this.min;
      },
      ':max'() {
        return this.max;
      },
      ':step'() {
        return this.step;
      },
      ':value'() {
        return this.currentValue;
      },
      ':disabled'() {
        return this.disabled;
      },
      ':aria-valuemin'() {
        return this.min;
      },
      ':aria-valuemax'() {
        return this.max;
      },
      ':aria-valuenow'() {
        return this.currentValue;
      },
      ':aria-valuetext'() {
        return this.valueText;
      },
      ':aria-orientation'() {
        return this.orientation;
      },
      '@input'(event) {
        this.set(Number(event.target.value));
      },
      '@keydown'(event) {
        this.onKey(event);
      },
    },
    indicator: {
      'aria-hidden': 'true',
      ':style'() {
        return { width: `${this.percentage}%` };
      },
    },
    thumb: {
      type: 'button',
      role: 'slider',
      ':disabled'() {
        return this.disabled;
      },
      ':aria-valuemin'() {
        return this.min;
      },
      ':aria-valuemax'() {
        return this.max;
      },
      ':aria-valuenow'() {
        return this.currentValue;
      },
      ':aria-valuetext'() {
        return this.valueText;
      },
      ':aria-orientation'() {
        return this.orientation;
      },
      ':style'() {
        return { left: `${this.percentage}%` };
      },
      '@keydown'(event) {
        this.onKey(event);
      },
    },
  };
}

export default function slider(Alpine) {
  Alpine.data('ghostSlider', sliderData);
}
