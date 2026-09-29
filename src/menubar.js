import { dropdownMenuData } from './dropdown-menu.js';
import { normalizeItems, uid } from './utils.js';

export function menubarData({ menus = [], disabled = false } = {}) {
  const data = dropdownMenuData({ disabled });
  const menuBindings = data.menu;
  Object.assign(data, {
    menus: menus.map((menu) => ({ ...menu, items: normalizeItems(menu.items ?? []) })),
    activeMenu: Math.max(
      0,
      menus.findIndex((menu) => !menu.disabled),
    ),
    _eventName: 'menubar-select',
    focusTrigger() {
      this.$refs.bar?.querySelector(`[data-bar-index="${this.activeMenu}"]`)?.focus();
    },
    close(restoreFocus = true) {
      const wasOpen = this.open;
      this.open = false;
      this.active = -1;
      this._search = '';
      if (wasOpen && restoreFocus) this.focusTrigger();
    },
    openMenu(index, last = false) {
      if (this.disabled || !this.menus[index] || this.menus[index].disabled) return;
      this.activeMenu = index;
      this.show(last);
    },
    moveMenu(step, open = this.open) {
      for (let offset = 1; offset <= this.menus.length; offset++) {
        const index = (this.activeMenu + offset * step + this.menus.length * 2) % this.menus.length;
        if (!this.menus[index].disabled) {
          this.activeMenu = index;
          if (open) this.openMenu(index);
          else this.focusTrigger();
          return;
        }
      }
    },
    bar: { role: 'menubar', 'aria-orientation': 'horizontal' },
    menu: {
      ...menuBindings,
      ':aria-labelledby'() {
        return uid(this, 'bar-trigger', this.activeMenu);
      },
      '@keydown'(event) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          this.moveMenu(event.key === 'ArrowRight' ? 1 : -1, true);
        } else this.onKey(event);
      },
    },
    menuTrigger(index) {
      return {
        type: 'button',
        role: 'menuitem',
        'aria-haspopup': 'menu',
        ':id': () => uid(this, 'bar-trigger', index),
        ':data-bar-index': () => index,
        ':disabled': () => this.disabled || !!this.menus[index]?.disabled,
        ':tabindex': () => (this.activeMenu === index ? 0 : -1),
        ':aria-expanded': () => this.open && this.activeMenu === index,
        ':aria-controls': () => uid(this, 'menu'),
        '@focus': () => {
          if (!this.open) this.activeMenu = index;
        },
        '@click': () => {
          if (this.open && this.activeMenu === index) this.close();
          else this.openMenu(index);
        },
        '@keydown': (event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            this.moveMenu(event.key === 'ArrowRight' ? 1 : -1, false);
            if (this.open) this.openMenu(this.activeMenu);
          } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            this.activeMenu = event.key === 'Home' ? this.menus.length - 1 : 0;
            this.moveMenu(event.key === 'Home' ? 1 : -1, this.open);
          } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            this.openMenu(index, event.key === 'ArrowUp');
          }
        },
      };
    },
  });
  Object.defineProperty(data, 'items', {
    enumerable: true,
    configurable: true,
    get() {
      return this.menus[this.activeMenu]?.items ?? [];
    },
  });
  data.setItems = function (items) {
    if (this.menus[this.activeMenu]) this.menus[this.activeMenu].items = normalizeItems(items);
    this.active = -1;
  };
  return data;
}

export default function menubar(Alpine) {
  Alpine.data('ghostMenubar', menubarData);
}
