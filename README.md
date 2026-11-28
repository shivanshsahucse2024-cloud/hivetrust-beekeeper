# HiveTrust Beekeeper

Build a modern, responsive React web application called HiveTrust, a voice-first beekeeping management platform for Indian beekeepers.

Product vision

Help small-scale Indian beekeepers manage their hives through natural voice conversations in Hindi, English and Hinglish.

Design direction

Create a premium agricultural technology SaaS dashboard. Use a natural forest-green, warm cream and honey-gold color palette. The design should feel modern, professional, trustworthy and easy to use.

Main application layout

Create a responsive sidebar with:

Dashboard

My Hives

Voice Assistant

Inspection History

Honey Traceability

Settings

Dashboard

Display:

Total active hives

Total inspections

Honey production overview

Upcoming inspection reminders

Recent hive activities

Important hive alerts

Use realistic sample data for demonstration.

Voice Assistant

This is the most important screen.

Create a prominent microphone interface with:

A large animated microphone button.

Listening, processing and speaking states.

Live speech transcript.

Language selector: Hindi, English and Hinglish.

Conversation history with user and assistant messages.

Confirmation and retry controls.

Use browser speech recognition where supported and browser text-to-speech for spoken responses. Include a manual text-input fallback.

Example interaction:

User: "Aaj maine hive number 12 inspect kiya. Honey production kam hai."

Assistant: "Hive 12 ka inspection record update karne ke liye taiyar hai. Kya aap koi aur observation add karna chahenge?"

My Hives

Show hive cards with hive ID, location, status, last inspection date and production information.

Inspection History

Display inspection records in a clean table with date, hive ID, observations and status.

Honey Traceability

Create a honey batch interface with batch ID, harvesting date, source hive, processing details and a QR code preview.

Technical requirements

Use React and Tailwind CSS.

Create reusable components.

Use React Router for navigation.

Organize API calls in a separate services folder.

Prepare the frontend for integration with a Python FastAPI backend.

Keep Gemini API keys out of the frontend.

Use mock data initially, but clearly separate it from real backend data.

Make all primary navigation and interactions functional.

Do not create static buttons that appear functional but do nothing.

Focus on a polished, usable frontend with special attention to the voice assistant experience.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1b3748f5-b095-45b6-887b-e3cd18bc895e).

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
