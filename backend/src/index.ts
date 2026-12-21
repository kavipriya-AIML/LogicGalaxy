import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`[LogicGalaxy API] Listening on http://localhost:${config.port} (AI_PROVIDER=${config.aiProvider})`);
});
