(function() {

    const SIZE = 12;
    const MINES = 20;
    const TOTAL = SIZE * SIZE;

    const board = document.querySelector('.minesweeper__board');
    const flagCount = document.querySelector('.minesweeper__flag-count');
    const restartBtn = document.querySelector('.minesweeper__restart');

    let mines;
    let numbers;
    let opened;
    let flags;
    let cells;
    let started;
    let over;
    let cursor;
    let exploded;

    let new_game = function() {
        mines = Array(TOTAL).fill(false);
        numbers = Array(TOTAL).fill(0);
        opened = Array(TOTAL).fill(false);
        flags = Array(TOTAL).fill(false);
        cells = [];

        started = false;
        over = false;
        cursor = 0;
        exploded = -1;

        board.innerHTML = '';

        for (let i = 0; i < TOTAL; i++) {
            let button = document.createElement('button');

            button.type = 'button';
            button.className = 'minesweeper__cell';
            button.tabIndex = -1;
            button.addEventListener('click', function() {
                cursor = i;
                player_move(i, 'open');
                render();
            });
            button.addEventListener('contextmenu', function(event) {
                event.preventDefault();
                cursor = i;
                player_move(i, 'flag');
                render();
            });

            board.append(button);
            cells.push(button);
        }

        render();
        board.focus();
    };

    let get_neighbors = function(index) {
        const row = Math.floor(index / SIZE);
        const col = index % SIZE;
        const result = [];

        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) {continue;}

                let next_row = row + dr;
                let next_col = col + dc;

                if (next_row >= 0 && next_row < SIZE && next_col >= 0 && next_col < SIZE) {
                    result.push(next_row * SIZE + next_col);
                }}}

        return result;
    };

    let place_mines = function(safe_index) {
        let free = [];

        for (let i = 0; i < TOTAL; i++) {
            if (i !== safe_index) {
                free.push(i);
            }
        }

        for (let i = free.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            let tmp = free[i];
            free[i] = free[j];
            free[j] = tmp;
        }

        for (let i = 0; i < MINES; i++) {
            mines[free[i]] = true;
        }

        for (let i = 0; i < TOTAL; i++) {
            if (mines[i]) {continue;}

            for (let neighbor of get_neighbors(i)) {
                if (mines[neighbor]) {
                    numbers[i]++;
                }
            }
        }
    };

    let open_area = function(index) {
        if (opened[index] || flags[index] || mines[index]) {
            return;
        }
        opened[index] = true;
        if (numbers[index] === 0) {
            for (let neighbor of get_neighbors(index)) {
                open_area(neighbor);
            }
        }
    };

    let toggle_flag = function(index) {
        if (over || opened[index]) {return;}
        flags[index] = !flags[index];
    };

    let dispatch_mine_event = function(name, detail) {
        board.dispatchEvent(new CustomEvent(name, { detail: detail }));
    };

    let player_move = function(index, action) {
        if (over) {
            return;
        }
        if (action === 'open' && (opened[index] || flags[index])) {
            return;
        }
        if (action === 'flag' && opened[index]) {
            return;
        }

        if (action === 'open' && !started) {
            started = true;
            dispatch_mine_event('mine.start', {
                row: Math.floor(index / SIZE),
                col: index % SIZE,
                index: index
            });
        }

        dispatch_mine_event('mine.step', {
            row: Math.floor(index / SIZE),
            col: index % SIZE,
            index: index,
            action: action
        });
    };

    let handle_start = function(event) {
        place_mines(event.detail.index);
    };

    let handle_step = function(event) {
        const detail = event.detail;
        const index = detail.index;

        if (detail.action === 'flag') {
            toggle_flag(index);
            return;
        }

        if (mines[index]) {
            exploded = index;
            dispatch_mine_event('mine.end', { result: 'lose' });
            return;
        }

        open_area(index);

        if (opened.filter(Boolean).length === TOTAL - MINES) {
            dispatch_mine_event('mine.end', { result: 'win' });
        }
    };

    let handle_end = function(event) {
        over = true;

        if (event.detail.result === 'win') {
            for (let i = 0; i < TOTAL; i++) {
                if (mines[i]) {
                    flags[i] = true;
                }
            }
        }
    };

    let render = function() {
        let count = 0;

        for (let i = 0; i < TOTAL; i++) {
            let cell = cells[i];

            cell.className = 'minesweeper__cell';
            cell.textContent = '';

            if (opened[i]) {
                cell.classList.add('minesweeper__cell_open');

                if (numbers[i] > 0) {
                    cell.textContent = numbers[i];
                }
            } else if (flags[i]) {
                cell.textContent = '🚩';
                cell.classList.add('minesweeper__cell_flag');
                count++;
            } else if (over && mines[i]) {
                cell.textContent = '💣';
                cell.classList.add('minesweeper__cell_mine');

                if (i === exploded) {
                    cell.classList.add('minesweeper__cell_exploded');
                }
            }

            if (i === cursor) {
                cell.classList.add('minesweeper__cell_cursor');
            }
        }

        flagCount.textContent = count;
    };

    let handle_keydown = function(event) {
        let row = Math.floor(cursor / SIZE);
        let col = cursor % SIZE;

        if (event.key === 'ArrowUp') {
            cursor = Math.max(0, row - 1) * SIZE + col;
        } else if (event.key === 'ArrowDown') {
            cursor = Math.min(SIZE - 1, row + 1) * SIZE + col;
        } else if (event.key === 'ArrowLeft') {
            cursor = row * SIZE + Math.max(0, col - 1);
        } else if (event.key === 'ArrowRight') {
            cursor = row * SIZE + Math.min(SIZE - 1, col + 1);
        } else if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();

            if (event.ctrlKey) {
                player_move(cursor, 'flag');
            } else {
                player_move(cursor, 'open');
            }
            render();
            return;
        } else {
            return;
        }

        event.preventDefault();
        render();
    };

    board.addEventListener('mine.start', handle_start);
    board.addEventListener('mine.step', handle_step);
    board.addEventListener('mine.end', handle_end);
    board.addEventListener('keydown', handle_keydown);
    restartBtn.addEventListener('click', new_game);

    new_game();
})();
