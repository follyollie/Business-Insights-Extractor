# Website Brief Generator

A full-stack web app for web designers and agencies that turns any local business listing into a structured, ready-to-use website brief — in seconds.

## What It Does

Enter a business name, address, or Google Maps URL. The app pulls live data from the Google Places API (reviews, ratings, photos, contact info), feeds it through an AI model, and generates a comprehensive website brief covering:

- Tone of voice & brand personality
- Target audience
- Key messages and USPs (drawn from real customer reviews)
- Recommended site pages and structure
- Design direction notes

The brief can be downloaded as a formatted document and handed straight to a designer.

## Features

- **Flexible search** — accepts business names, partial addresses, or full Google Maps URLs
- **AI-powered brief generation** — sentiment analysis, theme extraction, and structured output
- **Lead Finder** — search any area and business category for prospects with 20+ reviews; businesses without a website are surfaced first as the highest-priority outreach targets
- **Website status badges** — instantly see which leads already have a site and which don't, with a direct "Verify on Google Maps" link per row
- **Live business ticker** — scrolling feed of example leads at the bottom of every page; click any card to search for that business
- **Bring your own API key** — users supply their own Google Maps API key via a secure in-app modal

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, TypeScript, Tailwind CSS |
| Routing | Wouter |
| Data fetching | TanStack Query |
| Backend | Express, TypeScript |
| API | Google Places API |
| AI | Configurable AI model for brief generation |
| Monorepo | pnpm workspaces |
| Database | PostgreSQL (available for future persistence) |

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- A [Google Maps API key](https://developers.google.com/maps/documentation/places/web-service/get-api-key) with Places API enabled

### Installation

```bash
git clone https://github.com/your-username/website-brief-generator.git
cd website-brief-generator
pnpm install
```

### Running Locally

Start the API server:

```bash
pnpm --filter @workspace/api-server run dev
```

Start the web app:

```bash
pnpm --filter @workspace/web run dev
```

Open `http://localhost:5173` in your browser, then click **Set API Key** in the top right and enter your Google Maps API key.

## Project Structure

```
.
├── artifacts/
│   ├── api-server/        # Express backend — Places API proxy + AI brief generation
│   └── web/               # React + Vite frontend
├── lib/
│   └── api-client-react/  # Auto-generated API client hooks (OpenAPI)
└── package.json
```

## Usage

1. **Search** — enter a business name or paste a Google Maps URL on the Search page
2. **Review** — browse the matching listings and select the right one
3. **Generate** — click "Generate Brief" to pull live data and run AI analysis
4. **Download** — save the finished brief as a document

Use the **Lead Finder** tab to discover businesses in any area that may need a website built.

## License

MIT
