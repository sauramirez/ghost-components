export function aspectRatioData({ ratio = 1 } = {}) {
  if (!Number.isFinite(ratio) || ratio <= 0)
    throw new RangeError('ratio must be positive and finite.');
  return {
    ratio,
    root: {
      ':style'() {
        return { aspectRatio: String(this.ratio) };
      },
    },
  };
}
export default function aspectRatio(Alpine) {
  Alpine.data('ghostAspectRatio', aspectRatioData);
}
