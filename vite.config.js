import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// host: true lets phones on the same Wi-Fi open the demo (mobile view check)
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173, open: true },
});
