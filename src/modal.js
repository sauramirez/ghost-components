import { dialogData } from './dialog.js';

export { dialogData as modalData } from './dialog.js';
export default function modal(Alpine) {
  Alpine.data('ghostModal', dialogData);
}
