# SupplyChainX

A blockchain-based supply chain management platform. Admins verify
suppliers and deploy an on-chain smart contract for each one; suppliers
record shipments that get written to both MongoDB (for fast querying)
and the Ethereum Sepolia testnet (for a tamper-proof audit trail).

- **Frontend:** React 19, React Router, Axios, Ethers.js, Socket.IO client, Recharts
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, Socket.IO
- **Blockchain:** Solidity smart contracts on the Ethereum Sepolia testnet, via MetaMask

---

## 1. Prerequisites

Install these before doing anything else:

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | 18.x or later | Includes npm |
| [MongoDB](https://www.mongodb.com/) | Any recent version | A local instance, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster |
| [MetaMask](https://metamask.io/) | Latest | Browser extension — required to test wallet/shipment/verification features |
| Sepolia test ETH | — | Free from a [Sepolia faucet](https://sepoliafaucet.com/) — needed to deploy contracts / pay gas while testing |

Check your Node/npm versions:
```bash
node -v
npm -v
```

---

## 2. Project structure

```
web3-supply-chain/
├── backend/                 # Express API + MongoDB models
│   ├── controllers/
│   ├── middleware/          # JWT auth middleware
│   ├── models/               # User, Shipment, Transaction (Mongoose schemas)
│   ├── routes/               # /api/auth, /api/shipments, /api/suppliers, /api/transactions
│   ├── server.js             # App entry point
│   ├── .env.example          # Template — copy to .env and fill in
│   └── package.json
│
├── frontend/                 # React app (Create React App)
│   ├── public/
│   ├── src/
│   │   ├── components/       # Sidebar, tables, forms, etc.
│   │   ├── pages/            # Login, Register, Dashboard
│   │   ├── services/api.js   # Axios instance (backend base URL)
│   │   ├── styles/global.css # Shared design system (CSS variables + component classes)
│   │   ├── supplyContract.js     # ABI + bytecode for the per-supplier SupplyContract
│   │   └── supplierRegistry.js   # Address + ABI for the SupplierRegistry contract
│   ├── .env.example           # Template — copy to .env and fill in
│   └── package.json
|── contracts                 #SupplierRegistry.sol
├── package.json              # Root-level scripts to run both servers together
└── README.md                  # You are here
```

---

## 3. Environment variables

Neither `.env` file is committed to this repo (they're git-ignored on
purpose, since they can hold secrets). Copy each `.env.example` to
`.env` and fill in real values before running the project.

### `backend/.env`
```bash
cp backend/.env.example backend/.env
```
| Variable | Required | Description |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | Yes | Any long random string, used to sign login tokens |
| `PORT` | No (default `5000`) | Port the API/Socket.IO server listens on |
| `CLIENT_URL` | No (default `http://localhost:3000`) | Frontend URL, used for CORS |

### `frontend/.env`
```bash
cp frontend/.env.example frontend/.env
```
| Variable | Required | Description |
|---|---|---|
| `REACT_APP_API_URL` | No (default `http://localhost:5000/api`) | Backend REST API base URL |
| `REACT_APP_SOCKET_URL` | No (default `http://localhost:5000`) | Backend Socket.IO URL |

For local development the defaults already match each other, so you
technically only need to set `MONGO_URI` and `JWT_SECRET` in
`backend/.env` to get running.

---

## 4. Installation

From the project root:

```bash
npm install          # installs the root-level tooling (concurrently)
npm run install:all  # installs backend/ and frontend/ dependencies
```

---

## 5. Running the project

### Option A — one command (recommended)
```bash
npm run dev
```
Starts the backend (port 5000) and frontend (port 3000) together in one
terminal window. Open **http://localhost:3000**.

### Option B — run them separately
```bash
npm run backend   # API only, port 5000
npm run frontend  # React app only, port 3000
```

### MetaMask
Wallet connection, contract deployment, and supplier verification all
happen client-side via MetaMask, so install it in your browser and
switch the network to **Sepolia** before testing those flows. This
can't be started from the terminal — it's a manual one-time browser
setup step.

---

## 6. Building for production

```bash
npm run frontend --prefix frontend  # not needed — use the build script directly:
cd frontend
npm run build
```
Outputs a static, production-optimized build to `frontend/build/`,
deployable to any static host (Vercel, Netlify, etc.).

The backend has no separate build step — deploy `backend/` as-is (e.g.
to Render or Railway) with `npm start` as the start command.

---

## 7. Running tests

```bash
cd frontend
npm test
```

---

## 8. Feature overview (for reviewers)

| Role | Can do |
|---|---|
| **Admin** | Add suppliers (auto-generates a wallet + deploys their smart contract), verify suppliers on-chain, view/manage all shipments, view all transactions |
| **Supplier** | Create shipments (writes to MongoDB *and* their own smart contract), update shipment status, view only their own shipments/transactions |

Login → JWT stored in `localStorage` → attached to every API request →
`ProtectedRoute` blocks `/dashboard` without a valid token.

---

## 9. Troubleshooting

**`'concurrently' is not recognized` / `'nodemon' is not recognized` / `'react-scripts' is not recognized`**
You skipped a dependency install step. Run, in order:
```bash
npm install
npm run install:all
```

**Backend logs `MongoDB Connected` never appears / connection errors**
Check `backend/.env` — `MONGO_URI` must be a real, reachable MongoDB
instance. If using Atlas, make sure your current IP is allowed under
**Network Access** (or allow `0.0.0.0/0` for convenience during
development).

**Frontend loads but API calls fail (network error in browser console)**
The backend isn't running, or `REACT_APP_API_URL` (if you set one)
doesn't match where the backend is actually listening. Confirm the
backend terminal shows `Server running on 5000` (or your chosen port).

**`Contract deployment failed: insufficient funds for intrinsic transaction cost`**
This means the MetaMask account you're connected with has **zero Sepolia test ETH** — it has nothing to pay gas with, so the transaction can't even be submitted. This is expected the first time anyone (including new team members) tries to add/verify a supplier or create a shipment on a fresh MetaMask account. Fix:
1. Open MetaMask, copy your wallet address
2. Go to a Sepolia faucet (e.g. [sepoliafaucet.com](https://sepoliafaucet.com/) or [www.alchemy.com/faucets/ethereum-sepolia](https://www.alchemy.com/faucets/ethereum-sepolia)) and request free test ETH to that address
3. Wait ~30 seconds to a couple of minutes for it to arrive, then retry the action

**MetaMask errors during "Verify Supplier" / shipment creation (other than the above)**
- Make sure MetaMask is switched to the **Sepolia** test network — the
  app will prompt you to switch automatically, but you must approve it.
- The connected MetaMask account needs Sepolia test ETH to pay gas —
  see the faucet fix above.

**CORS errors in the browser console**
`CLIENT_URL` in `backend/.env` must match the URL the frontend is
actually served from. Defaults to `http://localhost:3000` if unset.

**Port already in use**
Change `PORT` in `backend/.env`, or stop whatever else is using port
5000/3000 on your machine.

---

## 10. Notes for the reviewer

- No secrets are committed to this repository — both `.env` files are
  git-ignored, and `.env.example` templates document every required
  variable (see Section 3).
- The smart contract ABI/bytecode/addresses in
  `frontend/src/supplyContract.js` and `frontend/src/supplierRegistry.js`
  are not secrets — they're public on-chain contract interfaces, safe
  to commit.
- All business logic, APIs, database schema, and authentication flow
  are unchanged from the original implementation; recent work was
  limited to UI/UX and production-readiness cleanup (see git history).
