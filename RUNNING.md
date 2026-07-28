# Running SupplyChainX Locally

## One-time setup

```bash
# from the project root (web3-supply-chain/)
npm install
npm run install:all
```

Make sure `backend/.env` has your MongoDB URI and JWT secret:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
PORT=5000
```

## Run everything with one command

```bash
npm run dev
```

This starts the backend (port 5000) and frontend (port 3000) together in
one terminal, using `concurrently`. Open http://localhost:3000.

You still need **MetaMask installed in your browser, switched to the
Sepolia testnet** — wallet connection and contract deployment happen
client-side and can't be started from the terminal.

## Running them separately (optional)

```bash
npm run backend   # just the API, port 5000
npm run frontend  # just the React app, port 3000
```
