export function* nQueenGenerator(n = 8) {
    const board = Array(n).fill().map(() => Array(n).fill(0)); // 0: empty, 1: queen
    const cols = new Set();
    const posDiag = new Set(); // (r + c)
    const negDiag = new Set(); // (r - c)
    let solutionFound = false;

    function* backtrack(row) {
        if (row === n) {
            solutionFound = true;
            yield {
                board: board.map(r => [...r]),
                log: `✓ Solution Found! All ${n} queens placed successfully.`,
                status: 'solution'
            };
            return true;
        }

        for (let col = 0; col < n; col++) {
            if (cols.has(col) || posDiag.has(row + col) || negDiag.has(row - col)) {
                continue; // Skip conflicts without yielding for speed
            }

            cols.add(col);
            posDiag.add(row + col);
            negDiag.add(row - col);
            board[row][col] = 1;

            yield {
                board: board.map(r => [...r]),
                current: { r: row, c: col },
                status: 'safe',
                log: `Placed Queen at [${row}, ${col}]`
            };

            if (yield* backtrack(row + 1)) {
                return true;
            }

            // Backtrack
            cols.delete(col);
            posDiag.delete(row + col);
            negDiag.delete(row - col);
            board[row][col] = 0;

            yield {
                board: board.map(r => [...r]),
                current: { r: row, c: col },
                status: 'backtrack',
                log: `Backtracking from [${row}, ${col}]`
            };
        }
        return false;
    }

    yield* backtrack(0);

    // Final yield to show the complete solution prominently
    if (solutionFound) {
        yield {
            board: board.map(r => [...r]),
            log: `N-Queen Problem Solved! ${n} queens placed without conflicts.`,
            status: 'complete'
        };
    }
}
