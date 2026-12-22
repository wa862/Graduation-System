import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({server:{fs:{allow:['.','../recruiting']}},plugins:[vue()],build:{rollupOptions:{input:['index.html','screen.html']}}})
