import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { WalletService } from '../services/wallet.service';

export function accountRoutes(wallet: WalletService): Router {
  const router = Router();
  router.post('/', (req: Request, res: Response, next: NextFunction) => {
    try { res.status(201).json({ account: wallet.createAccount(req.body?.name) }); }
    catch (error) { next(error); }
  });
  router.get('/:accountId', (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ account: wallet.getBalance(req.params.accountId) }); }
    catch (error) { next(error); }
  });
  router.post('/:accountId/deposits', (req: Request, res: Response, next: NextFunction) => {
    try { res.status(201).json(wallet.deposit(req.params.accountId, req.body?.amount)); }
    catch (error) { next(error); }
  });
  return router;
}
