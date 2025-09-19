# Code Genie — AI Smart Contract Generator

Generate secure, production-ready Solidity smart contracts with AI, preview them in-app, and deploy with a wallet on Somnia testnet. Built with Vite, React, TypeScript, Tailwind CSS, and shadcn/ui.


## Features

- AI-powered contract generation via AIML API (configurable API key)
- Guided prompts and examples per contract type (Token, Escrow, Voting, Staking)
- In-app code viewer, copy to clipboard, and one-click download
- Contracts list saved locally for quick access
- Authentication via Privy (email/embedded wallets supported)
- Wallet connection via MetaMask (ethers v6 BrowserProvider)
- Somnia testnet explorer links for addresses and activity
- Modern UI with shadcn/ui + Tailwind; responsive layout and sidebar navigation


## Tech stack

- Frontend: React 18, TypeScript, Vite
- UI/UX: Tailwind CSS, shadcn/ui, lucide-react
- State/Data: @tanstack/react-query, React Router
- Auth/Wallet: @privy-io/react-auth, @privy-io/wagmi, ethers v6
- Validation/Forms: react-hook-form, zod, @hookform/resolvers


## Prerequisites

- Node.js 18+ and npm
- A valid AIML API key from https://aimlapi.com
- MetaMask (for wallet features)

On Windows (PowerShell 5+), you already have pwsh available as shown in the environment provided.


## Quick start

```sh
# 1) Install dependencies
npm install

# 2) Configure environment variables (see below)
#    Copy .env.example to .env and set your values

# 3) Start the dev server
npm run dev

# 4) Build for production
npm run build

# 5) Preview the production build locally
npm run preview
```


## Environment configuration

Create a .env file at the project root. Use .env.example as a reference.

Required variable:

- VITE_AIML_API_KEY: Your AIML API key used by the app to call the chat completions endpoint.

Example .env:

```sh
VITE_AIML_API_KEY=sk-your-aiml-api-key
```

Important:
- Do not commit your .env. The repo contains a .gitignore that excludes it.
- The included .env.example is for reference only. Replace any placeholder key with your own secret.


## How it works

- Authentication: The app wraps the UI in a Privy provider. If you’re not authenticated, you’ll see a Landing page with a “Get Started/Sign In” flow. Once authenticated, you are routed to the Dashboard.
- Generation flow: The Contract Generator component composes a structured prompt and calls AIML API (model gpt-4o) via fetch using your VITE_AIML_API_KEY. Returned Solidity code is rendered in the UI and can be copied or downloaded.
- Examples from the web: The generator requests example snippets through a lightweight crawler helper before final generation to provide additional context to the AI.
- Wallet: A WalletService connects to MetaMask using ethers v6 BrowserProvider. It can check connection status and provides a Somnia explorer URL for addresses: https://somnia-testnet.socialscan.io.
- Persistence: Saved contracts are stored in localStorage and listed on the Contracts page.


## Project structure (high level)

- src/App.tsx — App providers, routing, and layout
- src/components/landing — Landing page (pre-auth)
- src/components/dashboard — Core dashboard, contract generator, sidebar
- src/components/chat — Chat interface (optional area)
- src/components/ui — shadcn/ui components
- src/lib/aiml-service.ts — AIML API client and helpers
- src/lib/blockchain.ts — Wallet service and constants (Somnia explorer)
- src/lib/web-crawler.ts — Helper to fetch real-world contract examples
- src/pages — Routed pages (Dashboard, Contracts, Chat, Settings)


## Available scripts

- npm run dev — Start Vite dev server
- npm run build — Production build
- npm run build:dev — Development-mode build
- npm run preview — Preview the built app
- npm run lint — Lint the codebase


## Usage

1) Sign in using the landing page (Privy). If already signed in, you’ll be redirected to the dashboard.
2) Open the “AI Smart Contract Generator”.
3) Choose a contract type and describe requirements clearly (supply, roles, time windows, fees, etc.).
4) Click Generate. If the AIML key is configured, you’ll receive Solidity code.
5) Copy or download the file, or save it to your local list for later.
6) Optionally connect a wallet to interact with Somnia testnet and follow explorer links.

Tips for better generations:
- Be explicit about access control, events, error messages, limits, fees, and upgradeability requirements.
- Include any external dependencies or interfaces needed.


## Deployment

Any static site host works (the app is a Vite SPA):
- Vercel: Set VITE_AIML_API_KEY as an environment variable in the project settings; build command: npm run build; output: dist
- Netlify: Same variables; build: npm run build; publish directory: dist
- GitHub Pages: Build locally and push the dist folder to a gh-pages branch, or use an action

Ensure environment variables are configured in your hosting provider and not hard-coded in the codebase.


## Security and privacy

- Never commit real API keys. Use environment variables/secrets in CI and hosting platforms.
- Generated contracts should be reviewed, tested, and audited before mainnet deployment.
- The app uses localStorage to store saved contracts on the client only.


## Troubleshooting

- AIML API key missing: The app will prompt you to set VITE_AIML_API_KEY. Create .env from .env.example and restart dev server.
- MetaMask not detected: Install MetaMask or use a compatible browser. Ensure window.ethereum is available.
- CORS or network errors: Check that your key is valid and that the AIML endpoint is reachable from your network.
- Blank page or build errors: Clear node_modules and lockfiles, then reinstall.

```sh
rm -rf node_modules package-lock.json bun.lockb
npm install
npm run dev
```


## License

Add your license of choice (e.g., MIT) in a LICENSE file at the repo root.
