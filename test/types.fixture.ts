import ghost, {
  buttonData,
  comboboxData,
  tabs,
  type AlpineInstance,
  type Plugin,
} from 'ghost-components';
import datePicker, { datePickerData } from 'ghost-components/date-picker';
import radioGroup, { radioGroupData } from 'ghost-components/radio-group';
import modal, { modalData } from 'ghost-components/modal';

const alpine: AlpineInstance = { data() {} };
const plugins: Plugin[] = [ghost, tabs, datePicker, radioGroup, modal];
plugins.forEach((plugin) => plugin(alpine));
const combo = comboboxData({ items: [{ value: 'a', label: 'A' }, 'B'] });
combo.choose(combo.filteredItems[0]);
datePickerData({ min: '2024-01-01' }).choose('2024-02-29');
radioGroupData({ name: 'plan', value: 'pro' }).option('free');
modalData({ dismissible: false }).close('confirmed');
const result: Promise<number | undefined> = buttonData().run(async () => 42);
void result;
// @ts-expect-error invalid selection type
comboboxData({ value: {} });
// @ts-expect-error dates use strings
datePickerData({ value: new Date() });

import dateRange, { dateRangeData, type DateRangeValue } from 'ghost-components/date-range';
dateRange(alpine);
const rangeValue: DateRangeValue = { start: '2024-02-29', end: '2024-03-02' };
dateRangeData({ value: rangeValue }).isInRange('2024-03-01');
// @ts-expect-error date ranges require two string endpoints
dateRangeData({ value: '2024-02-29' });
