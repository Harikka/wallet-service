import express from 'express';
import path from 'node:path';
import { accountRoutes } from './routes/account.routes';
import { transferRoutes } from './routes/transfer.routes';
import { MemoryStore } from './store/memory.store';
import { WalletService } from './services/wallet.service';
import { errorHandler, notFound } from './middleware/error-handler';

export function createApp() {
  const app = express();
  const wallet = new WalletService(new MemoryStore());
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/accounts', accountRoutes(wallet));
  app.use('/api/transfers', transferRoutes(wallet));
  app.use(express.static(path.resolve(__dirname, '../../web/dist')));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
