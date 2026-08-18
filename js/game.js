/* ==========================================================================
   Core Game Logic Engine
   ========================================================================== */

const GameEngine = {
  gridSize: 3,           // 3, 4, or 5
  winConditionLength: 3, // 3 in a row for 3x3; 4 in a row for 4x4 & 5x5
  mode: 'pvp',           // 'pvp' or 'ai'
  difficulty: 'easy',     // 'easy', 'tactical', 'unbeatable'
  
  board: [],
  currentPlayer: 'X',    // 'X' or 'O'
  gameActive: true,
  moveHistory: [],
  
  scores: { X: 0, O: 0, draws: 0 },
  winStreak: 0,
  matchStartTime: null,
  
  init(gridSize = 3, mode = 'pvp', difficulty = 'easy') {
    this.gridSize = parseInt(gridSize);
    this.winConditionLength = this.gridSize === 3 ? 3 : 4;
    this.mode = mode;
    this.difficulty = difficulty;
    
    this.resetBoard();
  },

  resetBoard() {
    this.board = Array(this.gridSize * this.gridSize).fill(null);
    this.currentPlayer = 'X';
    this.gameActive = true;
    this.moveHistory = [];
    this.matchStartTime = Date.now();
  },

  makeMove(index) {
    if (!this.gameActive || this.board[index] !== null) {
      return null;
    }

    this.board[index] = this.currentPlayer;
    this.moveHistory.push({ index, player: this.currentPlayer });

    const winResult = this.checkWin();
    if (winResult) {
      this.gameActive = false;
      this.updateScore(this.currentPlayer);
      return { status: 'win', winner: this.currentPlayer, line: winResult.line, moves: this.moveHistory.length };
    }

    if (this.isBoardFull()) {
      this.gameActive = false;
      this.scores.draws++;
      this.winStreak = 0;
      return { status: 'draw', moves: this.moveHistory.length };
    }

    // Switch turn
    this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
    return { status: 'ongoing', nextPlayer: this.currentPlayer };
  },

  undoMove() {
    if (this.moveHistory.length === 0 || !this.gameActive) return false;

    // In AI mode, undo both AI move and Player move
    const stepsToUndo = (this.mode === 'ai' && this.moveHistory.length >= 2) ? 2 : 1;

    for (let i = 0; i < stepsToUndo; i++) {
      const lastMove = this.moveHistory.pop();
      if (lastMove) {
        this.board[lastMove.index] = null;
      }
    }

    this.currentPlayer = 'X';
    this.gameActive = true;
    return true;
  },

  updateScore(winner) {
    this.scores[winner]++;
    if (winner === 'X') {
      this.winStreak++;
    } else {
      this.winStreak = 0;
    }
  },

  checkWin() {
    const lines = window.AIEngine.generateWinningLines(this.gridSize, this.winConditionLength);
    for (let line of lines) {
      const firstMark = this.board[line[0]];
      if (!firstMark) continue;

      let isWin = true;
      for (let idx of line) {
        if (this.board[idx] !== firstMark) {
          isWin = false;
          break;
        }
      }
      if (isWin) {
        return { winner: firstMark, line };
      }
    }
    return null;
  },

  isBoardFull() {
    return this.board.every(cell => cell !== null);
  },

  getMatchDuration() {
    if (!this.matchStartTime) return 0;
    return Math.round((Date.now() - this.matchStartTime) / 1000);
  }
};

window.GameEngine = GameEngine;
