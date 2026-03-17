# kirana-backend v2.0 — New Gurukrupa Kirana Stores Barshi

## Setup
```bash
npm install
cp .env.example .env   # edit MongoDB URI
npm run dev            # http://localhost:5000
```

## Key Logic
- **Jama** = any money IN → balance++ (auto on cash sales, manual via /payments/jama)
- **Nave** = any money OUT → balance-- (auto on cash purchases, manual via /payments/nave)  
- **Credit sale** → customer.pendingBalance++ (they owe us)
- **Customer pays** → pendingBalance-- + auto Jama created
- **Purchase (cash)** → stock++ + ledger entry + auto Nave created
- **Balance snapshot** → taken at 12:00 AM daily via cron job

## Enable JWT Auth
1. Uncomment password field in user-model.ts
2. Uncomment verifyToken in index.ts
3. Uncomment loginController in misc-controller.ts
4. Add JWT_SECRET to .env
