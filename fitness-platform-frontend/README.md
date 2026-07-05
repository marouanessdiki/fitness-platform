# Fitness Platform Frontend

React TypeScript SPA with modern UI for workout tracking, nutrition management, and progress analytics.

## Tech Stack

- **React 18** + **TypeScript**
- **React Router** for navigation
- **Axios** for API calls
- **Chart.js** for analytics
- **CSS Modules** for styling

## Quick Start

```bash
npm install
npm start
```

App available at `http://localhost:3000`

## Project Structure

```
src/
├── components/      # Reusable UI components
├── pages/           # Route page components
├── services/        # API service layer
├── hooks/           # Custom React hooks
├── context/         # React context providers
├── types/           # TypeScript interfaces
└── utils/           # Helper functions
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Dev server with hot reload |
| `npm test` | Run tests |
| `npm run build` | Production build |
| `npm run lint` | ESLint check |

## Environment

Create `.env.local`:
```env
REACT_APP_API_URL=http://localhost:8080
```

## Build for Production

```bash
npm run build
# Output in /build folder
```

Serve with nginx or any static file server.
