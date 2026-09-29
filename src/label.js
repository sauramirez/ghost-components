import { identity, uid } from './utils.js';

export function labelData({ for: target = null } = {}) {
  return {
    ...identity(),
    target,
    get controlId() {
      return this.target ?? uid(this, 'field');
    },
    label: {
      ':for'() {
        return this.controlId;
      },
    },
    control: {
      ':id'() {
        return this.controlId;
      },
    },
  };
}
export default function label(Alpine) {
  Alpine.data('ghostLabel', labelData);
}
