import { dropdownMenuData } from './dropdown-menu.js';
import { afterShow } from './utils.js';

export function contextMenuData(options = {}) {
  const data = dropdownMenuData(options);
  return Object.assign(data, {
    _eventName: 'context-menu-select',
    x: 0,
    y: 0,
    showAt(x, y) {
      if (this.disabled) return;
      this.x = x;
      this.y = y;
      this.show();
      afterShow(
        this,
        () => this.$refs.menu,
        (panel) => {
          if (!panel) return;
          const viewport = panel.ownerDocument.documentElement;
          this.x = Math.max(0, Math.min(this.x, viewport.clientWidth - panel.offsetWidth));
          this.y = Math.max(0, Math.min(this.y, viewport.clientHeight - panel.offsetHeight));
        },
      );
    },
    trigger: {
      tabindex: '0',
      role: 'button',
      ':id': data.trigger[':id'],
      'aria-haspopup': 'menu',
      ':aria-expanded'() {
        return this.open;
      },
      ':aria-disabled'() {
        return this.disabled;
      },
      ':aria-controls': data.trigger[':aria-controls'],
      '@click'(event) {
        if (this.disabled) return;
        const rect = event.currentTarget.getBoundingClientRect();
        this.showAt(rect.left, rect.bottom);
      },
      '@contextmenu'(event) {
        if (this.disabled) return;
        event.preventDefault();
        this.showAt(event.clientX, event.clientY);
      },
      '@keydown'(event) {
        if (
          this.disabled ||
          !(
            event.key === 'ContextMenu' ||
            event.key === 'Enter' ||
            event.key === ' ' ||
            (event.shiftKey && event.key === 'F10')
          )
        )
          return;
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        this.showAt(rect.left, rect.bottom);
      },
    },
    menu: {
      ...data.menu,
      ':style'() {
        return `position: fixed; left: ${this.x}px; top: ${this.y}px; max-height: calc(100dvh - ${this.y}px); max-width: 100vw; overflow: auto;`;
      },
    },
    root: {
      ...data.root,
      '@resize.window'() {
        this.close(false);
      },
    },
  });
}

export default function contextMenu(Alpine) {
  Alpine.data('ghostContextMenu', contextMenuData);
}
