import {icon} from '../icon/icon.mjs';
// Runs before the page is drawn, so a chosen theme never flashes the other one. It also tells the stylesheet that scripts work.
export const boot = `<script>document.documentElement.classList.add('js');try{const t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}</script>`;
export const themeSwitch = () => `<button class="circle theme" type="button" aria-label="Dark theme" aria-pressed="false" hidden>${icon('sun')}${icon('moon')}</button>`;
