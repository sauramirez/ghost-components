import accordion from './accordion.js';
import button from './button.js';
import buttonGroup from './button-group.js';
import card from './card.js';
import carousel from './carousel.js';
import combobox from './combobox.js';
import datePicker from './date-picker.js';
import dateRange from './date-range.js';
import dialog from './dialog.js';
import input from './input.js';
import modal from './modal.js';
import notifications from './notifications.js';
import radioGroup from './radio-group.js';
import select from './select.js';
import tabs from './tabs.js';
import toggle from './toggle.js';
import tooltip from './tooltip.js';

export {
  accordion,
  button,
  buttonGroup,
  card,
  carousel,
  combobox,
  datePicker,
  dateRange,
  dialog,
  input,
  modal,
  notifications,
  radioGroup,
  select,
  tabs,
  toggle,
  tooltip,
};
export { accordionData } from './accordion.js';
export { buttonData } from './button.js';
export { buttonGroupData } from './button-group.js';
export { cardData } from './card.js';
export { carouselData } from './carousel.js';
export { comboboxData } from './combobox.js';
export { datePickerData } from './date-picker.js';
export { dateRangeData } from './date-range.js';
export { dialogData } from './dialog.js';
export { inputData } from './input.js';
export { modalData } from './modal.js';
export { notificationsData } from './notifications.js';
export { radioGroupData } from './radio-group.js';
export { selectData } from './select.js';
export { tabsData } from './tabs.js';
export { toggleData } from './toggle.js';
export { tooltipData } from './tooltip.js';

export default function ghost(Alpine) {
  accordion(Alpine);
  button(Alpine);
  buttonGroup(Alpine);
  card(Alpine);
  carousel(Alpine);
  combobox(Alpine);
  datePicker(Alpine);
  dateRange(Alpine);
  dialog(Alpine);
  input(Alpine);
  modal(Alpine);
  notifications(Alpine);
  radioGroup(Alpine);
  select(Alpine);
  tabs(Alpine);
  toggle(Alpine);
  tooltip(Alpine);
}
