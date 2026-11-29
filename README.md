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
