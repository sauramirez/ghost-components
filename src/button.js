import { emit } from './utils.js';

export function buttonData({ disabled = false, loading = false, pressed = null } = {}) {
  return {
    disabled,
    loading,
    pressed,
    async run(action) {
      if (this.disabled || this.loading) return;
      this.loading = true;
      try {
        return await action();
      } finally {
        this.loading = false;
      }
    },
    control: {
      type: 'button',
      ':disabled'() {
        return this.disabled || this.loading;
      },
      ':aria-busy'() {
        return this.loading;
      },
      ':aria-pressed'() {
        return this.pressed;
      },
      '@click'(event) {
        if (this.disabled || this.loading) {
          event.preventDefault();
          return;
        }
        if (this.pressed !== null) this.pressed = !this.pressed;
        emit(this, 'button-click', { pressed: this.pressed });
      },
    },
  };
}

export default function button(Alpine) {
  Alpine.data('ghostButton', buttonData);
}
