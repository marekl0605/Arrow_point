# Arrow Point - Web Application

This is a high-performance, low-latency futures trading platform designed for real-time market data visualization and order execution.

## Tech stack

### Frontend

- **React 19:** Core framework with Concurrent Rendering and Suspense for real-time UI updates.
- **React Router 7:** Client-side routing for dashboard and trade views.
- **Tailwind CSS 4:** Fast, modern styling with a dark theme for trader-friendly UI.

### Middleware

- **Hono + Bun :** Lightweight middleware/proxy layer for WebSocket aggregation and REST gateway.

### Build Tools

- **Vite:** Fast development and production builds.
- **TypeScript:** Type safety across front-end and middleware.

## Getting Started

### Prerequisites

- **Bun:** Latest [How to install?](bun.sh)
- **TradingView Charting Library:** (Make sure you have access to the Advanced Charting Library from TradingView. then run the script mentioned on the installation steps.

### Installation

#### Clone the repository

```bash
git clone <repo-url>
cd trading-platform-app
```

Install the dependencies:

```bash
cd web/src
bun install
# You need to have ssh access to install TradingView charting lib from Package.json.
```
### TradingView Charting Library:
##### Pre-requisites:
- Make sure you have access to the Advanced Charting Library from TradingView.
- You need to have github access token to clone the repository. You can create a personal access token by following the instructions [here](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token).
- You need to have the `charting_library` folder in the root of your project. If you don't have it, you can create it by running the following command:

```bash
#run the following script in the terminal
chmod +x ./scripts/copy_charting_library_files.sh #allow permission to run the script
./scripts/copy_charting_library_files.sh
```
### Development

Start the development server with HMR:(if when running the project you get a missing bun error, run with `--bun` flag)

```bash
bun run dev
# Work in progress: to run the MockServer that enables the chart datafeed, run the following command in a separate terminal:
cd web/src/mock/trading-view-mock-api
bun run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
bun run --bun build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

