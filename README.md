# Automated Outreach Pipeline CLI

An automated, end-to-end cold-outreach pipeline that expands a single seed domain, extracts decision-makers, resolves verified emails, and fires personalized campaigns automatically.

## 🚀 Features

- **Four-Stage Pipeline**:
  - **Stage 1 (Ocean.io)**: Find lookalike company domains from a single seed domain.
  - **Stage 2 (Prospeo)**: Find C-suite and VP level contacts + LinkedIn URLs.
  - **Stage 3 (Eazyreach)**: Resolve LinkedIn profiles to verified work email IDs.
  - **Stage 4 (Brevo)**: Send highly personalized outreach emails.
- **Safety Checkpoint**: View a structured summary of candidates and confirm before any emails are sent.
- **Resilient Engine**: Handles rate limits, missing fields, and API errors gracefully.
- **Flawless Simulation Mode**: Automatically runs in simulation/mock mode when API credentials are not provided (or via `-m` / `--mock` flags) for a zero-cost live demo.

## 🛠️ Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy the environment variables:
   ```bash
   cp .env.example .env
   ```

3. (Optional) Populate `.env` with your real API credentials to run in Live Mode.

## 💻 Usage

Run the program by specifying a seed domain:

```bash
# Run in Simulation Mode (ideal for demoing)
npm start -- --domain google.com --mock

# Run in Live Mode (uses credentials from .env)
npm start -- --domain google.com
```

### Options:
- `-d, --domain <domain>`: **(Required)** The seed domain (e.g., `stripe.com`).
- `-m, --mock`: Force mock/simulation mode.
- `-o, --output <path>`: Path to export results as JSON (defaults to `results.json`).
- `-h, --help`: Display help information.
