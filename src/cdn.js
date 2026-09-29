import ghost from './index.js';

document.addEventListener('alpine:init', () => window.Alpine.plugin(ghost), { once: true });
