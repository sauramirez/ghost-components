export function emit(context, name, detail) {
  context.$dispatch?.(`ghost:${name}`, detail);
}

export function uid(context, name, key) {
  return `${context._ghostId}-${name}${key === undefined ? '' : `-${encodeURIComponent(key)}`}`;
}

export function identity() {
  return {
    _ghostId: null,
    init() {
      this._ghostId = this.$id('ghost');
    },
  };
}

export function afterShow(context, getPanel, callback) {
  context.$nextTick(() => {
    const panel = getPanel();
    const raf = panel?.ownerDocument?.defaultView?.requestAnimationFrame;
    if (panel?.style?.display === 'none' && raf) raf(() => callback(panel));
    else callback(panel);
  });
}

// Restrict keyboard navigation to this component, excluding nested instances.
export function navigate(event, selector, orientation = 'horizontal') {
  const root = event.currentTarget.closest('[x-data]');
  const items = [...root.querySelectorAll(selector)].filter(
    (el) =>
      el.closest('[x-data]') === root &&
      !el.disabled &&
      el.getAttribute('aria-disabled') !== 'true',
  );
  const current = items.indexOf(event.currentTarget);
  const keys = orientation === 'vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
  let index;
  if (event.key === 'Home') index = 0;
  else if (event.key === 'End') index = items.length - 1;
  else if (event.key === keys[0]) index = (current - 1 + items.length) % items.length;
  else if (event.key === keys[1]) index = (current + 1) % items.length;
  else return null;
  event.preventDefault();
  items[index]?.focus();
  return items[index] ?? null;
}

export function normalizeItems(items) {
  return items.map((item) =>
    typeof item === 'object' && item !== null
      ? { ...item, label: String(item.label ?? item.value), disabled: !!item.disabled }
      : { value: item, label: String(item), disabled: false },
  );
}
