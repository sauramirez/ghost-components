export function progressData({ value = null, max = 100, valueText = null } = {}) {
  if (!Number.isFinite(max) || max <= 0 || (value !== null && !Number.isFinite(value)))
    throw new RangeError('Progress requires a positive finite max and a finite value or null.');
  return {
    value,
    max,
    valueText,
    get currentValue() {
      return this.value === null ? null : Math.max(0, Math.min(this.max, this.value));
    },
    get percentage() {
      return this.currentValue === null ? null : (this.currentValue / this.max) * 100;
    },
    get state() {
      return this.value === null
        ? 'indeterminate'
        : this.currentValue === this.max
          ? 'complete'
          : 'loading';
    },
    root: {
      role: 'progressbar',
      ':aria-valuemin'() {
        return 0;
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
      ':data-state'() {
        return this.state;
      },
    },
    indicator: {
      'aria-hidden': 'true',
      ':data-state'() {
        return this.state;
      },
      ':style'() {
        return { width: this.percentage === null ? '40%' : `${this.percentage}%` };
      },
    },
  };
}
export default function progress(Alpine) {
  Alpine.data('ghostProgress', progressData);
}
