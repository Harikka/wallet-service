import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { WalletService } from '../services/wallet.service';

export function transferRoutes(wallet: WalletService): Router {
  const router = Router();
  router.post('/', (req: Request, res: Response, next: NextFunction) => {
    try { res.status(201).json(wallet.transfer(req.body?.from_account, req.body?.to_account, req.body?.amount)); }
    catch (error) { next(error); }
  });
  return router;
}
