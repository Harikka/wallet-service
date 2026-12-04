import { MemoryStore } from '../store/memory.store';
import type { Account } from '../models/account';
import type { Transaction } from '../models/transaction';

export class WalletError extends Error {
  constructor(message: string, public readonly statusCode: number, public readonly code: string) {
    super(message);
    this.name = 'WalletError';
  }
}

export class WalletService {
  constructor(private readonly store: MemoryStore) {}

  createAccount(input?: unknown): Account {
    const name = input === undefined ? 'My wallet' : input;
    if (typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 60) {
      throw new WalletError('Name must be between 1 and 60 characters', 400, 'INVALID_NAME');
    }
    return this.store.createAccount(name.trim());
  }

  getBalance(id: string): Account {
    const account = this.store.getAccount(id);
    if (!account) throw new WalletError('Account not found', 404, 'ACCOUNT_NOT_FOUND');
    return account;
  }

  deposit(id: string, amount: unknown): { account: Account; transaction: Transaction } {
    const paise = this.validateAmount(amount);
    const account = this.getBalance(id);
    if (!Number.isSafeInteger(account.balance + paise)) {
      throw new WalletError('Resulting balance is too large', 409, 'BALANCE_LIMIT_EXCEEDED');
    }
    return this.store.addDeposit(id, paise);
  }

  transfer(fromId: unknown, toId: unknown, amount: unknown): { from: Account; to: Account; transaction: Transaction } {
    if (typeof fromId !== 'string' || typeof toId !== 'string' || !fromId || !toId) {
      throw new WalletError('from_account and to_account are required', 400, 'INVALID_ACCOUNTS');
    }
    if (fromId === toId) throw new WalletError('Accounts must be different', 400, 'SAME_ACCOUNT');
    const paise = this.validateAmount(amount);
    const source = this.getBalance(fromId);
    const destination = this.getBalance(toId);
    if (source.balance < paise) throw new WalletError('Insufficient funds', 409, 'INSUFFICIENT_FUNDS');
    if (!Number.isSafeInteger(destination.balance + paise)) {
      throw new WalletError('Resulting balance is too large', 409, 'BALANCE_LIMIT_EXCEEDED');
    }
    return this.store.transfer(fromId, toId, paise);
  }

  private validateAmount(amount: unknown): number {
    if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) {
      throw new WalletError('amount must be a positive whole number of paise', 400, 'INVALID_AMOUNT');
    }
    return amount;
  }
}
