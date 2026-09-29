import 'ghost-components/styles.css';
import Alpine from 'alpinejs';
import ghost from 'ghost-components';

Alpine.plugin(ghost);
window.Alpine = Alpine;
Alpine.start();
