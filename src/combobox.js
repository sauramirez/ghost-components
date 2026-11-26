import { afterShow, emit, uid, identity, normalizeItems } from './utils.js';

export function comboboxData({ items = [], value = null, disabled = false } = {}) {
  return {
    ...identity(),
    items: normalizeItems(items),
    value,
    disabled,
    query: '',
    open: false,
    active: -1,
    get selected() {
      return this.items.find((item) => item.value === this.value) ?? null;
    },
    get filteredItems() {
      const query = this.query.trim().toLocaleLowerCase();
      return this.items.filter((item) => item.label.toLocaleLowerCase().includes(query));
    },
    setItems(items) {
      this.items = normalizeItems(items);
      this.active = -1;
    },
    show() {
      if (this.disabled) return;
      this.open = true;
      this.active = this.filteredItems.findIndex(
        (item) => !item.disabled && item.value === this.value,
      );
    },
    close() {
      this.open = false;
      this.query = '';
      this.active = -1;
    },
    choose(item) {
      if (!item || item.disabled || this.disabled) return;
      this.value = item.value;
      this.close();
      emit(this, 'combobox-change', { value: this.value, item: { ...item } });
    },
    move(step) {
      if (this.disabled) return;
      if (!this.open) this.show();
      const items = this.filteredItems;
      for (let offset = 1; offset <= items.length; offset++) {
        const start = this.active < 0 && step < 0 ? 0 : this.active;
        const index = (start + step * offset + items.length * 2) % items.length;
        if (!items[index].disabled) {
          this.active = index;
          afterShow(
            this,
            () => this.$refs.listbox,
            (panel) =>
              panel?.querySelector('[data-active]')?.scrollIntoView?.({ block: 'nearest' }),
          );
          return;
        }
      }
      this.active = -1;
    },
    root: {
      '@click.outside'() {
        this.close();
      },
      '@focusout'(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) this.close();
      },
    },
    control: {
      role: 'combobox',
      autocomplete: 'off',
      'aria-autocomplete': 'list',
      'aria-haspopup': 'listbox',
      ':disabled'() {
        return this.disabled;
      },
      ':value'() {
        return this.open ? this.query : (this.selected?.label ?? '');
      },
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-controls'() {
        return uid(this, 'listbox');
      },
      ':aria-activedescendant'() {
        return this.open && this.filteredItems[this.active]
          ? uid(this, 'option', this.filteredItems[this.active].value)
          : null;
      },
      '@focus'() {
        this.show();
      },
      '@click'() {
        if (!this.open) this.show();
      },
      '@input'(event) {
        this.query = event.target.value;
        this.open = true;
        this.active = -1;
      },
      '@keydown'(event) {
        if (event.isComposing || this.disabled) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          this.move(event.key === 'ArrowDown' ? 1 : -1);
        } else if (event.key === 'Enter' && this.open) {
          event.preventDefault();
          this.choose(this.filteredItems[this.active]);
        } else if (event.key === 'Escape' && this.open) {
          event.preventDefault();
          event.stopPropagation();
          this.close();
        } else if (event.key === 'Tab') this.close();
      },
    },
    listbox: {
      role: 'listbox',
      ':id'() {
        return uid(this, 'listbox');
      },
      'x-show'() {
        return this.open;
      },
    },
    option(item) {
      const key = item.value;
      const current = () => this.items.find((option) => option.value === key);
      return {
        role: 'option',
        ':id': () => uid(this, 'option', key),
        ':aria-selected': () => this.value === key,
        ':aria-disabled': () => this.disabled || (current()?.disabled ?? true),
        ':data-active': () => (this.filteredItems[this.active]?.value === key ? '' : null),
        '@pointermove': () => {
          if (!current()?.disabled)
            this.active = this.filteredItems.findIndex((option) => option.value === key);
        },
        '@mousedown.prevent': () => {},
        '@click': () => this.choose(current()),
      };
    },
  };
}

export default function combobox(Alpine) {
  Alpine.data('ghostCombobox', comboboxData);
}
