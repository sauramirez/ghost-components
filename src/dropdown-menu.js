import { afterShow, emit, identity, normalizeItems, uid } from './utils.js';

export function dropdownMenuData({ items = [], disabled = false } = {}) {
  return {
    ...identity(),
    items: normalizeItems(items),
    disabled,
    open: false,
    active: -1,
    _eventName: 'dropdown-menu-select',
    _search: '',
    _searchedAt: 0,
    setItems(items) {
      this.items = normalizeItems(items);
      this.active = -1;
    },
    show(last = false) {
      if (this.disabled) return;
      this.open = true;
      this.active = -1;
      this.move(last ? -1 : 1);
    },
    close(restoreFocus = true) {
      const wasOpen = this.open;
      this.open = false;
      this.active = -1;
      this._search = '';
      if (wasOpen && restoreFocus) this.$refs.trigger?.focus();
    },
    focusItem() {
      afterShow(
        this,
        () => this.$refs.menu,
        (panel) => {
          const item = panel?.querySelector(`[data-menu-index="${this.active}"]`);
          (item ?? panel)?.focus();
        },
      );
    },
    move(step) {
      if (this.disabled) return;
      const count = this.items.length;
      for (let offset = 1; offset <= count; offset++) {
        const start = this.active < 0 && step < 0 ? 0 : this.active;
        const index = (start + step * offset + count * 2) % count;
        if (!this.items[index].disabled) {
          this.active = index;
          this.focusItem();
          return;
        }
      }
      this.active = -1;
      this.focusItem();
    },
    choose(item) {
      const current = this.items.find((entry) => entry.value === item?.value);
      if (this.disabled || !current || current.disabled) return;
      this.close();
      emit(this, this._eventName, { value: current.value, item: { ...current } });
    },
    onKey(event) {
      if (event.isComposing || this.disabled) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.move(event.key === 'ArrowDown' ? 1 : -1);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        this.active = -1;
        this.move(event.key === 'Home' ? 1 : -1);
      } else if (event.key === 'Tab') {
        this.close();
      } else if (
        event.key.length === 1 &&
        event.key !== ' ' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        const now = Date.now();
        this._search =
          (now - this._searchedAt < 700 ? this._search : '') + event.key.toLocaleLowerCase();
        this._searchedAt = now;
        const query = [...this._search].every((char) => char === this._search[0])
          ? this._search[0]
          : this._search;
        for (let offset = 1; offset <= this.items.length; offset++) {
          const index = (this.active + offset) % this.items.length;
          if (
            !this.items[index].disabled &&
            this.items[index].label.toLocaleLowerCase().startsWith(query)
          ) {
            this.active = index;
            this.focusItem();
            break;
          }
        }
      }
    },
    root: {
      '@click.outside'() {
        this.close(false);
      },
      '@focusout'(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) this.close(false);
      },
      '@keydown.escape'(event) {
        if (!this.open) return;
        event.preventDefault();
        event.stopPropagation();
        this.close();
      },
    },
    trigger: {
      type: 'button',
      'aria-haspopup': 'menu',
      ':id'() {
        return uid(this, 'menu-trigger');
      },
      ':disabled'() {
        return this.disabled;
      },
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-controls'() {
        return uid(this, 'menu');
      },
      '@click'() {
        if (this.open) this.close();
        else this.show();
      },
      '@keydown'(event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          this.show(event.key === 'ArrowUp');
        }
      },
    },
    menu: {
      role: 'menu',
      ':aria-labelledby'() {
        return uid(this, 'menu-trigger');
      },
      tabindex: '-1',
      ':id'() {
        return uid(this, 'menu');
      },
      'x-show'() {
        return this.open;
      },
      '@keydown'(event) {
        this.onKey(event);
      },
    },
    item(item, index) {
      const current = () => this.items.find((entry) => entry.value === item.value);
      return {
        type: 'button',
        role: 'menuitem',
        ':data-menu-index': () => index,
        ':tabindex': () => (this.active === index ? 0 : -1),
        ':disabled': () => this.disabled || !current() || current().disabled,
        ':aria-disabled': () => this.disabled || !current() || current().disabled,
        ':data-active': () => (this.active === index ? '' : null),
        '@focus': () => {
          this.active = index;
        },
        '@click': () => this.choose(current()),
      };
    },
  };
}

export default function dropdownMenu(Alpine) {
  Alpine.data('ghostDropdownMenu', dropdownMenuData);
}
