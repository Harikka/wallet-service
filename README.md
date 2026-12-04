# Wallet Service

A Node.js wallet API with a React web page. Accounts hold balances in paise. Transfers are refused when the sender does not have enough money. The demo creates 12-digit account numbers and a distinct fictional IFSC for each account; these are not real bank details.

## Demo video

[Watch the Wallet demo](<https://github.com/Harikka/wallet-service/releases/download/wallet-demo/Wallet.Demo.mp4>) (57.5 MB).

## Run

Install Node.js 18 or newer. In this folder, run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`) to use the web page. The API runs at `http://localhost:8001` by default. If that port is busy, set `API_PORT` to an available port; the React dev server uses the same setting for its `/api` proxy.

Run the tests with `npm test`. Check TypeScript with `npm run typecheck`. Build the app with `npm run build`; after building, `npm start` serves the API and web page together.

## API endpoints

The web page accepts and displays INR. The API stores integer paise to avoid fractional currency values. For example, entering `₹2,000.00` in the web page sends `{"amount":200000}` to the API. Direct API requests must also send amounts in paise.

### Create an account

`POST /api/accounts`

Request:

```json
{"name":"Everyday"}
```

The name is optional. Success (`201`):

```json
{"account":{"id":"000000000001","ifsc":"DEMO0000001","name":"Everyday","balance":0,"createdAt":"DATE"}}
```

### Read an account and its balance

`GET /api/accounts/{accountId}`

Success (`200`):

```json
{"account":{"id":"000000000001","ifsc":"DEMO0000001","name":"Everyday","balance":0,"createdAt":"DATE"}}
```

### Deposit money

`POST /api/accounts/{accountId}/deposits`

Request:

```json
{"amount":500}
```

Success (`201`) includes the updated account and a deposit transaction:

```json
{"account":{"id":"000000000001","ifsc":"DEMO0000001","name":"Everyday","balance":500,"createdAt":"DATE"},"transaction":{"id":"TRANSACTION_ID","type":"deposit","amount":500,"toAccountId":"000000000001","createdAt":"DATE"}}
```

### Transfer money

`POST /api/transfers`

Request:

```json
{"from_account":"SENDER_ID","to_account":"RECEIVER_ID","amount":200}
```

Success (`201`) returns the updated sender and receiver accounts and the transaction record. For example:

```json
{"from":{"id":"000000000001","ifsc":"DEMO0000001","name":"Everyday","balance":300,"createdAt":"DATE"},"to":{"id":"000000000002","ifsc":"DEMO0000002","name":"Savings","balance":200,"createdAt":"DATE"},"transaction":{"id":"TRANSACTION_ID","type":"transfer","amount":200,"fromAccountId":"000000000001","toAccountId":"000000000002","createdAt":"DATE"}}
```

If there are insufficient funds, the API returns `409` and leaves both balances unchanged.

### Health check

`GET /api/health` returns `{"status":"ok"}`.

Errors have this shape:

```json
{"error":{"code":"INSUFFICIENT_FUNDS","message":"Insufficient funds"}}
```

## Code layout

- `src/server.ts` starts the server; `src/app.ts` connects middleware and routes.
- `src/routes/` contains the account and transfer endpoints.
- `src/services/wallet.service.ts` validates requests and applies wallet rules.
- `src/store/memory.store.ts` keeps accounts and transactions in memory.
- `src/models/` defines the account and transaction data shapes.
- `src/middleware/error-handler.ts` returns errors as JSON.
- `tests/wallet.test.ts` checks a successful and a refused transfer.
- `web/` contains the React web page.

## Limits

This is a small demo. Data is lost when the server restarts and is shared only within one server process. Before handling real money, use a transactional database and add authentication, request idempotency, and operational safeguards.
