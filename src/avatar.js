import { emit } from './utils.js';

export function avatarData({ src = '', alt = '' } = {}) {
  return {
    src,
    alt,
    status: src ? 'loading' : 'idle',
    init() {
      this.$watch('src', () => {
        this.status = this.src ? 'loading' : 'idle';
        this.$nextTick(() => this.checkImage());
      });
      this.$nextTick(() => this.checkImage());
    },
    checkImage() {
      const image = this.$refs.image;
      if (this.src && image?.complete) this.setStatus(image.naturalWidth > 0 ? 'loaded' : 'error');
    },
    setStatus(status) {
      if (!this.src || this.status === status) return;
      this.status = status;
      emit(this, 'avatar-status-change', { status });
    },
    root: {
      ':data-status'() {
        return this.status;
      },
    },
    image: {
      ':src'() {
        return this.src || null;
      },
      ':alt'() {
        return this.alt;
      },
      'x-show'() {
        return this.status === 'loaded';
      },
      '@load'() {
        this.setStatus('loaded');
      },
      '@error'() {
        this.setStatus('error');
      },
    },
    fallback: {
      'x-show'() {
        return this.status !== 'loaded';
      },
      ':role'() {
        return this.alt ? 'img' : null;
      },
      ':aria-label'() {
        return this.alt || null;
      },
      ':aria-hidden'() {
        return this.alt ? null : 'true';
      },
    },
  };
}
export default function avatar(Alpine) {
  Alpine.data('ghostAvatar', avatarData);
}
