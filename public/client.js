const socket = io();
let board = null;
let chess = new Chess();
let playerColor = null;
let isSpectator = false;

function updateStatus() {
  let status = '';
  if (chess.isCheckmate()) {
    status = 'Game over, ' + (chess.turn() === 'w' ? 'Black' : 'White') + ' wins by checkmate!';
  } else if (chess.isDraw()) {
    status = 'Draw!';
  } else {
    status = (chess.turn() === 'w' ? 'White' : 'Black') + ' to move';
    if (chess.inCheck()) {
      status += ', in check';
    }
  }
  document.getElementById('status').textContent = status;
}

function onDragStart(source, piece, position, orientation) {
  if (isSpectator) return false;
  if (playerColor !== chess.turn()) return false;
  if ((playerColor === 'w' && piece.search(/^b/) !== -1) ||
      (playerColor === 'b' && piece.search(/^w/) !== -1)) {
    return false;
  }
}

function onDrop(source, target) {
  let move = chess.move({ from: source, to: target, promotion: 'q' });
  if (move == null) return 'snapback';
  socket.emit('move', { from: source, to: target, promotion: 'q' });
}

socket.on('playerColor', color => {
  playerColor = color;
  board.orientation(color === 'w' ? 'white' : 'black');
  updateStatus();
});

socket.on('spectator', () => {
  isSpectator = true;
  document.getElementById('status').textContent = 'You are a spectator. Two players are already in the game.';
});

socket.on('move', move => {
  chess.move(move);
  board.position(chess.fen());
  updateStatus();
});

socket.on('gameState', fen => {
  chess.load(fen);
  board.position(fen);
  updateStatus();
});

document.getElementById('resetBtn').onclick = () => {
  socket.emit('reset');
};

window.onload = () => {
  board = Chessboard('board', {
    draggable: true,
    position: 'start',
    onDragStart,
    onDrop
  });
  updateStatus();
};