# Real-Time IoT Monitoring Dashboard

A learning project for monitoring simulated devices through an interface built with React and TypeScript. The frontend loads the initial data from a REST API and receives telemetry updates over WebSocket without reloading the page.

🔗 **Live Demo:** [https://iot-monitor-client.netlify.app/](https://iot-monitor-client.netlify.app/)  
⚙️ **API / Backend:** [https://iot-monitor-server-2pi0.onrender.com/api/devices](https://iot-monitor-server-2pi0.onrender.com/api/devices)

> **Project status:** Local educational demo. Devices and readings are simulated; no physical hardware is connected.

## Features

- Device list with location, status, and current readings.
- Detail view with temperature, humidity, and the time of the latest reading.
- Initial data loading and individual device lookup through REST.
- Live updates over WebSocket.
- Connection indicators: “Connecting…”, “Online”, and “Disconnected”.
- Automatic reconnection with an increasing delay when the server is interrupted.
- Full snapshot synchronization on connect or reconnect.
- Responsive layout for smaller screens.

## Technology Stack

**Frontend:** React, TypeScript, Vite, Fetch API, and the browser WebSocket API.  
**Backend:** Node.js, Express, and ws.

## Prerequisites

- Node.js and npm installed.
- Two terminals to run the frontend and backend at the same time.

## Installation

Clone the repository and move into its directory:

~~~bash
git clone <REPOSITORY_URL>
cd <REPOSITORY_DIRECTORY>
~~~

### Backend

~~~bash
cd server
npm install
~~~

If the repository does not yet have its dependencies installed, install Express and ws:

~~~bash
npm install express ws
~~~

Make sure server/package.json uses ES modules and includes these scripts:

~~~json
{
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js"
  }
}
~~~

### Frontend

From the repository root, create and install the client if it does not already exist:

~~~bash
npm create vite@latest client -- --template react-ts
cd client
npm install
~~~

Create client/.env with the local service URLs:

~~~env
VITE_API_URL=http://localhost:3001
VITE_WS_URL=ws://localhost:3001/ws
~~~

Variables prefixed with VITE_ are exposed to the browser. Do not store passwords, private tokens, or secrets in them.

## Running Locally

Open two terminals from the project root.

**Terminal 1 — backend:**

~~~bash
cd server
npm run dev
~~~

The server will be available at http://localhost:3001.

**Terminal 2 — frontend:**

~~~bash
cd client
npm run dev
~~~

Open the address printed by Vite in your browser, usually http://localhost:5173.

## REST API

| Method | Route | Description |
|---|---|---|
| GET | /api/devices | Returns all devices and their current readings. |
| GET | /api/devices/:id | Returns one device's details. Responds with 404 if it does not exist. |
| GET | /api/health | Reports whether the server is running. |

Local examples:

~~~text
http://localhost:3001/api/devices
http://localhost:3001/api/devices/speaker-living
http://localhost:3001/api/health
~~~

## WebSocket

The client connects to:

~~~text
ws://localhost:3001/ws
~~~

When a connection opens, the server sends a full snapshot:

~~~json
{
  "type": "snapshot",
  "devices": [
    {
      "id": "speaker-living",
      "name": "Living Room Speaker",
      "status": "online",
      "temperature": 24.2,
      "humidity": 41
    }
  ]
}
~~~

It then sends update events:

~~~json
{
  "type": "device.updated",
  "device": {
    "id": "speaker-living",
    "name": "Living Room Speaker",
    "status": "online",
    "temperature": 24.5,
    "humidity": 42
  }
}
~~~

The snapshot helps synchronize the dashboard after a disconnection. Subsequent events keep readings up to date without reloading the page.

## Verifying Reconnection

1. Start the backend and frontend.
2. Wait for the dashboard to show “Online” and load the devices.
3. Watch the readings change.
4. Stop the backend with Ctrl+C. The dashboard should show “Disconnected” and retain the latest data.
5. Start the backend again with npm run dev.
6. The browser should reconnect, receive a new snapshot, and resume displaying real-time updates.

## Project Structure

~~~text
.
├── server/
│   └── src/
│       └── index.js
└── client/
    └── src/
        ├── api.ts
        ├── types.ts
        ├── useDevices.ts
        ├── App.tsx
        ├── components/
        │   ├── ConnectionBadge.tsx
        │   ├── DeviceList.tsx
        │   └── DeviceDetails.tsx
        └── style.css
~~~

## Design Decisions

- REST provides the full initial state and supports looking up an individual device.
- WebSocket distributes new readings over a persistent connection.
- The useDevices hook groups shared device state, connection status, and reconnection logic.
- App stores the user's current selection.
- The list and detail view use the same data, which is updated in real time.
- Effect cleanup cancels pending requests and timers and closes connections when the screen unmounts.

## Limitations and Possible Improvements

This demo stores devices in memory; their values return to the initial state when the backend restarts. It does not include authentication, persistence, TLS, or integration with physical devices.

Ideas for extending the project:

- Store historical readings in a database.
- Add status filters and search.
- Add temperature and humidity charts.
- Add authentication and message validation.
- Use HTTPS and WSS for a public deployment.
- Add automated tests for the API, components, and reconnection behavior.
- Connect the server to real IoT devices.

## What You'll Learn

This project provides practice with:

- React components, props, state, and effects.
- Data modeling and discriminated unions in TypeScript.
- REST API consumption and error handling.
- Real-time communication with WebSocket.
- Reconnection, loading states, and resource cleanup.
- Separating the UI, data logic, and server.

## Documentation

- [React](https://react.dev/)
- [Vite](https://vite.dev/guide/)
- [Express](https://expressjs.com/)
- [ws — WebSocket for Node.js](https://github.com/websockets/ws)
