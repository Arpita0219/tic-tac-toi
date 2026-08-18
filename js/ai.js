/* ==========================================================================
   AI Opponent Engine (Casual, Tactical, Unbeatable Minimax)
   ========================================================================== */

const AIEngine = {
  getMove(board, gridDimension, difficulty, aiMark, playerMark) {
    const emptyIndices = this.getEmptyIndices(board);
    if (emptyIndices.length === 0) return null;

    if (difficulty === 'easy') {
      return this.getRandomMove(emptyIndices);
    } else if (difficulty === 'tactical') {
      // 70% chance optimal, 30% random
      if (Math.random() < 0.3) {
        return this.getRandomMove(emptyIndices);
      }
      return this.getBestMove(board, gridDimension, aiMark, playerMark, 4);
    } else {
      // Unbeatable mode
      const maxDepth = gridDimension === 3 ? 9 : (gridDimension === 4 ? 4 : 3);
      return this.getBestMove(board, gridDimension, aiMark, playerMark, maxDepth);
    }
  },

  getEmptyIndices(board) {
    const indices = [];
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null || board[i] === '') {
        indices.push(i);
      }
    }
    return indices;
  },

  getRandomMove(emptyIndices) {
    const randomIndex = Math.floor(Math.random() * emptyIndices.length);
    return emptyIndices[randomIndex];
  },

  getBestMove(board, size, aiMark, playerMark, maxDepth) {
    const emptyIndices = this.getEmptyIndices(board);

    // Immediate win or block check first (speed optimization)
    for (let idx of emptyIndices) {
      board[idx] = aiMark;
      if (this.checkWinState(board, size, aiMark)) {
        board[idx] = null;
        return idx;
      }
      board[idx] = null;
    }

    for (let idx of emptyIndices) {
      board[idx] = playerMark;
      if (this.checkWinState(board, size, playerMark)) {
        board[idx] = null;
        return idx;
      }
      board[idx] = null;
    }

    let bestScore = -Infinity;
    let bestMove = emptyIndices[0];

    for (let idx of emptyIndices) {
      board[idx] = aiMark;
      let score = this.minimax(board, size, 0, false, -Infinity, Infinity, aiMark, playerMark, maxDepth);
      board[idx] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMove = idx;
      }
    }

    return bestMove;
  },

  minimax(board, size, depth, isMaximizing, alpha, beta, aiMark, playerMark, maxDepth) {
    if (this.checkWinState(board, size, aiMark)) return 100 - depth;
    if (this.checkWinState(board, size, playerMark)) return depth - 100;
    
    const empty = this.getEmptyIndices(board);
    if (empty.length === 0 || depth >= maxDepth) {
      return this.evaluateBoard(board, size, aiMark, playerMark);
    }

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let idx of empty) {
        board[idx] = aiMark;
        let evalScore = this.minimax(board, size, depth + 1, false, alpha, beta, aiMark, playerMark, maxDepth);
        board[idx] = null;
        maxEval = Math.max(maxEval, evalScore);
        alpha = Math.max(alpha, evalScore);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let idx of empty) {
        board[idx] = playerMark;
        let evalScore = this.minimax(board, size, depth + 1, true, alpha, beta, aiMark, playerMark, maxDepth);
        board[idx] = null;
        minEval = Math.min(minEval, evalScore);
        beta = Math.min(beta, evalScore);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  },

  evaluateBoard(board, size, aiMark, playerMark) {
    // Basic positional heuristic for depth-limited minimax
    let score = 0;
    const center = Math.floor((size * size) / 2);
    if (board[center] === aiMark) score += 5;
    if (board[center] === playerMark) score -= 5;
    return score;
  },

  checkWinState(board, size, mark) {
    const winLength = size === 3 ? 3 : 4;
    const lines = this.generateWinningLines(size, winLength);

    for (let line of lines) {
      let win = true;
      for (let idx of line) {
        if (board[idx] !== mark) {
          win = false;
          break;
        }
      }
      if (win) return true;
    }
    return false;
  },

  generateWinningLines(size, winLength) {
    const lines = [];

    // Rows
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size - winLength; c++) {
        const line = [];
        for (let k = 0; k < winLength; k++) {
          line.push(r * size + (c + k));
        }
        lines.push(line);
      }
    }

    // Columns
    for (let c = 0; c < size; c++) {
      for (let r = 0; r <= size - winLength; r++) {
        const line = [];
        for (let k = 0; k < winLength; k++) {
          line.push((r + k) * size + c);
        }
        lines.push(line);
      }
    }

    // Diagonals (Top-Left to Bottom-Right)
    for (let r = 0; r <= size - winLength; r++) {
      for (let c = 0; c <= size - winLength; c++) {
        const line = [];
        for (let k = 0; k < winLength; k++) {
          line.push((r + k) * size + (c + k));
        }
        lines.push(line);
      }
    }

    // Diagonals (Top-Right to Bottom-Left)
    for (let r = 0; r <= size - winLength; r++) {
      for (let c = winLength - 1; c < size; c++) {
        const line = [];
        for (let k = 0; k < winLength; k++) {
          line.push((r + k) * size + (c - k));
        }
        lines.push(line);
      }
    }

    return lines;
  }
};

window.AIEngine = AIEngine;
