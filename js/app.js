/* ==========================================================================
   Nexus Tic-Tac-Toe - Main Application Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Sub-Systems
  window.ThemeManager.init();
  window.AudioEngine.init();
  window.ParticleEngine.init();

  // DOM Element References
  const gameBoardEl = document.getElementById('gameBoard');
  const statusTextEl = document.getElementById('statusText');
  const cardXEl = document.getElementById('cardX');
  const cardOEl = document.getElementById('cardO');
  const scoreXEl = document.getElementById('scoreX');
  const scoreOEl = document.getElementById('scoreO');
  const scoreDrawsEl = document.getElementById('scoreDraws');
  const streakCountEl = document.getElementById('streakCount');
  const nameOEl = document.getElementById('nameO');

  const modeSelector = document.getElementById('modeSelector');
  const difficultyGroup = document.getElementById('difficultyGroup');
  const difficultySelector = document.getElementById('difficultySelector');
  const gridSelector = document.getElementById('gridSelector');

  const resetGameBtn = document.getElementById('resetGameBtn');
  const undoMoveBtn = document.getElementById('undoMoveBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');

  const winningLineSvg = document.getElementById('winningLineSvg');
  const winLine = document.getElementById('winLine');

  // Victory Modal Elements
  const victoryModal = document.getElementById('victoryModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalIconWrap = document.getElementById('modalIconWrap');
  const modalRematchBtn = document.getElementById('modalRematchBtn');
  const statTotalMoves = document.getElementById('statTotalMoves');
  const statMatchTime = document.getElementById('statMatchTime');

  let isAITinking = false;

  // Initialize Game Logic
  window.GameEngine.init(3, 'pvp', 'easy');
  renderBoard();
  updateUI();

  // ==========================================================================
  // Board Rendering & Cell Event Wiring
  // ==========================================================================
  function renderBoard() {
    const size = window.GameEngine.gridSize;
    gameBoardEl.innerHTML = '';
    gameBoardEl.className = `game-board grid-${size}x${size}`;
    gameBoardEl.setAttribute('data-grid', size);

    clearWinLine();

    for (let i = 0; i < size * size; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.setAttribute('data-index', i);

      cell.addEventListener('click', (e) => handleCellClick(i, e));
      gameBoardEl.appendChild(cell);
    }
  }

  function handleCellClick(index, event) {
    if (!window.GameEngine.gameActive || isAITinking) return;
    if (window.GameEngine.board[index] !== null) return;

    // Create ripple effect on click location
    createRipple(event);

    const cellEl = gameBoardEl.children[index];
    const rect = cellEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const currentPlayer = window.GameEngine.currentPlayer;
    const color = currentPlayer === 'X' ? 'var(--primary-color)' : 'var(--secondary-color)';

    // Play Sound & Burst Particles
    window.AudioEngine.play(currentPlayer === 'X' ? 'markX' : 'markO');
    window.ParticleEngine.burst(centerX, centerY, color, 20);

    // Process Move in Logic Engine
    const result = window.GameEngine.makeMove(index);
    renderMark(cellEl, currentPlayer);

    if (result.status === 'win') {
      handleWin(result);
    } else if (result.status === 'draw') {
      handleDraw(result);
    } else {
      updateUI();

      // Trigger AI Move if mode is AI and it's AI's turn (O)
      if (window.GameEngine.mode === 'ai' && window.GameEngine.currentPlayer === 'O') {
        triggerAIMove();
      }
    }
  }

  function triggerAIMove() {
    isAITinking = true;
    updateUI();

    setTimeout(() => {
      if (!window.GameEngine.gameActive) {
        isAITinking = false;
        return;
      }

      const aiMove = window.AIEngine.getMove(
        [...window.GameEngine.board],
        window.GameEngine.gridSize,
        window.GameEngine.difficulty,
        'O',
        'X'
      );

      if (aiMove !== null) {
        const cellEl = gameBoardEl.children[aiMove];
        const rect = cellEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        window.AudioEngine.play('markO');
        window.ParticleEngine.burst(centerX, centerY, 'var(--secondary-color)', 20);

        const result = window.GameEngine.makeMove(aiMove);
        renderMark(cellEl, 'O');

        if (result.status === 'win') {
          handleWin(result);
        } else if (result.status === 'draw') {
          handleDraw(result);
        } else {
          updateUI();
        }
      }

      isAITinking = false;
      updateUI();
    }, 450); // Natural response delay
  }

  function renderMark(cellEl, player) {
    cellEl.classList.add('taken');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 50 50');
    svg.setAttribute('class', 'cell-svg');

    if (player === 'X') {
      const path1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path1.setAttribute('d', 'M10 10 L40 40 M40 10 L10 40');
      path1.setAttribute('class', 'path-x');
      svg.appendChild(path1);
    } else {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '25');
      circle.setAttribute('cy', '25');
      circle.setAttribute('r', '16');
      circle.setAttribute('fill', 'none');
      circle.setAttribute('class', 'path-o');
      svg.appendChild(circle);
    }

    cellEl.appendChild(svg);
  }

  // ==========================================================================
  // Win & Draw Handling & Laser Strike Animation
  // ==========================================================================
  function handleWin(result) {
    updateUI();
    highlightWinningCells(result.line);
    drawWinningLaserLine(result.line);

    window.AudioEngine.play('victory');
    window.ParticleEngine.confettiBurst();

    setTimeout(() => {
      showVictoryModal(result.winner, result.moves);
    }, 900);
  }

  function handleDraw(result) {
    updateUI();
    window.AudioEngine.play('draw');
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 400);

    setTimeout(() => {
      showVictoryModal('draw', result.moves);
    }, 700);
  }

  function highlightWinningCells(line) {
    line.forEach(idx => {
      if (gameBoardEl.children[idx]) {
        gameBoardEl.children[idx].classList.add('winning-cell');
      }
    });
  }

  function drawWinningLaserLine(line) {
    if (!line || line.length === 0) return;

    const firstCell = gameBoardEl.children[line[0]];
    const lastCell = gameBoardEl.children[line[line.length - 1]];
    const boardRect = gameBoardEl.getBoundingClientRect();

    const r1 = firstCell.getBoundingClientRect();
    const r2 = lastCell.getBoundingClientRect();

    const x1 = ((r1.left + r1.width / 2 - boardRect.left) / boardRect.width) * 100;
    const y1 = ((r1.top + r1.height / 2 - boardRect.top) / boardRect.height) * 100;
    const x2 = ((r2.left + r2.width / 2 - boardRect.left) / boardRect.width) * 100;
    const y2 = ((r2.top + r2.height / 2 - boardRect.top) / boardRect.height) * 100;

    winLine.setAttribute('x1', x1);
    winLine.setAttribute('y1', y1);
    winLine.setAttribute('x2', x2);
    winLine.setAttribute('y2', y2);

    winLine.classList.remove('hidden-line');
  }

  function clearWinLine() {
    winLine.classList.add('hidden-line');
  }

  // ==========================================================================
  // UI Updates & Controls
  // ==========================================================================
  function updateUI() {
    // Score updates
    scoreXEl.textContent = window.GameEngine.scores.X;
    scoreOEl.textContent = window.GameEngine.scores.O;
    scoreDrawsEl.textContent = window.GameEngine.scores.draws;
    streakCountEl.innerHTML = `${window.GameEngine.winStreak} <span class="streak-fire">🔥</span>`;

    nameOEl.textContent = window.GameEngine.mode === 'ai' ? 'AI Bot' : 'Player O';

    // Active Card highlights
    if (window.GameEngine.currentPlayer === 'X') {
      cardXEl.classList.add('active');
      cardOEl.classList.remove('active');
    } else {
      cardOEl.classList.add('active');
      cardXEl.classList.remove('active');
    }

    // Status Banner text
    if (!window.GameEngine.gameActive) {
      statusTextEl.textContent = 'Match Completed';
    } else if (isAITinking) {
      statusTextEl.textContent = 'AI is calculating move...';
    } else {
      const pName = window.GameEngine.currentPlayer === 'X' ? 'Player X' : (window.GameEngine.mode === 'ai' ? 'AI Bot' : 'Player O');
      statusTextEl.textContent = `${pName}'s Turn`;
    }

    // Undo button state
    undoMoveBtn.disabled = window.GameEngine.moveHistory.length === 0 || !window.GameEngine.gameActive || isAITinking;
  }

  function createRipple(event) {
    const cell = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(cell.clientWidth, cell.clientHeight);
    const radius = diameter / 2;

    const rect = cell.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');

    const ripple = cell.getElementsByClassName('ripple')[0];
    if (ripple) ripple.remove();
    cell.appendChild(circle);
  }

  function showVictoryModal(winner, totalMoves) {
    if (winner === 'X') {
      modalTitle.textContent = 'VICTORY!';
      modalSubtitle.textContent = 'Player X dominated the grid!';
      modalIconWrap.innerHTML = '<svg viewBox="0 0 24 24" class="mark-icon-svg x-svg"><path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
    } else if (winner === 'O') {
      modalTitle.textContent = window.GameEngine.mode === 'ai' ? 'AI VICTORY!' : 'PLAYER O WINS!';
      modalSubtitle.textContent = window.GameEngine.mode === 'ai' ? 'The AI algorithm outperformed you this round!' : 'Player O claimed victory!';
      modalIconWrap.innerHTML = '<svg viewBox="0 0 24 24" class="mark-icon-svg o-svg"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="3.5"/></circle></svg>';
    } else {
      modalTitle.textContent = 'DRAW!';
      modalSubtitle.textContent = 'A tense match ending in total grid deadlock!';
      modalIconWrap.innerHTML = '<span style="font-size: 2rem;">🤝</span>';
    }

    statTotalMoves.textContent = totalMoves;
    statMatchTime.textContent = `${window.GameEngine.getMatchDuration()}s`;
    victoryModal.classList.remove('hidden');
  }

  // ==========================================================================
  // Event Listeners for Controls & Settings
  // ==========================================================================
  soundToggleBtn.addEventListener('click', () => {
    window.AudioEngine.toggleSound();
  });

  resetGameBtn.addEventListener('click', () => {
    window.AudioEngine.play('click');
    window.GameEngine.resetBoard();
    renderBoard();
    updateUI();
  });

  modalRematchBtn.addEventListener('click', () => {
    window.AudioEngine.play('click');
    victoryModal.classList.add('hidden');
    window.GameEngine.resetBoard();
    renderBoard();
    updateUI();
  });

  undoMoveBtn.addEventListener('click', () => {
    if (window.GameEngine.undoMove()) {
      window.AudioEngine.play('undo');
      renderBoard();
      // Re-populate marks from move history
      window.GameEngine.moveHistory.forEach(m => {
        renderMark(gameBoardEl.children[m.index], m.player);
      });
      updateUI();
    }
  });

  // Mode Selection
  modeSelector.querySelectorAll('.segment-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      window.AudioEngine.play('click');
      modeSelector.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      const mode = e.currentTarget.getAttribute('data-mode');
      if (mode === 'ai') {
        difficultyGroup.classList.remove('hidden');
      } else {
        difficultyGroup.classList.add('hidden');
      }

      window.GameEngine.init(window.GameEngine.gridSize, mode, window.GameEngine.difficulty);
      renderBoard();
      updateUI();
    });
  });

  // Difficulty Selection
  difficultySelector.querySelectorAll('.segment-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      window.AudioEngine.play('click');
      difficultySelector.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      const diff = e.currentTarget.getAttribute('data-diff');
      window.GameEngine.difficulty = diff;
    });
  });

  // Grid Selection
  gridSelector.querySelectorAll('.segment-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      window.AudioEngine.play('click');
      gridSelector.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      const gridSize = parseInt(e.currentTarget.getAttribute('data-grid'));
      window.GameEngine.init(gridSize, window.GameEngine.mode, window.GameEngine.difficulty);
      renderBoard();
      updateUI();
    });
  });
});
