import { randomUUID } from 'node:crypto';
import type { Account } from '../models/account';
import type { Transaction } from '../models/transaction';

export class MemoryStore {
  private readonly accounts = new Map<string, Account>();
  private readonly transactions: Transaction[] = [];
  private nextAccountNumber = 1;

  createAccount(name: string): Account {
    const sequence = this.nextAccountNumber++;
    const account: Account = {
      id: String(sequence).padStart(12, '0'),
      ifsc: `DEMO0${String(sequence).padStart(6, '0')}`,
      name,
      balance: 0,
      createdAt: new Date().toISOString(),
    };
    this.accounts.set(account.id, account);
    return { ...account };
  }

  getAccount(id: string): Account | undefined {
    const account = this.accounts.get(id);
    return account ? { ...account } : undefined;
  }

  addDeposit(accountId: string, amount: number): { account: Account; transaction: Transaction } {
    const account = this.requireAccount(accountId);
    account.balance += amount;
    const transaction: Transaction = {
      id: randomUUID(), type: 'deposit', amount, toAccountId: accountId, createdAt: new Date().toISOString(),
    };
    this.transactions.push(transaction);
    return { account: { ...account }, transaction: { ...transaction } };
  }

  transfer(fromId: string, toId: string, amount: number): { from: Account; to: Account; transaction: Transaction } {
    const from = this.requireAccount(fromId);
    const to = this.requireAccount(toId);
    from.balance -= amount;
    to.balance += amount;
    const transaction: Transaction = {
      id: randomUUID(), type: 'transfer', amount, fromAccountId: fromId, toAccountId: toId,
      createdAt: new Date().toISOString(),
    };
    this.transactions.push(transaction);
    return { from: { ...from }, to: { ...to }, transaction: { ...transaction } };
  }

  private requireAccount(id: string): Account {
    const account = this.accounts.get(id);
    if (!account) throw new Error('Account not found');
    return account;
  }
}
