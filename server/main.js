import { createSessionServer } from './server.js';

const PORT = Number(process.env.PORT ?? 8081);

const server = createSessionServer().listen(PORT);

// The first process of a container ignores signals that it does not handle.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close();
    server.closeAllConnections(); // The streams of the guests would never end; their browsers come back later.
  });
}
