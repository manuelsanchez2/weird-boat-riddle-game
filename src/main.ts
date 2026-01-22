import './style.css';
import { RAW_LEVEL_LIST, RAW_LEVELS } from './levels';
import {
	resolveLevelData,
	SPRITE_BG,
	SPRITE_BLOCK_2_DOWN,
	SPRITE_BLOCK_2_UP,
	SPRITE_EXIT_DOWN,
	SPRITE_EXIT_UP,
	SPRITE_FULL_2,
	SPRITE_FULL_3,
	SPRITE_PLAYER_DOWN,
	SPRITE_PLAYER_UP,
	SPRITE_VOID,
} from './sprite-map';

let currentLevelId = RAW_LEVEL_LIST[0]?.id ?? 1;
let levelData = RAW_LEVELS[currentLevelId];
if (!levelData) {
	throw new Error('No levels found in src/data/levels.');
}
let { level, grid: gridState } = resolveLevelData(levelData);
let gameWon = false;
let exitTarget: { row: number; col: number } | null = null;

const gridEl = document.getElementById('grid') as HTMLDivElement | null;
const leftControls = document.getElementById('row-controls-left') as HTMLDivElement | null;
const rightControls = document.getElementById('row-controls-right') as HTMLDivElement | null;
const playerUpBtn = document.getElementById('player-up') as HTMLButtonElement | null;
const playerDownBtn = document.getElementById('player-down') as HTMLButtonElement | null;
const statusEl = document.getElementById('status') as HTMLParagraphElement | null;
const victoryModal = document.getElementById('victory-modal') as HTMLDivElement | null;
const victoryReset = document.getElementById('victory-reset') as HTMLButtonElement | null;
const levelSelect = document.getElementById('level-select') as HTMLSelectElement | null;
const victorySuggestions = document.getElementById('victory-suggestions') as HTMLDivElement | null;

if (
	!gridEl ||
	!leftControls ||
	!rightControls ||
	!playerUpBtn ||
	!playerDownBtn ||
	!statusEl ||
	!victoryModal ||
	!victoryReset ||
	!levelSelect ||
	!victorySuggestions
) {
	throw new Error('Missing required DOM elements.');
}

const SHEET_COLS = 7;

const isExitSprite = (spriteId: number) =>
	spriteId === SPRITE_EXIT_UP[0] ||
	spriteId === SPRITE_EXIT_UP[1] ||
	spriteId === SPRITE_EXIT_DOWN[0] ||
	spriteId === SPRITE_EXIT_DOWN[1];

const isVoid = (spriteId: number) => spriteId === SPRITE_VOID;

const isEmpty = (spriteId: number) => spriteId === -1 || spriteId === SPRITE_BG;

const isPassable = (spriteId: number) => isEmpty(spriteId) || isExitSprite(spriteId);

const makeSpriteCell = (spriteId: number) => {
	const cell = document.createElement('div');
	cell.className = 'sprite-cell';
	if (spriteId < 0 || spriteId === SPRITE_BG) {
		cell.classList.add('sprite-empty');
		return cell;
	}
	if (spriteId === SPRITE_VOID) {
		cell.classList.add('sprite-void');
		return cell;
	}
	const x = spriteId % SHEET_COLS;
	const y = Math.floor(spriteId / SHEET_COLS);
	cell.style.setProperty('--sprite-x', String(x));
	cell.style.setProperty('--sprite-y', String(y));
	return cell;
};

const findExitTop = (grid: number[][]) => {
	for (let row = 0; row < grid.length - 1; row += 1) {
		for (let col = 0; col < grid[row].length; col += 1) {
			if (grid[row][col] === SPRITE_EXIT_DOWN[0] && grid[row + 1][col] === SPRITE_EXIT_DOWN[1]) {
				return { row, col } as const;
			}
			if (grid[row][col] === SPRITE_EXIT_UP[0] && grid[row + 1][col] === SPRITE_EXIT_UP[1]) {
				return { row, col } as const;
			}
		}
	}
	return null;
};

const loadLevel = (levelId: number) => {
	const nextLevel = RAW_LEVELS[levelId];
	if (!nextLevel) {
		return;
	}
	currentLevelId = levelId;
	levelData = nextLevel;
	const resolved = resolveLevelData(levelData);
	level = resolved.level;
	gridState = resolved.grid;
	exitTarget = findExitTop(gridState);
	gameWon = false;
	victoryModal.classList.remove('open');
	victoryModal.setAttribute('aria-hidden', 'true');
	statusEl.textContent = 'Slide rows to make space, then move the player.';
	levelSelect.value = String(levelId);
	render();
};

const findPlayerTop = () => {
	for (let row = 0; row < gridState.length; row += 1) {
		for (let col = 0; col < gridState[row].length; col += 1) {
			const sprite = gridState[row][col];
			if (sprite === SPRITE_PLAYER_UP[0] || sprite === SPRITE_PLAYER_DOWN[0]) {
				const expected =
					sprite === SPRITE_PLAYER_UP[0] ? SPRITE_PLAYER_UP[1] : SPRITE_PLAYER_DOWN[1];
				if (row + 1 < gridState.length && gridState[row + 1][col] === expected) {
					return {
						row,
						col,
						dir: sprite === SPRITE_PLAYER_UP[0] ? 'up' : 'down',
					} as const;
				}
			}
		}
	}
	return null;
};

const renderGrid = () => {
	gridEl.classList.add('sprite-grid');
	gridEl.style.gridTemplateColumns = `repeat(${levelData.width}, var(--tile-size))`;
	gridEl.innerHTML = '';
	gridState.forEach(row => {
		row.forEach(spriteId => {
			const cell = makeSpriteCell(spriteId);
			gridEl.appendChild(cell);
		});
	});
};

const rowHasFixedCells = (rowIndex: number) =>
	gridState[rowIndex].some(spriteId => isVoid(spriteId) || isExitSprite(spriteId));

const rowHasOrphanedVerticalPiece = (rowIndex: number) => {
	const verticalPairs: Array<[number, number]> = [
		[SPRITE_PLAYER_UP[0], SPRITE_PLAYER_UP[1]],
		[SPRITE_PLAYER_DOWN[0], SPRITE_PLAYER_DOWN[1]],
		[SPRITE_BLOCK_2_UP[0], SPRITE_BLOCK_2_UP[1]],
		[SPRITE_BLOCK_2_DOWN[0], SPRITE_BLOCK_2_DOWN[1]],
		[SPRITE_EXIT_UP[0], SPRITE_EXIT_UP[1]],
		[SPRITE_EXIT_DOWN[0], SPRITE_EXIT_DOWN[1]],
		[SPRITE_FULL_2[0], SPRITE_FULL_2[1]],
	];
	for (let col = 0; col < levelData.width; col += 1) {
		const sprite = gridState[rowIndex][col];
		for (const [top, bottom] of verticalPairs) {
			if (sprite === top) {
				// Only treat as orphan if it looks like a vertical piece.
				if (rowIndex + 1 < levelData.height && gridState[rowIndex + 1][col] === bottom) {
					continue;
				}
				if (
					top === SPRITE_PLAYER_UP[0] ||
					top === SPRITE_PLAYER_DOWN[0] ||
					top === SPRITE_BLOCK_2_UP[0] ||
					top === SPRITE_BLOCK_2_DOWN[0] ||
					top === SPRITE_EXIT_UP[0] ||
					top === SPRITE_EXIT_DOWN[0]
				) {
					return true;
				}
			}
			if (sprite === bottom) {
				if (rowIndex - 1 >= 0 && gridState[rowIndex - 1][col] === top) {
					continue;
				}
				if (
					bottom === SPRITE_PLAYER_UP[1] ||
					bottom === SPRITE_PLAYER_DOWN[1] ||
					bottom === SPRITE_BLOCK_2_UP[1] ||
					bottom === SPRITE_BLOCK_2_DOWN[1] ||
					bottom === SPRITE_EXIT_UP[1] ||
					bottom === SPRITE_EXIT_DOWN[1]
				) {
					return true;
				}
			}
		}
		if (sprite === SPRITE_FULL_3[0]) {
			if (
				rowIndex + 2 < levelData.height &&
				gridState[rowIndex + 1][col] === SPRITE_FULL_3[1] &&
				gridState[rowIndex + 2][col] === SPRITE_FULL_3[2]
			) {
				continue;
			}
		}
		if (sprite === SPRITE_FULL_3[1]) {
			if (
				rowIndex - 1 >= 0 &&
				rowIndex + 1 < levelData.height &&
				gridState[rowIndex - 1][col] === SPRITE_FULL_3[0] &&
				gridState[rowIndex + 1][col] === SPRITE_FULL_3[2]
			) {
				continue;
			}
		}
		if (sprite === SPRITE_FULL_3[2]) {
			if (
				rowIndex - 2 >= 0 &&
				gridState[rowIndex - 1][col] === SPRITE_FULL_3[1] &&
				gridState[rowIndex - 2][col] === SPRITE_FULL_3[0]
			) {
				continue;
			}
		}
	}
	return false;
};

const getLinkedRows = (rowIndex: number) => {
	const linked = new Set<number>([rowIndex]);
	const addRow = (row: number) => {
		if (row >= 0 && row < levelData.height) {
			linked.add(row);
		}
	};
	const verticalPairs: Array<[number, number]> = [
		[SPRITE_PLAYER_UP[0], SPRITE_PLAYER_UP[1]],
		[SPRITE_PLAYER_DOWN[0], SPRITE_PLAYER_DOWN[1]],
		[SPRITE_BLOCK_2_UP[0], SPRITE_BLOCK_2_UP[1]],
		[SPRITE_BLOCK_2_DOWN[0], SPRITE_BLOCK_2_DOWN[1]],
		[SPRITE_EXIT_UP[0], SPRITE_EXIT_UP[1]],
		[SPRITE_EXIT_DOWN[0], SPRITE_EXIT_DOWN[1]],
		[SPRITE_FULL_2[0], SPRITE_FULL_2[1]],
	];
	for (let col = 0; col < levelData.width; col += 1) {
		const sprite = gridState[rowIndex][col];
		verticalPairs.forEach(([top, bottom]) => {
			if (sprite === top && rowIndex + 1 < levelData.height && gridState[rowIndex + 1][col] === bottom) {
				addRow(rowIndex + 1);
			}
			if (sprite === bottom && rowIndex - 1 >= 0 && gridState[rowIndex - 1][col] === top) {
				addRow(rowIndex - 1);
			}
		});

		if (sprite === SPRITE_FULL_3[0]) {
			if (
				rowIndex + 2 < levelData.height &&
				gridState[rowIndex + 1][col] === SPRITE_FULL_3[1] &&
				gridState[rowIndex + 2][col] === SPRITE_FULL_3[2]
			) {
				addRow(rowIndex + 1);
				addRow(rowIndex + 2);
			}
		}
		if (sprite === SPRITE_FULL_3[1]) {
			if (rowIndex - 1 >= 0 && gridState[rowIndex - 1][col] === SPRITE_FULL_3[0]) {
				addRow(rowIndex - 1);
			}
			if (rowIndex + 1 < levelData.height && gridState[rowIndex + 1][col] === SPRITE_FULL_3[2]) {
				addRow(rowIndex + 1);
			}
		}
		if (sprite === SPRITE_FULL_3[2]) {
			if (
				rowIndex - 2 >= 0 &&
				gridState[rowIndex - 1][col] === SPRITE_FULL_3[1] &&
				gridState[rowIndex - 2][col] === SPRITE_FULL_3[0]
			) {
				addRow(rowIndex - 1);
				addRow(rowIndex - 2);
			}
		}
	}
	return Array.from(linked).sort((a, b) => a - b);
};

const canShiftRows = (rowsToShift: number[], dir: 'left' | 'right') => {
	return rowsToShift.every(row => {
		if (rowHasFixedCells(row)) {
			return false;
		}
		if (rowHasOrphanedVerticalPiece(row)) {
			return false;
		}
		if (dir === 'left') {
			return isEmpty(gridState[row][0]);
		}
		return isEmpty(gridState[row][gridState[row].length - 1]);
	});
};

const canShiftRow = (rowIndex: number, dir: 'left' | 'right') => {
		const rowsToShift = getLinkedRows(rowIndex);
	return canShiftRows(rowsToShift, dir);
};

const shiftRow = (rowIndex: number, dir: 'left' | 'right') => {
	const rowsToShift = getLinkedRows(rowIndex);
	if (!canShiftRows(rowsToShift, dir)) {
		return false;
	}
	rowsToShift.forEach(rowIndexToShift => {
		const row = gridState[rowIndexToShift];
		if (dir === 'left') {
			row.shift();
			row.push(-1);
		} else {
			row.pop();
			row.unshift(-1);
		}
	});
	return true;
};

const movePlayer = (dir: 'up' | 'down') => {
	const player = findPlayerTop();
	if (!player) {
		return false;
	}
	const { row, col } = player;
	const topSprite = gridState[row][col];
	const bottomSprite = gridState[row + 1][col];
	if (dir === 'up') {
		if (row - 1 < 0 || !isPassable(gridState[row - 1][col])) {
			return false;
		}
		gridState[row - 1][col] = topSprite;
		gridState[row][col] = bottomSprite;
		gridState[row + 1][col] = -1;
		return true;
	}
	const nextRow = row + 2;
	if (nextRow >= gridState.length || !isPassable(gridState[nextRow][col])) {
		return false;
	}
	gridState[row][col] = -1;
	gridState[row + 1][col] = topSprite;
	gridState[nextRow][col] = bottomSprite;
	return true;
};

const renderRowControls = () => {
	leftControls.innerHTML = '';
	rightControls.innerHTML = '';
	for (let row = 0; row < levelData.height; row += 1) {
		if (rowHasFixedCells(row)) {
			const leftSpacer = document.createElement('div');
			leftSpacer.className = 'row-spacer';
			leftControls.appendChild(leftSpacer);
			const rightSpacer = document.createElement('div');
			rightSpacer.className = 'row-spacer';
			rightControls.appendChild(rightSpacer);
			continue;
		}
		const leftBtn = document.createElement('button');
		leftBtn.textContent = '◀';
		leftBtn.disabled = !canShiftRow(row, 'left');
		leftBtn.addEventListener('click', () => {
			if (shiftRow(row, 'left')) {
				statusEl.textContent = `Row ${row + 1} shifted left.`;
				render();
			}
		});

		const rightBtn = document.createElement('button');
		rightBtn.textContent = '▶';
		rightBtn.disabled = !canShiftRow(row, 'right');
		rightBtn.addEventListener('click', () => {
			if (shiftRow(row, 'right')) {
				statusEl.textContent = `Row ${row + 1} shifted right.`;
				render();
			}
		});

		leftControls.appendChild(leftBtn);
		rightControls.appendChild(rightBtn);
	}
};

const updatePlayerButtons = () => {
	const player = findPlayerTop();
	if (!player) {
		playerUpBtn.disabled = true;
		playerDownBtn.disabled = true;
		return;
	}
	if (gameWon) {
		playerUpBtn.disabled = true;
		playerDownBtn.disabled = true;
		return;
	}
	playerUpBtn.disabled = player.row - 1 < 0 || !isPassable(gridState[player.row - 1][player.col]);
	playerDownBtn.disabled =
		player.row + 2 >= gridState.length || !isPassable(gridState[player.row + 2][player.col]);
};

const checkVictory = () => {
	if (!exitTarget) {
		return;
	}
	const player = findPlayerTop();
	if (!player) {
		return;
	}
	if (player.row === exitTarget.row && player.col === exitTarget.col) {
		gameWon = true;
		victoryModal.classList.add('open');
		victoryModal.setAttribute('aria-hidden', 'false');
		statusEl.textContent = 'Level completed!';
		renderSuggestions();
	}
};

const resetGame = () => {
	loadLevel(currentLevelId);
};

const renderSuggestions = () => {
	victorySuggestions.innerHTML = '';
	const otherLevels = RAW_LEVEL_LIST.filter(({ id }) => id !== currentLevelId);
	if (otherLevels.length === 0) {
		const empty = document.createElement('span');
		empty.textContent = 'No other levels available yet.';
		victorySuggestions.appendChild(empty);
		return;
	}
	otherLevels.slice(0, 3).forEach(({ id }) => {
		const button = document.createElement('button');
		button.textContent = `Play Level ${id}`;
		button.addEventListener('click', () => {
			victoryModal.classList.remove('open');
			victoryModal.setAttribute('aria-hidden', 'true');
			loadLevel(id);
		});
		victorySuggestions.appendChild(button);
	});
};

const render = () => {
	renderGrid();
	renderRowControls();
	updatePlayerButtons();
	checkVictory();
};

const populateLevelSelect = () => {
	levelSelect.innerHTML = '';
	RAW_LEVEL_LIST.forEach(({ id }) => {
		const option = document.createElement('option');
		option.value = String(id);
		option.textContent = `Level ${id}`;
		levelSelect.appendChild(option);
	});
	levelSelect.value = String(currentLevelId);
};

playerUpBtn.addEventListener('click', () => {
	if (gameWon) {
		return;
	}
	if (movePlayer('up')) {
		statusEl.textContent = 'Player moved up.';
		render();
	}
});

playerDownBtn.addEventListener('click', () => {
	if (gameWon) {
		return;
	}
	if (movePlayer('down')) {
		statusEl.textContent = 'Player moved down.';
		render();
	}
});

victoryReset.addEventListener('click', resetGame);

levelSelect.addEventListener('change', () => {
	const nextId = Number(levelSelect.value);
	loadLevel(nextId);
});

populateLevelSelect();
loadLevel(currentLevelId);
