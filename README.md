# VaultPay Frontend

A complete Next.js 16 frontend for the VaultPay Spring Boot wallet API. It includes customer onboarding and authentication, wallet funding through Paystack, wallet transfers, bank withdrawals, beneficiaries, transaction history, notifications, wallet PIN management, and an administrator operations console.

## Requirements

- Node.js 20.9 or newer
- The VaultPay Spring Boot API running locally or on a reachable host

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. By default, the server-side API gateway expects the backend at `http://localhost:8080`. Change `VAULTPAY_API_URL` in `.env.local` if needed.

Configure Paystack’s callback URL as:

```text
http://localhost:3000/wallet/fund/result
```

Use the equivalent HTTPS URL in production.

## Security model

Browser requests go through `/api/vaultpay/*`. The gateway stores JWT access and refresh tokens in HTTP-only, same-site cookies, refreshes expired access tokens, and forwards the idempotency header used by transfers and withdrawals. Provider secrets and database credentials belong only in the Spring Boot backend; never add them to this frontend.

## Validation

```bash
npm run lint
npm run build
```

## Production

Set `VAULTPAY_API_URL` to the deployed backend URL, then use `npm run build && npm start`, deploy to Vercel, or build the included Dockerfile.

KYC, profile editing, and support-ticket submission are clearly marked as unavailable because the current backend does not expose those endpoints.
