# Boltiparchi Agreement Beat

Build a responsive web application called "BoltiParchi – Speak. Agree. Record."

It is a voice-first platform for Indian electricians, plumbers, AC technicians and their customers to record service agreements and approve additional work.

Create two separate modes:

Worker Mode: Create a job, speak the work description and price in Hindi or Hinglish, review the transcript, and generate an agreement.

Customer Mode: Open a shared job link or code, listen to the agreement and approve or reject it through voice or a large button.

Core workflow:

Worker speaks: "Fan repair karna hai, labour 350 rupees."

Application extracts the work description and ₹350 amount.

Application reads the details back and asks for confirmation.

Customer approves the original agreement.

Worker proposes additional work and its price.

Customer explicitly approves or rejects the change.

Generate a final receipt showing original charges, approved changes and total amount.

Design:

Professional, simple mobile-first interface.

Hindi, English and Hinglish language options.

Large microphone button.

Clear listening and processing indicators.

Editable speech transcript.

Separate worker and customer screens.

Agreement history and final receipt.

Initially use realistic fictional demo data. Keep the code structured so real speech recognition, text-to-speech and database services can be connected later.

Do not create a generic chatbot. Build the complete agreement workflow with working buttons and state transitions.

## Run with Docker (hackathon setup)

Requirements: Docker with Docker Compose v2. No `.env` file or API keys are needed.

```sh
docker compose up --build
```

Open **http://localhost:3000**.

Stop and remove the container:

```sh
docker compose down
```

How it works:

- The image installs dependencies with **bun** from `bun.lock` (`bun install --frozen-lockfile`), builds the real app with `NITRO_PRESET=node-server bun run build`, and runs `node .output/server/index.mjs` on Node 22.
- The server listens on `0.0.0.0:3000` (`HOST` / `PORT`), published as port 3000.
- **Demo Mode is on by default** (`VITE_DEMO_MODE=true`). A banner says so. Jobs are saved in the browser, two demo jobs are preloaded (codes `482913` and `730561`), and when the browser has no speech recognition the mic fills in a sample phrase and the banner explains it.
- `.env.example` lists the only optional setting. To change it, copy it to `.env` and rebuild; Compose reads it automatically.

Quick check without a browser:

```sh
curl -s http://localhost:3000/ | grep -o "<title>[^<]*"
```

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/32a5c92b-ad88-466a-8fb6-d04ce68430e9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Real voice (Sarvam AI)

Set `SARVAM_API_KEY` in your shell or a `.env` file before `docker compose up --build` to use Sarvam speech-to-text (Saaras v4) and text-to-speech (Bulbul v4 Flash). The key is read only by the server. Without it, the app keeps working in Demo Mode with browser voice, sample phrases or typed text.
