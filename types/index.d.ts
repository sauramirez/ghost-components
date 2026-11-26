/** Minimal structural Alpine API; compatible with Alpine.plugin(). */
export interface AlpineInstance {
  data(name: string, provider: (...args: any[]) => any): void;
}
export type Plugin = (Alpine: AlpineInstance) => void;
export type Key = string | number;
export type Bindings = Record<string, string | number | boolean | null | ((...args: any[]) => any)>;
export interface Identity {
  _ghostId: string | null;
  init(): void;
}
export interface AccordionOptions {
  value?: Key | Key[];
  multiple?: boolean;
}
export interface AccordionData extends Identity {
  value: Key[];
  multiple: boolean;
  isOpen(key: Key): boolean;
  toggle(key: Key): void;
  trigger(key: Key, disabled?: boolean): Bindings;
  panel(key: Key): Bindings;
}
export interface ButtonOptions {
  disabled?: boolean;
  loading?: boolean;
  pressed?: boolean | null;
}
export interface ButtonData {
  disabled: boolean;
  loading: boolean;
  pressed: boolean | null;
  control: Bindings;
  run<T>(action: () => T | Promise<T>): Promise<T | undefined>;
}
export interface ButtonGroupOptions {
  value?: Key | Key[] | null;
  multiple?: boolean;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
}
export interface ButtonGroupData {
  focusedItem: Key | null;
  value: Key | Key[] | null;
  multiple: boolean;
  disabled: boolean;
  orientation: string;
  group: Bindings;
  isSelected(key: Key): boolean;
  select(key: Key): void;
  item(key: Key, disabled?: boolean): Bindings;
}
export interface CardOptions {
  selected?: boolean;
  disabled?: boolean;
}
export interface CardData {
  selected: boolean;
  disabled: boolean;
  toggle(): void;
  panel: Bindings;
  control: Bindings;
}
export interface CarouselOptions {
  count?: number;
  value?: number;
  loop?: boolean;
  interval?: number;
}
export interface CarouselData {
  count: number;
  value: number;
  loop: boolean;
  interval: number;
  playing: boolean;
  readonly canPrevious: boolean;
  readonly canNext: boolean;
  init(): void;
  go(index: number): void;
  next(): void;
  previous(): void;
  play(): void;
  pause(): void;
  destroy(): void;
  root: Bindings;
  track: Bindings;
  previousButton: Bindings;
  nextButton: Bindings;
  slide(index: number): Bindings;
  indicator(index: number): Bindings;
}
export interface ComboboxItem {
  value: Key;
  label: string;
  disabled?: boolean;
}
export interface ComboboxOptions {
  items?: (Key | ComboboxItem)[];
  value?: Key | null;
  disabled?: boolean;
}
export interface ComboboxData extends Identity {
  items: ComboboxItem[];
  value: Key | null;
  disabled: boolean;
  query: string;
  open: boolean;
  active: number;
  readonly selected: ComboboxItem | null;
  readonly filteredItems: ComboboxItem[];
  setItems(items: (Key | ComboboxItem)[]): void;
  show(): void;
  close(): void;
  choose(item?: ComboboxItem): void;
  move(step: number): void;
  root: Bindings;
  control: Bindings;
  listbox: Bindings;
  option(item: ComboboxItem, index: number): Bindings;
}
export interface DatePickerOptions {
  value?: string;
  min?: string;
  max?: string;
  locale?: string;
  weekStartsOn?: number;
  disabled?: boolean;
}
export interface CalendarDay {
  value: string;
  day: number;
  currentMonth: boolean;
  disabled: boolean;
  label: string;
}
export interface DatePickerData extends Identity {
  value: string;
  min: string;
  max: string;
  locale: string;
  weekStartsOn: number;
  disabled: boolean;
  open: boolean;
  focused: string;
  month: string;
  readonly monthLabel: string;
  readonly weekdays: string[];
  readonly days: CalendarDay[];
  isAllowed(value: string): boolean;
  show(): void;
  close(restoreFocus?: boolean): void;
  focusDay(): void;
  choose(value: string): void;
  clear(): void;
  moveMonth(amount: number, focus?: boolean): void;
  moveTo(value: string, focus?: boolean): void;
  onKey(event: KeyboardEvent): void;
  root: Bindings;
  trigger: Bindings;
  calendar: Bindings;
  day(date: CalendarDay): Bindings;
}
export interface DateRangeValue {
  start: string;
  end: string;
}
export interface DateRangeOptions extends Omit<DatePickerOptions, 'value'> {
  value?: DateRangeValue;
}
export interface DateRangeData extends Omit<DatePickerData, 'value'> {
  value: DateRangeValue;
  isSelected(value: string): boolean;
  isInRange(value: string): boolean;
}
/** value uses local YYYY-MM-DDTHH:mm; min/max use date-only YYYY-MM-DD. */
export interface DateTimeOptions extends DatePickerOptions {}
export interface DateTimeData extends DatePickerData {
  selectedDate: string;
  time: string;
  readonly canConfirm: boolean;
  setTime(time: string): void;
  confirm(): void;
  timeControl: Bindings;
  confirmButton: Bindings;
}
export interface DialogOptions {
  open?: boolean;
  dismissible?: boolean;
}
export interface DialogData extends Identity {
  open: boolean;
  dismissible: boolean;
  init(): void;
  sync(): void;
  show(): void;
  close(value?: string): void;
  destroy(): void;
  trigger: Bindings;
  closeButton: Bindings;
  panel: Bindings;
}
export interface InputOptions {
  describedBy?: string;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  validate?: ((value: string) => string | null | undefined) | null;
}
export interface InputData extends Identity {
  describedBy: string;
  errorMessage: Bindings;
  value: string;
  disabled: boolean;
  required: boolean;
  touched: boolean;
  error: string;
  check(element?: HTMLInputElement | HTMLTextAreaElement): boolean;
  set(value: string, element?: HTMLInputElement | HTMLTextAreaElement): void;
  control: Bindings;
}
export interface NotificationOptions {
  type?: string;
  duration?: number;
}
export interface NotificationItem {
  id: number;
  message: string;
  type: string;
  duration: number;
}
export interface NotificationsOptions {
  duration?: number;
  max?: number;
  stacked?: boolean;
  visible?: number;
  expanded?: boolean;
}
export interface NotificationsData {
  items: NotificationItem[];
  duration: number;
  max: number;
  stacked: boolean;
  visible: number;
  expanded: boolean;
  stackIndex(id: number): number;
  isVisible(id: number): boolean;
  push(message: string, options?: NotificationOptions): number;
  dismiss(id: number): void;
  pause(id: number): void;
  resume(id: number): void;
  pauseAll(): void;
  resumeAll(): void;
  expand(): void;
  collapse(): void;
  clear(): void;
  destroy(): void;
  root: Bindings;
  region: Bindings;
  notification(id: number): Bindings;
}
export interface RadioGroupOptions {
  value?: Key | null;
  name?: string | null;
  disabled?: boolean;
}
export interface RadioGroupData extends Identity {
  value: Key | null;
  name: string | null;
  disabled: boolean;
  option(key: Key, disabled?: boolean): Bindings;
}
export interface SelectOptions {
  value?: string | string[];
  disabled?: boolean;
  required?: boolean;
  multiple?: boolean;
}
export interface SelectData {
  value: string | string[];
  disabled: boolean;
  required: boolean;
  multiple: boolean;
  control: Bindings;
}
export interface TabsOptions {
  value?: Key | null;
  orientation?: 'horizontal' | 'vertical';
  manual?: boolean;
}
export interface TabsData extends Identity {
  value: Key | null;
  orientation: string;
  manual: boolean;
  select(key: Key): void;
  list: Bindings;
  tab(key: Key, disabled?: boolean): Bindings;
  panel(key: Key): Bindings;
}
export interface ToggleOptions {
  value?: boolean;
  disabled?: boolean;
}
export interface ToggleData {
  value: boolean;
  disabled: boolean;
  toggle(): void;
  control: Bindings;
}
export interface TooltipOptions {
  delay?: number;
}
export interface TooltipData extends Identity {
  open: boolean;
  delay: number;
  show(): void;
  hide(): void;
  destroy(): void;
  root: Bindings;
  trigger: Bindings;
  content: Bindings;
}

export function accordionData(options?: AccordionOptions): AccordionData;
export function buttonData(options?: ButtonOptions): ButtonData;
export function buttonGroupData(options?: ButtonGroupOptions): ButtonGroupData;
export function cardData(options?: CardOptions): CardData;
export function carouselData(options?: CarouselOptions): CarouselData;
export function comboboxData(options?: ComboboxOptions): ComboboxData;
export function datePickerData(options?: DatePickerOptions): DatePickerData;
export function dateRangeData(options?: DateRangeOptions): DateRangeData;
export function dateTimeData(options?: DateTimeOptions): DateTimeData;
export function dialogData(options?: DialogOptions): DialogData;
export function inputData(options?: InputOptions): InputData;
export function modalData(options?: DialogOptions): DialogData;
export function notificationsData(options?: NotificationsOptions): NotificationsData;
export function radioGroupData(options?: RadioGroupOptions): RadioGroupData;
export function selectData(options?: SelectOptions): SelectData;
export function tabsData(options?: TabsOptions): TabsData;
export function toggleData(options?: ToggleOptions): ToggleData;
export function tooltipData(options?: TooltipOptions): TooltipData;

export const accordion: Plugin;
export const button: Plugin;
export const buttonGroup: Plugin;
export const card: Plugin;
export const carousel: Plugin;
export const combobox: Plugin;
export const datePicker: Plugin;
export const dateRange: Plugin;
export const dateTime: Plugin;
export const dialog: Plugin;
export const input: Plugin;
export const modal: Plugin;
export const notifications: Plugin;
export const radioGroup: Plugin;
export const select: Plugin;
export const tabs: Plugin;
export const toggle: Plugin;
export const tooltip: Plugin;
declare const ghost: Plugin;
export default ghost;

export interface CommandOptions extends ComboboxOptions {}
export interface CommandData extends ComboboxData {}
export interface MenuItem {
  value: Key;
  label: string;
  disabled?: boolean;
}
export interface DropdownMenuOptions {
  items?: (Key | MenuItem)[];
  disabled?: boolean;
}
export interface DropdownMenuData extends Identity {
  items: MenuItem[];
  disabled: boolean;
  open: boolean;
  active: number;
  setItems(items: (Key | MenuItem)[]): void;
  show(last?: boolean): void;
  close(restoreFocus?: boolean): void;
  focusItem(): void;
  move(step: number): void;
  choose(item?: MenuItem): void;
  onKey(event: KeyboardEvent): void;
  root: Bindings;
  trigger: Bindings;
  menu: Bindings;
  item(item: MenuItem, index: number): Bindings;
}
export interface ContextMenuOptions extends DropdownMenuOptions {}
export interface ContextMenuData extends DropdownMenuData {
  x: number;
  y: number;
  showAt(x: number, y: number): void;
}
export interface MenubarMenu {
  value: Key;
  label: string;
  disabled?: boolean;
  items?: (Key | MenuItem)[];
}
export interface MenubarOptions {
  menus?: MenubarMenu[];
  disabled?: boolean;
}
export interface MenubarData extends DropdownMenuData {
  menus: MenubarMenu[];
  activeMenu: number;
  bar: Bindings;
  focusTrigger(): void;
  openMenu(index: number, last?: boolean): void;
  moveMenu(step: number, open?: boolean): void;
  menuTrigger(index: number): Bindings;
}
export interface NavigationMenuOptions {
  value?: Key | null;
  disabled?: boolean;
}
export interface NavigationMenuData extends Identity {
  value: Key | null;
  disabled: boolean;
  toggle(key: Key): void;
  close(restoreFocus?: boolean): void;
  root: Bindings;
  trigger(key: Key, disabled?: boolean): Bindings;
  panel(key: Key): Bindings;
  link: Bindings;
}
export interface PaginationOptions {
  total?: number;
  pageSize?: number;
  value?: number;
  siblings?: number;
  disabled?: boolean;
}
export interface PaginationData {
  total: number;
  pageSize: number;
  value: number;
  siblings: number;
  disabled: boolean;
  readonly pageCount: number;
  readonly currentPage: number;
  readonly pages: (number | 'ellipsis')[];
  readonly canPrevious: boolean;
  readonly canNext: boolean;
  go(page: number): void;
  previous(): void;
  next(): void;
  root: Bindings;
  previousButton: Bindings;
  nextButton: Bindings;
  page(page: number): Bindings;
}
export interface ToolbarOptions {
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
}
export interface ToolbarData {
  orientation: string;
  disabled: boolean;
  focusedItem: Key | null;
  root: Bindings;
  item(key: Key, disabled?: boolean): Bindings;
}
export function commandData(options?: CommandOptions): CommandData;
export const command: Plugin;
export function contextMenuData(options?: ContextMenuOptions): ContextMenuData;
export const contextMenu: Plugin;
export function dropdownMenuData(options?: DropdownMenuOptions): DropdownMenuData;
export const dropdownMenu: Plugin;
export function menubarData(options?: MenubarOptions): MenubarData;
export const menubar: Plugin;
export function navigationMenuData(options?: NavigationMenuOptions): NavigationMenuData;
export const navigationMenu: Plugin;
export function paginationData(options?: PaginationOptions): PaginationData;
export const pagination: Plugin;
export function toolbarData(options?: ToolbarOptions): ToolbarData;
export const toolbar: Plugin;

export interface AspectRatioOptions {
  ratio?: number;
}
export interface AspectRatioData {
  ratio: number;
  root: Bindings;
}
export interface AvatarOptions {
  src?: string;
  alt?: string;
}
export interface AvatarData {
  src: string;
  alt: string;
  status: 'idle' | 'loading' | 'loaded' | 'error';
  init(): void;
  checkImage(): void;
  setStatus(status: 'loaded' | 'error'): void;
  root: Bindings;
  image: Bindings;
  fallback: Bindings;
}
export interface CollapsibleOptions {
  open?: boolean;
  disabled?: boolean;
}
export interface CollapsibleData extends Identity {
  open: boolean;
  disabled: boolean;
  toggle(): void;
  root: Bindings;
  trigger: Bindings;
  panel: Bindings;
}
export interface LabelOptions {
  for?: string | null;
}
export interface LabelData extends Identity {
  target: string | null;
  readonly controlId: string;
  label: Bindings;
  control: Bindings;
}
export interface MeterOptions {
  value?: number;
  min?: number;
  max?: number;
  valueText?: string | null;
}
export interface MeterData {
  value: number;
  min: number;
  max: number;
  valueText: string | null;
  readonly currentValue: number;
  readonly percentage: number;
  root: Bindings;
  indicator: Bindings;
}
export interface ProgressOptions {
  value?: number | null;
  max?: number;
  valueText?: string | null;
}
export interface ProgressData {
  value: number | null;
  max: number;
  valueText: string | null;
  readonly currentValue: number | null;
  readonly percentage: number | null;
  readonly state: 'indeterminate' | 'complete' | 'loading';
  root: Bindings;
  indicator: Bindings;
}
export interface SeparatorOptions {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
}
export interface SeparatorData {
  orientation: string;
  decorative: boolean;
  root: Bindings;
}
export function aspectRatioData(options?: AspectRatioOptions): AspectRatioData;
export const aspectRatio: Plugin;
export function avatarData(options?: AvatarOptions): AvatarData;
export const avatar: Plugin;
export function collapsibleData(options?: CollapsibleOptions): CollapsibleData;
export const collapsible: Plugin;
export function labelData(options?: LabelOptions): LabelData;
export const label: Plugin;
export function meterData(options?: MeterOptions): MeterData;
export const meter: Plugin;
export function progressData(options?: ProgressOptions): ProgressData;
export const progress: Plugin;
export function separatorData(options?: SeparatorOptions): SeparatorData;
export const separator: Plugin;

export interface CheckboxOptions {
  value?: boolean | 'indeterminate';
  indeterminate?: boolean;
  disabled?: boolean;
  required?: boolean;
}
export interface CheckboxData {
  value: boolean;
  indeterminate: boolean;
  disabled: boolean;
  required: boolean;
  readonly state: 'checked' | 'unchecked' | 'indeterminate';
  toggle(): void;
  setIndeterminate(flag?: boolean): void;
  control: Bindings;
}
export interface LinkPreviewOptions {
  openDelay?: number;
  closeDelay?: number;
  disabled?: boolean;
}
export interface LinkPreviewData extends Identity {
  open: boolean;
  openDelay: number;
  closeDelay: number;
  disabled: boolean;
  show(): void;
  hide(immediate?: boolean): void;
  destroy(): void;
  root: Bindings;
  trigger: Bindings;
  content: Bindings;
}
export interface PinInputOptions {
  length?: number;
  value?: string;
  disabled?: boolean;
  type?: 'text' | 'password';
  mask?: boolean;
  numeric?: boolean;
}
export interface PinInputData extends Identity {
  length: number;
  disabled: boolean;
  type: string;
  mask: boolean;
  numeric: boolean;
  chars: string[];
  readonly value: string;
  readonly isComplete: boolean;
  readonly slots: number[];
  focusInput(index: number): void;
  setChar(index: number, raw: string): void;
  paste(text: string, startIndex?: number): void;
  clear(): void;
  root: Bindings;
  input(index: number): Bindings;
  hiddenInput: Bindings;
}
export interface PopoverOptions {
  open?: boolean;
  disabled?: boolean;
}
export interface PopoverData extends Identity {
  open: boolean;
  disabled: boolean;
  show(): void;
  close(restoreFocus?: boolean): void;
  toggle(): void;
  root: Bindings;
  trigger: Bindings;
  panel: Bindings;
  closeButton: Bindings;
}
export interface RatingGroupOptions {
  value?: number;
  max?: number;
  disabled?: boolean;
  readOnly?: boolean;
  allowClear?: boolean;
}
export interface RatingGroupData extends Identity {
  value: number;
  max: number;
  disabled: boolean;
  readOnly: boolean;
  allowClear: boolean;
  hovered: number | null;
  focused: number;
  readonly displayValue: number;
  readonly items: number[];
  focusItem(rating: number): void;
  select(rating: number): void;
  clear(): void;
  root: Bindings;
  item(rating: number): Bindings;
}
export interface SliderOptions {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  valueText?: string | null;
}
export interface SliderData {
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  orientation: string;
  valueText: string | null;
  readonly currentValue: number;
  readonly percentage: number;
  set(next: number): void;
  increment(multiplier?: number): void;
  decrement(multiplier?: number): void;
  onKey(event: KeyboardEvent): void;
  root: Bindings;
  control: Bindings;
  indicator: Bindings;
  thumb: Bindings;
}
export function checkboxData(options?: CheckboxOptions): CheckboxData;
export const checkbox: Plugin;
export function linkPreviewData(options?: LinkPreviewOptions): LinkPreviewData;
export const linkPreview: Plugin;
export function pinInputData(options?: PinInputOptions): PinInputData;
export const pinInput: Plugin;
export function popoverData(options?: PopoverOptions): PopoverData;
export const popover: Plugin;
export function ratingGroupData(options?: RatingGroupOptions): RatingGroupData;
export const ratingGroup: Plugin;
export function sliderData(options?: SliderOptions): SliderData;
export const slider: Plugin;
