export class GridEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    draw(state) {
        const board = state.board;
        if (!board) return;

        const n = board.length;

        // FIX: Measure the PARENT (card body) to get available space, 
        // because the container itself might have collapsed size
        const parent = this.container.parentElement;
        const containerWidth = parent.clientWidth;
        const containerHeight = parent.clientHeight;
        const minDim = Math.min(containerWidth, containerHeight);

        // Ensure board is centered and square
        const boardSize = Math.floor(minDim * 0.9); // 90% of available space
        const cellSize = Math.floor(boardSize / n);

        this.container.style.gridTemplateColumns = `repeat(${n}, ${cellSize}px)`;
        this.container.style.gridTemplateRows = `repeat(${n}, ${cellSize}px)`;
        this.container.style.width = `${cellSize * n}px`;
        this.container.style.height = `${cellSize * n}px`;

        // Ensure clean clear
        this.container.innerHTML = '';

        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const cell = document.createElement('div');
                cell.className = `chess-cell ${(r + c) % 2 === 0 ? 'white' : 'black'}`;
                cell.style.width = `${cellSize}px`;
                cell.style.height = `${cellSize}px`;
                cell.style.fontSize = `${cellSize * 0.6}px`; // Scale icon

                // Content
                if (board[r][c] === 1) {
                    cell.innerHTML = '<i class="bi bi-suit-diamond-fill"></i>';
                    cell.classList.add('queen');
                }

                // Highlight Current Processing
                if (state.current && state.current.r === r && state.current.c === c) {
                    if (state.status === 'conflict') {
                        cell.classList.add('conflict');
                    } else if (state.status === 'safe') {
                        cell.classList.add('safe');
                    } else if (state.status === 'backtrack') {
                        // Optional: Visualize backtrack specifically?
                        cell.classList.add('conflict'); // Reuse conflict style for backtrack visualization momentarily
                    }
                }

                this.container.appendChild(cell);
            }
        }
    }
}
