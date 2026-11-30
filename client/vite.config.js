import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite dev server with the React plugin (JSX + Fast Refresh).
export default defineConfig({
  plugins: [react()]
});
