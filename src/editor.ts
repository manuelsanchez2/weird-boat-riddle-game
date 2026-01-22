import './editor.css';
import { RAW_LEVEL_LIST, RAW_LEVELS } from './levels';
import {
	convertSpriteGridToLevel,
	SPRITE_BG,
	SPRITE_BLOCK_2_DOWN,
	SPRITE_BLOCK_2_UP,
	SPRITE_CIRCLE,
	SPRITE_EXIT_DOWN,
	SPRITE_EXIT_UP,
	SPRITE_FULL_1,
	SPRITE_FULL_2,
	SPRITE_FULL_3,
	SPRITE_PLAYER_DOWN,
	SPRITE_PLAYER_UP,
	SPRITE_TRIANGLE,
	SPRITE_VOID,
} from './sprite-map';

type Axis = 'h' | 'v';
type ToolId =
	| 'empty'
	| 'void'
	| 'full1'
	| 'full2'
	| 'full3'
	| 'player_up'
	| 'player_down'
	| 'boat_up'
	| 'boat_down'
	| 'triangle'
	| 'circle'
	| 'exit_up'
	| 'exit_down';

type Tool = {
	id: ToolId;
	label: string;
	preview: number | null;
};

type LevelExport = {
	width: number;
	height: number;
	exit: { col: number; dir: 'up' | 'down' };
	grid: number[][];
	pieces: ReturnType<typeof convertSpriteGridToLevel>['pieces'];
};

const gridEl = document.getElementById('editor-grid') as HTMLDivElement | null;
const paletteEl = document.getElementById('palette') as HTMLDivElement | null;
const gridWidthInput = document.getElementById('grid-width') as HTMLInputElement | null;
const gridHeightInput = document.getElementById('grid-height') as HTMLInputElement | null;
const axisSelect = document.getElementById('axis') as HTMLSelectElement | null;
const markerVariantSelect = document.getElementById('marker-variant') as HTMLSelectElement | null;
const levelLoadSelect = document.getElementById('level-load') as HTMLSelectElement | null;
const fileNameInput = document.getElementById('file-name') as HTMLInputElement | null;
const exportBtn = document.getElementById('export-json') as HTMLButtonElement | null;
const saveBtn = document.getElementById('save-json') as HTMLButtonElement | null;
const copyBtn = document.getElementById('copy-json') as HTMLButtonElement | null;
const importBtn = document.getElementById('import-json') as HTMLButtonElement | null;
const newBtn = document.getElementById('new-level') as HTMLButtonElement | null;
const outputEl = document.getElementById('json-output') as HTMLTextAreaElement | null;

if (
	!gridEl ||
	!paletteEl ||
	!gridWidthInput ||
	!gridHeightInput ||
	!axisSelect ||
	!markerVariantSelect ||
	!levelLoadSelect ||
	!fileNameInput ||
	!exportBtn ||
	!saveBtn ||
	!copyBtn ||
	!importBtn ||
	!newBtn ||
	!outputEl
) {
	throw new Error('Missing editor elements');
}

const SHEET_COLS = 7;

const tools: Tool[] = [
	{ id: 'empty', label: 'Empty', preview: -1 },
	{ id: 'void', label: 'Void', preview: SPRITE_VOID },
	{ id: 'full1', label: 'Full 1', preview: SPRITE_FULL_1 },
	{ id: 'full2', label: 'Full 2', preview: SPRITE_FULL_2[0] },
	{ id: 'full3', label: 'Full 3', preview: SPRITE_FULL_3[0] },
	{ id: 'player_down', label: 'Player Down', preview: SPRITE_PLAYER_DOWN[0] },
	{ id: 'player_up', label: 'Player Up', preview: SPRITE_PLAYER_UP[0] },
	{ id: 'boat_down', label: 'Boat Down', preview: SPRITE_BLOCK_2_DOWN[0] },
	{ id: 'boat_up', label: 'Boat Up', preview: SPRITE_BLOCK_2_UP[0] },
	{ id: 'triangle', label: 'Triangle', preview: SPRITE_TRIANGLE[0] },
	{ id: 'circle', label: 'Circle', preview: SPRITE_CIRCLE[0] },
	{ id: 'exit_down', label: 'Exit Down', preview: SPRITE_EXIT_DOWN[0] },
	{ id: 'exit_up', label: 'Exit Up', preview: SPRITE_EXIT_UP[0] },
];

let activeTool: ToolId = 'full1';
let grid: number[][] = buildEmptyGrid(9, 10);

function buildEmptyGrid(width: number, height: number) {
	return Array.from({ length: height }, () => Array.from({ length: width }, () => -1));
}

function setGrid(newGrid: number[][]) {
	grid = newGrid;
	renderGrid();
}

function makeSpriteCell(spriteId: number) {
	const cell = document.createElement('div');
	cell.className = 'sprite-cell';
	if (spriteId < 0 || spriteId === SPRITE_BG) {
		cell.classList.add('empty');
		return cell;
	}
	if (spriteId === SPRITE_VOID) {
		cell.classList.add('void');
		return cell;
	}
	const x = spriteId % SHEET_COLS;
	const y = Math.floor(spriteId / SHEET_COLS);
	cell.style.setProperty('--sprite-x', String(x));
	cell.style.setProperty('--sprite-y', String(y));
	return cell;
}

function renderGrid() {
	gridEl.style.gridTemplateColumns = `repeat(${grid[0]?.length ?? 0}, var(--tile-size))`;
	gridEl.innerHTML = '';
	grid.forEach((row, rowIndex) => {
		row.forEach((spriteId, colIndex) => {
			const cell = makeSpriteCell(spriteId);
			cell.dataset.row = String(rowIndex);
			cell.dataset.col = String(colIndex);
			cell.addEventListener('contextmenu', event => {
				event.preventDefault();
				applyTool(rowIndex, colIndex, 'empty');
			});
			cell.addEventListener('click', () => {
				applyTool(rowIndex, colIndex, activeTool);
			});
			gridEl.appendChild(cell);
		});
	});
}

function applyTool(row: number, col: number, tool: ToolId) {
	const axis = axisSelect.value as Axis;
	const variant = Number(markerVariantSelect.value) as 0 | 1 | 2 | 3;

	const safeSet = (r: number, c: number, value: number) => {
		if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) {
			return;
		}
		grid[r][c] = value;
	};

	if (tool === 'empty') {
		safeSet(row, col, -1);
		renderGrid();
		return;
	}
	if (tool === 'void') {
		safeSet(row, col, SPRITE_VOID);
		renderGrid();
		return;
	}
	if (tool === 'full1') {
		safeSet(row, col, SPRITE_FULL_1);
		renderGrid();
		return;
	}
	if (tool === 'full2') {
		const frames = SPRITE_FULL_2;
		if (axis === 'h') {
			safeSet(row, col, frames[0]);
			safeSet(row, col + 1, frames[1]);
		} else {
			safeSet(row, col, frames[0]);
			safeSet(row + 1, col, frames[1]);
		}
		renderGrid();
		return;
	}
	if (tool === 'full3') {
		const frames = SPRITE_FULL_3;
		if (axis === 'h') {
			safeSet(row, col, frames[0]);
			safeSet(row, col + 1, frames[1]);
			safeSet(row, col + 2, frames[2]);
		} else {
			safeSet(row, col, frames[0]);
			safeSet(row + 1, col, frames[1]);
			safeSet(row + 2, col, frames[2]);
		}
		renderGrid();
		return;
	}
	if (tool === 'player_down') {
		safeSet(row, col, SPRITE_PLAYER_DOWN[0]);
		safeSet(row + 1, col, SPRITE_PLAYER_DOWN[1]);
		renderGrid();
		return;
	}
	if (tool === 'player_up') {
		safeSet(row, col, SPRITE_PLAYER_UP[0]);
		safeSet(row + 1, col, SPRITE_PLAYER_UP[1]);
		renderGrid();
		return;
	}
	if (tool === 'boat_down') {
		safeSet(row, col, SPRITE_BLOCK_2_DOWN[0]);
		safeSet(row + 1, col, SPRITE_BLOCK_2_DOWN[1]);
		renderGrid();
		return;
	}
	if (tool === 'boat_up') {
		safeSet(row, col, SPRITE_BLOCK_2_UP[0]);
		safeSet(row + 1, col, SPRITE_BLOCK_2_UP[1]);
		renderGrid();
		return;
	}
	if (tool === 'triangle') {
		safeSet(row, col, SPRITE_TRIANGLE[variant]);
		renderGrid();
		return;
	}
	if (tool === 'circle') {
		safeSet(row, col, SPRITE_CIRCLE[variant]);
		renderGrid();
		return;
	}
	if (tool === 'exit_down') {
		safeSet(row, col, SPRITE_EXIT_DOWN[0]);
		safeSet(row + 1, col, SPRITE_EXIT_DOWN[1]);
		renderGrid();
		return;
	}
	if (tool === 'exit_up') {
		safeSet(row, col, SPRITE_EXIT_UP[0]);
		safeSet(row + 1, col, SPRITE_EXIT_UP[1]);
		renderGrid();
	}
}

function renderPalette() {
	paletteEl.innerHTML = '';
	tools.forEach(tool => {
		const item = document.createElement('div');
		item.className = 'palette-item';
		if (tool.id === activeTool) {
			item.classList.add('active');
		}
		const sprite = makeSpriteCell(tool.preview ?? -1);
		sprite.classList.add('palette-swatch');
		item.appendChild(sprite);
		const label = document.createElement('span');
		label.textContent = tool.label;
		item.appendChild(label);
		item.addEventListener('click', () => {
			activeTool = tool.id;
			renderPalette();
		});
		paletteEl.appendChild(item);
	});
}

function exportLevel(): LevelExport {
	const width = Number(gridWidthInput.value);
	const height = Number(gridHeightInput.value);
	let exitCol = 0;
	let exitDir: 'up' | 'down' = 'down';

	for (let row = 0; row < grid.length - 1; row += 1) {
		for (let col = 0; col < grid[row].length; col += 1) {
			if (
				grid[row][col] === SPRITE_EXIT_DOWN[0] &&
				grid[row + 1][col] === SPRITE_EXIT_DOWN[1]
			) {
				exitCol = col;
				exitDir = 'down';
				break;
			}
			if (grid[row][col] === SPRITE_EXIT_UP[0] && grid[row + 1][col] === SPRITE_EXIT_UP[1]) {
				exitCol = col;
				exitDir = 'up';
				break;
			}
		}
	}

	const levelFromGrid = convertSpriteGridToLevel({
		width,
		height,
		exit: { col: exitCol, dir: exitDir },
		grid,
	});

	return {
		width,
		height,
		exit: { col: exitCol, dir: exitDir },
		grid: grid.map(row => [...row]),
		pieces: levelFromGrid.pieces,
	};
}

function syncOutput() {
	const level = exportLevel();
	outputEl.value = JSON.stringify(level, null, 2);
}

function updateGridSize() {
	const width = Number(gridWidthInput.value);
	const height = Number(gridHeightInput.value);
	const newGrid = buildEmptyGrid(width, height);
	for (let r = 0; r < Math.min(height, grid.length); r += 1) {
		for (let c = 0; c < Math.min(width, grid[0].length); c += 1) {
			newGrid[r][c] = grid[r][c];
		}
	}
	setGrid(newGrid);
	syncOutput();
}

const populateLevelLoad = () => {
	levelLoadSelect.innerHTML = '';
	RAW_LEVEL_LIST.forEach(({ id }) => {
		const option = document.createElement('option');
		option.value = String(id);
		option.textContent = `Level ${id}`;
		levelLoadSelect.appendChild(option);
	});
};

async function saveToFile() {
	const data = syncAndGetBlob();
	const fileName = fileNameInput.value.trim() || 'level.json';
	if ('showSaveFilePicker' in window) {
		const picker = await (
			window as unknown as { showSaveFilePicker: Function }
		).showSaveFilePicker({
			suggestedName: fileName,
			types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }],
		});
		const writable = await picker.createWritable();
		await writable.write(data);
		await writable.close();
		return;
	}
	const url = URL.createObjectURL(data);
	const link = document.createElement('a');
	link.href = url;
	link.download = fileName;
	link.click();
	URL.revokeObjectURL(url);
}

function syncAndGetBlob() {
	syncOutput();
	return new Blob([outputEl.value], { type: 'application/json' });
}

function importLevel() {
	try {
		const parsed = JSON.parse(outputEl.value) as LevelExport;
		if (!Array.isArray(parsed.grid)) {
			throw new Error('Invalid grid');
		}
		gridWidthInput.value = String(parsed.width);
		gridHeightInput.value = String(parsed.height);
		setGrid(parsed.grid);
	} catch (error) {
		alert('Invalid JSON');
	}
}

newBtn.addEventListener('click', () => {
	setGrid(buildEmptyGrid(Number(gridWidthInput.value), Number(gridHeightInput.value)));
	syncOutput();
});

levelLoadSelect.addEventListener('change', () => {
	const id = Number(levelLoadSelect.value);
	const level = RAW_LEVELS[id];
	if (!level || !level.grid) {
		return;
	}
	gridWidthInput.value = String(level.width);
	gridHeightInput.value = String(level.height);
	setGrid(level.grid.map(row => [...row]));
	syncOutput();
});

exportBtn.addEventListener('click', syncOutput);

copyBtn.addEventListener('click', async () => {
	syncOutput();
	await navigator.clipboard.writeText(outputEl.value);
});

importBtn.addEventListener('click', importLevel);

saveBtn.addEventListener('click', async () => {
	await saveToFile();
});

[gridWidthInput, gridHeightInput].forEach(input => {
	input.addEventListener('change', updateGridSize);
});

renderPalette();
renderGrid();
populateLevelLoad();
syncOutput();
