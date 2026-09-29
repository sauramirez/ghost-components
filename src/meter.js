export function meterData({ value = 0, min = 0, max = 100, valueText = null } = {}) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max || !Number.isFinite(value))
    throw new RangeError('Meter requires finite values and min < max.');
  return {
    value,
    min,
    max,
    valueText,
    get currentValue() {
      return Math.max(this.min, Math.min(this.max, this.value));
    },
    get percentage() {
      return ((this.currentValue - this.min) / (this.max - this.min)) * 100;
    },
    root: {
      role: 'meter',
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
    },
    indicator: {
      ':style'() {
        return { width: `${this.percentage}%` };
      },
      'aria-hidden': 'true',
    },
  };
}
export default function meter(Alpine) {
  Alpine.data('ghostMeter', meterData);
}
