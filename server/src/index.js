import express from "express";
import { createServer } from "node:http";
import { WebSocket, WebSocketServer } from "ws";


const app = express();
app.use(express.json());

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer, path: '/ws' });