import { emit, navigate, uid, identity } from './utils.js';

export function tabsData({ value = null, orientation = 'horizontal', manual = false } = {}) {
  return {
    ...identity(),
    value,
    orientation,
    manual,
    select(key) {
      if (this.value === key) return;
      this.value = key;
      emit(this, 'tabs-change', { value: key });
    },
    list: {
      role: 'tablist',
      ':aria-orientation'() {
        return this.orientation;
      },
    },
    tab(key, disabled = false) {
      return {
        type: 'button',
        role: 'tab',
        'data-ghost-tab': '',
        'x-init': () => {
          if (this.value === null && !disabled) this.value = key;
        },
        ':id': () => uid(this, 'tab', key),
        ':aria-controls': () => uid(this, 'tabpanel', key),
        ':aria-selected': () => this.value === key,
        ':tabindex': () => (this.value === key ? 0 : -1),
        ':disabled': () => disabled,
        '@click': () => {
          if (!disabled) this.select(key);
        },
        '@keydown': (event) => {
          const target = navigate(event, '[data-ghost-tab]', this.orientation);
          if (target && !this.manual) target.click();
        },
      };
    },
    panel(key) {
      return {
        role: 'tabpanel',
        tabindex: '0',
        ':id': () => uid(this, 'tabpanel', key),
        ':aria-labelledby': () => uid(this, 'tab', key),
        'x-show': () => this.value === key,
      };
    },
  };
}

export default function tabs(Alpine) {
  Alpine.data('ghostTabs', tabsData);
}
