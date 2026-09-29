export function separatorData({ orientation = 'horizontal', decorative = true } = {}) {
  if (!['horizontal', 'vertical'].includes(orientation))
    throw new RangeError('Invalid separator orientation.');
  return {
    orientation,
    decorative,
    root: {
      ':role'() {
        return this.decorative ? 'none' : 'separator';
      },
      ':aria-hidden'() {
        return this.decorative ? 'true' : null;
      },
      ':aria-orientation'() {
        return this.decorative ? null : this.orientation;
      },
      ':data-orientation'() {
        return this.orientation;
      },
    },
  };
}
export default function separator(Alpine) {
  Alpine.data('ghostSeparator', separatorData);
}
