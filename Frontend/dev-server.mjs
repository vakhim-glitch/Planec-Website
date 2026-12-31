import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  const prefix = `${flag}=`;
  const inline = process.argv.find((arg) => arg.startsWith(prefix));
  if (inline) return inline.slice(prefix.length);
  return fallback;
}

const port = Number(readArg('--port', process.env.PORT || '3000')) || 3000;
const host = readArg('--host', '0.0.0.0');

const server = await createServer({
  configFile: path.resolve(__dirname, 'vite.config.js'),
  root: __dirname,
  server: {
    host,
    port,
    strictPort: true,
  },
});

await server.listen(port);
server.printUrls();

async function shutdown(signal) {
  try {
    await server.close();
  } finally {
    process.exit(signal === 'SIGTERM' || signal === 'SIGINT' ? 0 : 1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
