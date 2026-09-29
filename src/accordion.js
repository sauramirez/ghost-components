import { emit, navigate, uid, identity } from './utils.js';

export function accordionData({ multiple = false, value = [] } = {}) {
  return {
    ...identity(),
    multiple,
    value: multiple ? [...new Set([value].flat())] : [value].flat().slice(0, 1),
    isOpen(key) {
      return this.value.includes(key);
    },
    toggle(key) {
      this.value = this.isOpen(key)
        ? this.value.filter((item) => item !== key)
        : this.multiple
          ? [...this.value, key]
          : [key];
      emit(this, 'accordion-change', { value: [...this.value] });
    },
    trigger(key, disabled = false) {
      return {
        type: 'button',
        'data-ghost-accordion-trigger': '',
        ':id': () => uid(this, 'accordion-trigger', key),
        ':disabled': () => disabled,
        ':aria-expanded': () => this.isOpen(key),
        ':aria-controls': () => uid(this, 'accordion-panel', key),
        '@click': () => {
          if (!disabled) this.toggle(key);
        },
        '@keydown': (event) => navigate(event, '[data-ghost-accordion-trigger]', 'vertical'),
      };
    },
    panel(key) {
      return {
        role: 'region',
        ':id': () => uid(this, 'accordion-panel', key),
        ':aria-labelledby': () => uid(this, 'accordion-trigger', key),
        'x-show': () => this.isOpen(key),
      };
    },
  };
}

export default function accordion(Alpine) {
  Alpine.data('ghostAccordion', accordionData);
}
