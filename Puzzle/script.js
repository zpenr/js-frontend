(function () {
    'use strict';

    const COLS = 9;
    const ROWS = 6;
    const TOTAL = COLS * ROWS;
    const POSITION_X_STEP = 100 / (COLS - 1);
    const POSITION_Y_STEP = 100 / (ROWS - 1);
    const DRAG_THRESHOLD = 5;
    const WRONG_HIGHLIGHT_MS = 500;

    const board = document.getElementById('board');
    const tray = document.getElementById('tray');
    const trayFrame = tray.closest('.tray-frame');

    const cells = [];
    const pieces = [];
    const classTimers = new WeakMap();

    let selectedPiece = null;
    let placedCount = 0;
    let solved = false;
    let ignoreClickAfterDrag = false;
    let ignoreClickTimer = null;
    let dragState = null;

    function backgroundPosition(pieceId) {
        const row = Math.floor(pieceId / COLS);
        const col = pieceId % COLS;

        return (col * POSITION_X_STEP) + '% ' + (row * POSITION_Y_STEP) + '%';}

    function shuffleArray(items) {
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = items[i];
            items[i] = items[j];
            items[j] = tmp;}

        return items;}

    function retriggerClass(element, className, duration) {
        let timers = classTimers.get(element);

        if (!timers) {
            timers = {};
            classTimers.set(element, timers);}

        if (timers[className]) {window.clearTimeout(timers[className]);}

        element.classList.remove(className);
        void element.offsetWidth;
        element.classList.add(className);

        timers[className] = window.setTimeout(function () {
            element.classList.remove(className);
            timers[className] = null;
        }, duration);}

    function syncSelection() {
        pieces.forEach(function (piece, pieceId) {
            const isSelected = !solved && selectedPiece === pieceId;

            piece.classList.toggle('piece--selected', isSelected);
            piece.setAttribute('aria-pressed', String(isSelected));});}

    function resetDragVisuals() {
        if (!dragState) {return;}

        if (dragState.ghost) {dragState.ghost.remove();}

        dragState.piece.classList.remove('piece--dragging');

        if (dragState.target !== null) {cells[dragState.target].classList.remove('cell--drop-target');}

        try {
            if (dragState.piece.hasPointerCapture(dragState.pointerId)) {dragState.piece.releasePointerCapture(dragState.pointerId);}
        } catch (error) {
        }

        dragState = null;
    }

    function placePiece(pieceId, position) {
        const piece = pieces[pieceId];
        const cell = cells[position];

        selectedPiece = null;
        piece.hidden = true;
        piece.classList.remove('piece--selected', 'piece--dragging', 'piece--wrong');
        piece.setAttribute('aria-pressed', 'false');
        syncSelection();

        cell.classList.remove('cell--drop-target', 'cell--wrong');
        cell.classList.add('cell--filled');
        cell.disabled = true;
        cell.style.backgroundPosition = backgroundPosition(position);
        cell.setAttribute('aria-label', 'Фрагмент ' + (pieceId + 1) + ' на месте');

        placedCount++;

        if (placedCount === TOTAL) {
            solved = true;
            board.classList.add('board--solved');
            trayFrame.classList.add('tray-frame--empty');
        }}

    function attemptPlace(pieceId, position) {
        if (solved) {return;}

        const cell = cells[position];

        if (cell.classList.contains('cell--filled')) {return;}

        if (pieceId !== position) {
            retriggerClass(cell, 'cell--wrong', WRONG_HIGHLIGHT_MS);
            retriggerClass(pieces[pieceId], 'piece--wrong', WRONG_HIGHLIGHT_MS);
            return;
        }

        placePiece(pieceId, position);
    }

    function handleCellClick(event) {
        if (solved) {return;}

        const cell = event.currentTarget;
        const position = Number(cell.dataset.pos);

        if (cell.classList.contains('cell--filled') || selectedPiece === null) {return;}

        attemptPlace(selectedPiece, position);
    }

    function suppressDragClick() {
        ignoreClickAfterDrag = true;

        if (ignoreClickTimer !== null) {window.clearTimeout(ignoreClickTimer);}

        ignoreClickTimer = window.setTimeout(function () {
            ignoreClickAfterDrag = false;
            ignoreClickTimer = null;
        }, 0);
    }

    function handlePieceClick(event) {
        const piece = event.currentTarget;
        const pieceId = Number(piece.dataset.piece);
        const isClickAfterDrag = event.detail !== 0 && ignoreClickAfterDrag;

        if (solved || piece.hidden || isClickAfterDrag) {return;}

        selectedPiece = selectedPiece === pieceId ? null : pieceId;
        syncSelection();
    }

    function handlePointerDown(event) {
        if (solved) {return;}

        if (event.pointerType === 'mouse' && event.button !== 0) {return;}

        const piece = event.currentTarget;
        const rect = piece.getBoundingClientRect();

        dragState = {
            pointerId: event.pointerId,
            piece: piece,
            pieceId: Number(piece.dataset.piece),
            startX: event.clientX,
            startY: event.clientY,
            offsetX: event.clientX - rect.left,
            offsetY: event.clientY - rect.top,
            width: rect.width,
            height: rect.height,
            active: false,
            ghost: null,
            target: null
        };

        try {
            piece.setPointerCapture(event.pointerId);
        } catch (error) {
        }
    }

    function handlePointerMove(event) {
        const state = dragState;

        if (!state || event.pointerId !== state.pointerId) {return;}

        const dx = event.clientX - state.startX;
        const dy = event.clientY - state.startY;

        if (!state.active) {
            if (Math.hypot(dx, dy) < DRAG_THRESHOLD) {return;}

            state.active = true;

            if (selectedPiece !== null) {
                selectedPiece = null;
                syncSelection();
            }

            const ghost = document.createElement('div');
            ghost.className = 'drag-ghost';
            ghost.style.width = state.width + 'px';
            ghost.style.height = state.height + 'px';
            ghost.style.backgroundPosition = backgroundPosition(state.pieceId);
            ghost.style.left = (event.clientX - state.offsetX) + 'px';
            ghost.style.top = (event.clientY - state.offsetY) + 'px';
            document.body.append(ghost);

            state.ghost = ghost;
            state.piece.classList.add('piece--dragging');
        }

        event.preventDefault();

        state.ghost.style.left = (event.clientX - state.offsetX) + 'px';
        state.ghost.style.top = (event.clientY - state.offsetY) + 'px';

        const pointed = document.elementFromPoint(event.clientX, event.clientY);
        const cell = pointed ? pointed.closest('.cell') : null;
        let target = null;

        if (cell && board.contains(cell) && !cell.classList.contains('cell--filled')) {target = Number(cell.dataset.pos);}

        if (target !== state.target) {
            if (state.target !== null) {cells[state.target].classList.remove('cell--drop-target');}

            state.target = target;

            if (target !== null) {cells[target].classList.add('cell--drop-target');}
        }
    }

    function handlePointerUp(event) {
        const state = dragState;

        if (!state || event.pointerId !== state.pointerId) {return;}

        const wasActive = state.active;
        const pieceId = state.pieceId;
        const target = state.target;

        resetDragVisuals();

        if (!wasActive) {return;}

        if (event.type === 'pointerup') {
            suppressDragClick();

            if (target !== null) {attemptPlace(pieceId, target);}
        }
    }

    function buildBoard() {
        for (let position = 0; position < TOTAL; position++) {
            const cell = document.createElement('button');

            cell.type = 'button';
            cell.className = 'cell';
            cell.dataset.pos = String(position);
            cell.setAttribute('aria-label', 'Ячейка ' + (position + 1) + ', пусто');
            cell.addEventListener('click', handleCellClick);

            board.append(cell);
            cells.push(cell);
        }
    }

    function buildTray() {
        for (let pieceId = 0; pieceId < TOTAL; pieceId++) {
            const piece = document.createElement('button');

            piece.type = 'button';
            piece.className = 'piece';
            piece.dataset.piece = String(pieceId);
            piece.style.backgroundPosition = backgroundPosition(pieceId);
            piece.setAttribute('aria-label', 'Кусочек ' + (pieceId + 1));
            piece.setAttribute('aria-pressed', 'false');

            piece.addEventListener('click', handlePieceClick);
            piece.addEventListener('pointerdown', handlePointerDown);

            tray.append(piece);
            pieces.push(piece);
        }
    }

    function layoutPieces() {
        const slots = shuffleArray(Array.from({ length: TOTAL }, function (_, index) {
            return index;
        }));

        pieces.forEach(function (piece, pieceId) {
            const slot = slots[pieceId];
            const row = Math.floor(slot / COLS);
            const col = slot % COLS;

            piece.hidden = false;
            piece.className = 'piece';
            piece.style.gridRowStart = String(row + 1);
            piece.style.gridColumnStart = String(col + 1);
            piece.setAttribute('aria-pressed', 'false');
        });
    }

    function init() {
        buildBoard();
        buildTray();
        layoutPieces();

        board.addEventListener('contextmenu', function (event) {
            event.preventDefault();
        });

        tray.addEventListener('contextmenu', function (event) {
            event.preventDefault();
        });

        window.addEventListener('pointermove', handlePointerMove, { passive: false });
        window.addEventListener('pointerup', handlePointerUp);
        window.addEventListener('pointercancel', handlePointerUp);
        window.addEventListener('blur', resetDragVisuals);
    }
    init();
})();
