import express from "express";
import { createServer } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import cors from 'cors';


const app = express();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
}));

app.use(express.json());

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

const devices = [
    { 
        id: 'speaker-living', 
        name: 'Altavoz salón', 
        type: 'Altavoz inteligente',
        location: 'Salón', 
        status: 'online', 
        temperature: 24.2, 
        humidity: 41,
        lastSeen: new Date().toISOString() 
    },
    { 
        id: 'speaker-bedroom', 
        name: 'Altavoz dormitorio', 
        type: 'Altavoz inteligente',
        location: 'Dormitorio', 
        status: 'online', 
        temperature: 22.8, 
        humidity: 46,
        lastSeen: new Date().toISOString() 
    },
    { 
        id: 'sensor-office', 
        name: 'Sensor oficina', 
        type: 'Sensor ambiental',
        location: 'Oficina', 
        status: 'online', 
        temperature: 23.5, 
        humidity: 39,
        lastSeen: new Date().toISOString() 
    },
];


// Ruta REST 1: datos iniciales completos.
app.get('/api/devices', (_req, res) => res.json(devices));

// Ruta REST 2: detalle de un dispositivo o error 404.
app.get('/api/devices/:id', (req, res) => {
    const device = devices.find((item) => item.id === req.params.id);
    if (!device) return res.status(404).json({ message: 'Dispositivo no encontrado' });
    res.json(device);
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

function send (socket, message) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

function broadcast(message) {
    const json = JSON.stringify(message);
    for (const client of wss.clients) {
        if (client.readyState === WebSocket.OPEN) client.send(json);
    }
}

wss.on('connection', (socket) => {
  console.log('Cliente WebSocket conectado');
  // Sincroniza clientes nuevos y los que reconectan.
  send(socket, { type: 'snapshot', devices });
  socket.on('error', (error) => console.error('WebSocket:', error.message));
  socket.on('close', () => console.log('Cliente WebSocket desconectado'));
});

// Una nueva lectura/cambio cada 3 segundos.
const timer = setInterval(() => {
  const d = devices[Math.floor(Math.random() * devices.length)];
  d.status = Math.random() < 0.08 ? 'offline' : 'online';
  if (d.status === 'online') {
    d.temperature = Number((d.temperature + (Math.random() - 0.5) * 0.8).toFixed(1));
    d.humidity = Math.max(20, Math.min(80,
      Math.round(d.humidity + (Math.random() - 0.5) * 4)));
    d.lastSeen = new Date().toISOString();
  }
  broadcast({ type: 'device.updated', device: d });
}, 3000);

const port = Number(process.env.PORT || 10000);
httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://localhost:${port}`);
});

function shutdown() {
  clearInterval(timer);
  wss.clients.forEach((client) => client.close());
  wss.close();
  httpServer.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);