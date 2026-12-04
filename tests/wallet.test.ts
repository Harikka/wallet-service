import test from 'node:test';
import assert from 'node:assert/strict';
import { MemoryStore } from '../src/store/memory.store';
import { WalletError, WalletService } from '../src/services/wallet.service';

test('transfer succeeds and updates both account balances', () => {
  const wallet = new WalletService(new MemoryStore());
  const from = wallet.createAccount('Sender');
  const to = wallet.createAccount('Receiver');
  assert.match(from.id, /^\d{12}$/);
  assert.match(from.ifsc, /^DEMO0\d{6}$/);
  assert.notEqual(from.ifsc, to.ifsc);
  wallet.deposit(from.id, 1000);
  const result = wallet.transfer(from.id, to.id, 350);
  assert.equal(result.from.balance, 650);
  assert.equal(result.to.balance, 350);
  assert.equal(result.transaction.amount, 350);
});

test('transfer is rejected without changing either balance when funds are insufficient', () => {
  const wallet = new WalletService(new MemoryStore());
  const from = wallet.createAccount('Sender');
  const to = wallet.createAccount('Receiver');
  wallet.deposit(from.id, 1000);
  assert.throws(() => wallet.transfer(from.id, to.id, 1001), (error: unknown) =>
    error instanceof WalletError && error.code === 'INSUFFICIENT_FUNDS' && error.statusCode === 409);
  assert.equal(wallet.getBalance(from.id).balance, 1000);
  assert.equal(wallet.getBalance(to.id).balance, 0);
});
