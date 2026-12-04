export type TransactionType = 'deposit' | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  fromAccountId?: string;
  toAccountId: string;
  createdAt: string;
}
