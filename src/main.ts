import '@fontsource/pinyon-script/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource-variable/lora'
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'

createApp(App).use(router).mount('#app')

// Reveal the page once fonts are ready, never waiting more than a moment.
const loader = document.getElementById('loader')
Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1200))]).finally(() => {
  loader?.classList.add('done')
  setTimeout(() => loader?.remove(), 550)
})
