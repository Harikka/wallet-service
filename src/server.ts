import { createApp } from './app';

const port = Number(process.env.API_PORT ?? process.env.PORT ?? 8001);
const host = process.env.HOST ?? '0.0.0.0';
createApp().listen(port, host, () => console.log(`Wallet service listening on http://${host}:${port}`));
