import { createApp } from './app.js';
import { port } from './config.js';

createApp().listen(port, '0.0.0.0', () => {
  console.log(`GymDesk API on http://localhost:${port}`);
});
