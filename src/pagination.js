import { emit } from './utils.js';

export function paginationData({
  total = 0,
  pageSize = 10,
  value = 1,
  siblings = 1,
  disabled = false,
} = {}) {
  if (
    !Number.isSafeInteger(total) ||
    total < 0 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    !Number.isSafeInteger(siblings) ||
    siblings < 0
  )
    throw new RangeError(
      'total and siblings must be nonnegative integers; pageSize must be a positive integer.',
    );
  return {
    total,
    pageSize,
    value: Number.isSafeInteger(value)
      ? Math.max(1, Math.min(value, Math.max(1, Math.ceil(total / pageSize))))
      : 1,
    siblings,
    disabled,
    get pageCount() {
      return Math.max(1, Math.ceil(this.total / this.pageSize));
    },
    get currentPage() {
      return Math.max(1, Math.min(this.value, this.pageCount));
    },
    get pages() {
      const start = Math.max(2, this.currentPage - this.siblings);
      const end = Math.min(this.pageCount - 1, this.currentPage + this.siblings);
      const pages = [1];
      if (start > 2) pages.push(start === 3 ? 2 : 'ellipsis');
      for (let page = start; page <= end; page++) pages.push(page);
      if (end < this.pageCount - 1)
        pages.push(end === this.pageCount - 2 ? this.pageCount - 1 : 'ellipsis');
      if (this.pageCount > 1) pages.push(this.pageCount);
      return pages;
    },
    get canPrevious() {
      return !this.disabled && this.currentPage > 1;
    },
    get canNext() {
      return !this.disabled && this.currentPage < this.pageCount;
    },
    go(page) {
      if (this.disabled || !Number.isSafeInteger(page)) return;
      page = Math.max(1, Math.min(page, this.pageCount));
      if (page === this.currentPage) return;
      this.value = page;
      emit(this, 'pagination-change', { value: page });
    },
    previous() {
      this.go(this.currentPage - 1);
    },
    next() {
      this.go(this.currentPage + 1);
    },
    root: { role: 'navigation', 'aria-label': 'Pagination' },
    previousButton: {
      type: 'button',
      'aria-label': 'Previous page',
      ':disabled'() {
        return !this.canPrevious;
      },
      '@click'() {
        this.previous();
      },
    },
    nextButton: {
      type: 'button',
      'aria-label': 'Next page',
      ':disabled'() {
        return !this.canNext;
      },
      '@click'() {
        this.next();
      },
    },
    page(page) {
      return {
        type: 'button',
        ':aria-label': () => `Page ${page}`,
        ':aria-current': () => (this.currentPage === page ? 'page' : null),
        ':disabled': () => this.disabled,
        '@click': () => this.go(page),
      };
    },
  };
}

export default function pagination(Alpine) {
  Alpine.data('ghostPagination', paginationData);
}
