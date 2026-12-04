import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Account = { id: string; ifsc: string; name: string; balance: number };
type ApiError = { error?: { message?: string } };

function rupeesToPaise(rupees: string): number {
  return Math.round(Number(rupees) * 100);
}

async function api<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json() as T & ApiError;
  if (!response.ok) throw new Error(data.error?.message ?? 'Request failed');
  return data;
}

function App() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [name, setName] = useState('');
  const [depositId, setDepositId] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [lookupId, setLookupId] = useState('');
  const [checkedAccount, setCheckedAccount] = useState<Account | null>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function action(work: () => Promise<void>) {
    setBusy(true);
    setNotice('');
    try { await work(); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Something went wrong'); }
    finally { setBusy(false); }
  }

  function updateAccount(updated: Account) {
    setAccounts(current => current.some(item => item.id === updated.id)
      ? current.map(item => item.id === updated.id ? updated : item)
      : [updated, ...current]);
  }

  const total = accounts.reduce((sum, account) => sum + account.balance, 0);
  const money = (paise: number) => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 2,
  }).format(paise / 100);

  return <main className="layout">
    <section className="content">
      <header className="top"><div><div className="eyebrow">YOUR MONEY, IN ONE PLACE</div><h1>Bank Wallet</h1><p>Create accounts and move money with clear balances.</p></div><div className="safe"><span>✓</span> Transfers checked</div></header>
      <section className="summary"><div><span className="eyebrow">TRACKED BALANCE</span><strong>{money(total)}</strong><small>Across accounts created in this session</small></div><div className="summary-mark">₹</div></section>
      <div className="actions-grid">
        <section className="panel"><div className="panel-title"><span className="step">01</span><div><h2>New account</h2><p>Creates a 12-digit demo account number.</p></div></div><form onSubmit={event => { event.preventDefault(); void action(async () => { const data = await api<{account: Account}>('/api/accounts', 'POST', { name: name || 'My wallet' }); updateAccount(data.account); setLookupId(data.account.id); setName(''); setNotice(`Created ${data.account.name}`); }); }}><label>Account name<input maxLength={60} value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Everyday" /></label><button disabled={busy}>Create account <span>→</span></button></form></section>
        <section className="panel"><div className="panel-title"><span className="step">02</span><div><h2>Add money</h2><p>Enter the deposit amount in rupees.</p></div></div><form onSubmit={event => { event.preventDefault(); void action(async () => { const data = await api<{account: Account}>('/api/accounts/' + encodeURIComponent(depositId) + '/deposits', 'POST', { amount: rupeesToPaise(depositAmount) }); updateAccount(data.account); setDepositAmount(''); setNotice('Deposit added'); }); }}><label>Amount (₹)<input required type="number" min="0.01" step="0.01" value={depositAmount} onChange={event => setDepositAmount(event.target.value)} placeholder="500.00" /></label><label>Account<select required value={depositId} onChange={event => setDepositId(event.target.value)}><option value="">Choose an account</option>{accounts.map(account => <option key={account.id} value={account.id}>{account.name} · {account.id}</option>)}</select></label><button disabled={busy}>Add deposit <span>→</span></button></form></section>
        <section className="panel"><div className="panel-title"><span className="step">03</span><div><h2>Send money</h2><p>Enter the amount in rupees. Funds are checked before transfer.</p></div></div><form onSubmit={event => { event.preventDefault(); void action(async () => { const data = await api<{from: Account; to: Account}>('/api/transfers', 'POST', { from_account: from, to_account: to, amount: rupeesToPaise(transferAmount) }); updateAccount(data.from); updateAccount(data.to); setTransferAmount(''); setNotice('Transfer complete'); }); }}><div className="two-inputs"><label>From<select required value={from} onChange={event => setFrom(event.target.value)}><option value="">Choose</option>{accounts.map(account => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label><label>To<select required value={to} onChange={event => setTo(event.target.value)}><option value="">Choose</option>{accounts.map(account => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label></div><label>Amount (₹)<input required type="number" min="0.01" step="0.01" value={transferAmount} onChange={event => setTransferAmount(event.target.value)} placeholder="200.00" /></label><button disabled={busy}>Review &amp; send <span>→</span></button></form></section>
        <section className="panel"><div className="panel-title"><span className="step">04</span><div><h2>Check balance</h2><p>Select an account to see its current balance.</p></div></div><form onSubmit={event => { event.preventDefault(); void action(async () => { const data = await api<{account: Account}>('/api/accounts/' + encodeURIComponent(lookupId)); updateAccount(data.account); setCheckedAccount(data.account); setNotice(''); }); }}><label>Account<select required value={lookupId} onChange={event => { setLookupId(event.target.value); setCheckedAccount(null); }}><option value="">Choose an account</option>{accounts.map(account => <option key={account.id} value={account.id}>{account.name} · A/C {account.id}</option>)}</select></label><button className="quiet" disabled={busy || !lookupId}>Get balance <span>→</span></button></form>{checkedAccount ? <div className="balance-result" role="status"><small>AVAILABLE BALANCE</small><strong>{money(checkedAccount.balance)}</strong><span>{checkedAccount.name} · A/C {checkedAccount.id}</span></div> : <p className="balance-placeholder">Your account balance will appear here.</p>}</section>
      </div>
      {notice && <div className="notice" role="status"><span>●</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      <section className="accounts"><div className="section-heading"><div><h2>Accounts</h2><p>Demo account details · IFSC is fictional</p></div><span className="count">{accounts.length}</span></div>{accounts.length === 0 ? <div className="empty"><div className="empty-icon">＋</div><strong>No accounts yet</strong><p>Create an account above to get started.</p></div> : <div className="account-list">{accounts.map(account => <article className="account-row" key={account.id}><div className="account-avatar">{account.name.charAt(0).toUpperCase()}</div><div className="account-name"><strong>{account.name}</strong><small>A/C {account.id} · IFSC {account.ifsc}</small></div><div className="account-balance"><small>AVAILABLE</small><strong>{money(account.balance)}</strong></div></article>)}</div>}</section>
      <footer>Demo wallet · Data resets when the server restarts</footer>
    </section>
  </main>;
}

createRoot(document.getElementById('root')!).render(<App />);
