import { comboboxData } from './combobox.js';
import { emit } from './utils.js';

export function commandData(options = {}) {
  const data = comboboxData(options);
  return Object.assign(data, {
    open: true,
    close() {
      this.query = '';
      this.active = -1;
    },
    choose(item) {
      const current = this.items.find((entry) => entry.value === item?.value);
      if (this.disabled || !current || current.disabled) return;
      this.value = current.value;
      emit(this, 'command-select', { value: this.value, item: { ...current } });
    },
    control: {
      ...data.control,
      ':value'() {
        return this.query;
      },
      '@input'(event) {
        this.query = event.target.value;
        this.active = this.filteredItems.findIndex((item) => !item.disabled);
      },
    },
  });
}

export default function command(Alpine) {
  Alpine.data('ghostCommand', commandData);
}
