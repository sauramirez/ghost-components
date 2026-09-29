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
export interface DialogOptions {
  open?: boolean;
  dismissible?: boolean;
}
export interface DialogData {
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
  value?: string;
  disabled?: boolean;
  required?: boolean;
  validate?: ((value: string) => string | null | undefined) | null;
}
export interface InputData {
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
}
export interface NotificationsData {
  items: NotificationItem[];
  duration: number;
  max: number;
  push(message: string, options?: NotificationOptions): number;
  dismiss(id: number): void;
  pause(id: number): void;
  resume(id: number): void;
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
