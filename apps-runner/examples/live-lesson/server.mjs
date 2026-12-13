// Live lesson deck: serves the slides in public/ and the live session server (liveSocket.ts, Socket.IO at
// /live-socket). The teacher presses Live → "start a live session"; pupils join with the 4-letter code.
// Everything is in memory only. Add more decks to public/ (each with window.Deck + live-client.js).
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { attachLive } from './liveSocket.ts';

const app = express();
app.use(express.static(fileURLToPath(new URL('./public', import.meta.url)), { extensions: ['html'] }));

const server = http.createServer(app);
attachLive(server);
server.listen(process.env.PORT || 3000, () => console.log('Live lesson ready'));
