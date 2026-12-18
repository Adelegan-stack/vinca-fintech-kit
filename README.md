# Vinca Fintech Kit

An open, reusable fintech design system maintained by Vinca.

## Getting started

### Requirements

- Node.js 22+
- npm

### Installation

```bash
git clone https://github.com/VINCA-ORG/vinca-fintech-kit.git
cd vinca-fintech-kit
npm install
```

### Build design tokens

```bash
npm run tokens
```

Generated CSS will be available in:

```text
dist/css/
```

### Run tests & typecheck

```bash
npm run typecheck
npm test
```

## Project structure

- `tokens/` — W3C design token source files.
- `dist/` — Generated CSS output.
- `packages/mock-api/` — Scenario-driven mock backend for fintech flows (transfers, idempotency, OTP delay, simulated BVN/NIN).
- `style-dictionary.config.mjs` — Token build configuration.
- `.github/workflows/` — CI workflows.

## Contribution

All changes must go through pull requests into `main`.
Pull requests must pass the token build check and receive approval before merging.

## License

MIT
