import http from 'node:http';
import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';
import { initSocket } from './socket/index.js';
const bootstrap = async () => {
    await connectDb();
    const app = createApp();
    const server = http.createServer(app);
    initSocket(server);
    server.listen(env.port, () => {
        // eslint-disable-next-line no-console
        console.log(`Roamana API running on port ${env.port}`);
    });
};
bootstrap().catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Failed to start API', error);
    process.exit(1);
});
