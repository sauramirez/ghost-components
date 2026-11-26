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

import dateTime, { dateTimeData } from 'ghost-components/date-time';
dateTime(alpine);
const appointment = dateTimeData({ value: '2024-02-29T14:30' });
appointment.setTime('09:00');
appointment.confirm();
// @ts-expect-error datetime values must be strings
dateTimeData({ value: new Date() });

import command, { commandData } from 'ghost-components/command';
command(alpine);
commandData();
import contextMenu, { contextMenuData } from 'ghost-components/context-menu';
contextMenu(alpine);
contextMenuData();
import dropdownMenu, { dropdownMenuData } from 'ghost-components/dropdown-menu';
dropdownMenu(alpine);
dropdownMenuData();
import menubar, { menubarData } from 'ghost-components/menubar';
menubar(alpine);
menubarData();
import navigationMenu, { navigationMenuData } from 'ghost-components/navigation-menu';
navigationMenu(alpine);
navigationMenuData();
import pagination, { paginationData } from 'ghost-components/pagination';
pagination(alpine);
paginationData();
import toolbar, { toolbarData } from 'ghost-components/toolbar';
toolbar(alpine);
toolbarData();

import aspectRatio, { aspectRatioData } from 'ghost-components/aspect-ratio';
aspectRatio(alpine);
aspectRatioData();
import avatar, { avatarData } from 'ghost-components/avatar';
avatar(alpine);
avatarData();
import collapsible, { collapsibleData } from 'ghost-components/collapsible';
collapsible(alpine);
collapsibleData();
import label, { labelData } from 'ghost-components/label';
label(alpine);
labelData();
import meter, { meterData } from 'ghost-components/meter';
meter(alpine);
meterData();
import progress, { progressData } from 'ghost-components/progress';
progress(alpine);
progressData();
import separator, { separatorData } from 'ghost-components/separator';
separator(alpine);
separatorData();
import checkbox, { checkboxData } from 'ghost-components/checkbox';
checkbox(alpine);
checkboxData({ value: 'indeterminate' }).toggle();
import linkPreview, { linkPreviewData } from 'ghost-components/link-preview';
linkPreview(alpine);
linkPreviewData({ openDelay: 100 }).hide(true);
import pinInput, { pinInputData } from 'ghost-components/pin-input';
pinInput(alpine);
pinInputData({ length: 4, numeric: true }).paste('1234');
import popover, { popoverData } from 'ghost-components/popover';
popover(alpine);
popoverData({ open: false }).toggle();
import ratingGroup, { ratingGroupData } from 'ghost-components/rating-group';
ratingGroup(alpine);
ratingGroupData({ max: 5, value: 3 }).select(4);
import slider, { sliderData } from 'ghost-components/slider';
slider(alpine);
sliderData({ min: 0, max: 100, step: 5 }).increment();
