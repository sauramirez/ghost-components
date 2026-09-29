import { emit } from './utils.js';

// Native select preserves mobile pickers, typeahead, keyboard, and form semantics.
export function selectData({
  value = '',
  disabled = false,
  required = false,
  multiple = false,
} = {}) {
  return {
    value: multiple ? [value].flat().filter((v) => v !== '') : value,
    disabled,
    required,
    multiple,
    control: {
      ':disabled'() {
        return this.disabled;
      },
      ':required'() {
        return this.required;
      },
      ':multiple'() {
        return this.multiple;
      },
      'x-model': 'value',
      '@change'(event) {
        this.value = this.multiple
          ? [...event.target.selectedOptions].map((option) => option.value)
          : event.target.value;
        emit(this, 'select-change', { value: this.multiple ? [...this.value] : this.value });
      },
    },
  };
}

export default function select(Alpine) {
  Alpine.data('ghostSelect', selectData);
}
