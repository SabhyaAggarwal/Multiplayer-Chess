const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Chess } = require('chess.js');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let game = new Chess();
let players = [];

io.on('connection', (socket) => {
  if (players.length < 2) {
    players.push(socket.id);
    socket.emit('playerColor', players.length === 1 ? 'w' : 'b');
  } else {
    socket.emit('spectator');
  }

  socket.emit('gameState', game.fen());

  socket.on('move', ({ from, to, promotion }) => {
    if (players.includes(socket.id)) {
      const move = game.move({ from, to, promotion });
      if (move) {
        io.emit('move', move);
        io.emit('gameState', game.fen());
      }
    }
  });

  socket.on('reset', () => {
    if (players[0] === socket.id) {
      game.reset();
      io.emit('gameState', game.fen());
    }
  });

  socket.on('disconnect', () => {
    players = players.filter(id => id !== socket.id);
    if (players.length === 0) {
      game.reset();
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));