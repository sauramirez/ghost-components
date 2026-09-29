import { emit } from './utils.js';

export function cardData({ selected = false, disabled = false } = {}) {
  return {
    selected,
    disabled,
    toggle() {
      if (this.disabled) return;
      this.selected = !this.selected;
      emit(this, 'card-change', { selected: this.selected });
    },
    panel: {
      ':data-selected'() {
        return this.selected ? '' : null;
      },
    },
    control: {
      type: 'button',
      ':disabled'() {
        return this.disabled;
      },
      ':aria-pressed'() {
        return this.selected;
      },
      '@click'() {
        this.toggle();
      },
    },
  };
}

export default function card(Alpine) {
  Alpine.data('ghostCard', cardData);
}
