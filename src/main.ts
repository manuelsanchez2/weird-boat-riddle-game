import "./style.css";
import {
	RAW_LEVELS,
	SPRITE_BG,
	SPRITE_BLOCK_2_DOWN,
	SPRITE_BLOCK_2_UP,
	SPRITE_PLAYER_DOWN,
	SPRITE_PLAYER_UP,
	convertSpriteGridToLevel,
	getExitSprites,
} from "./sprite-map";

const rawLevel = RAW_LEVELS[1];
const level = convertSpriteGridToLevel(rawLevel);
let gridState = rawLevel.grid.map((row) => [...row]);

const exitSprites = getExitSprites(level);

const gridEl = document.getElementById("grid") as HTMLDivElement | null;
const exitEl = document.getElementById("exit") as HTMLDivElement | null;
const leftControls = document.getElementById("row-controls-left") as HTMLDivElement | null;
const rightControls = document.getElementById("row-controls-right") as HTMLDivElement | null;
const playerUpBtn = document.getElementById("player-up") as HTMLButtonElement | null;
const playerDownBtn = document.getElementById("player-down") as HTMLButtonElement | null;
const statusEl = document.getElementById("status") as HTMLParagraphElement | null;

if (!gridEl || !exitEl || !leftControls || !rightControls || !playerUpBtn || !playerDownBtn || !statusEl) {
	throw new Error("Missing required DOM elements.");
}

const SHEET_COLS = 7;

const isEmpty = (spriteId: number) => spriteId === -1 || spriteId === SPRITE_BG;

const makeSpriteCell = (spriteId: number) => {
	const cell = document.createElement("div");
	cell.className = "sprite-cell";
	if (spriteId < 0 || spriteId === SPRITE_BG) {
		cell.classList.add("sprite-empty");
		return cell;
	}
	const x = spriteId % SHEET_COLS;
	const y = Math.floor(spriteId / SHEET_COLS);
	cell.style.setProperty("--sprite-x", String(x));
	cell.style.setProperty("--sprite-y", String(y));
	return cell;
};

const findPlayerTop = () => {
	for (let row = 0; row < gridState.length; row += 1) {
		for (let col = 0; col < gridState[row].length; col += 1) {
			const sprite = gridState[row][col];
			if (sprite === SPRITE_PLAYER_UP[0] || sprite === SPRITE_PLAYER_DOWN[0]) {
				const expected =
					sprite === SPRITE_PLAYER_UP[0] ? SPRITE_PLAYER_UP[1] : SPRITE_PLAYER_DOWN[1];
				if (row + 1 < gridState.length && gridState[row + 1][col] === expected) {
					return { row, col, dir: sprite === SPRITE_PLAYER_UP[0] ? "up" : "down" } as const;
				}
			}
		}
	}
	return null;
};

const renderGrid = () => {
	gridEl.classList.add("sprite-grid");
	gridEl.style.gridTemplateColumns = `repeat(${rawLevel.width}, var(--tile-size))`;
	gridEl.innerHTML = "";
	gridState.forEach((row) => {
		row.forEach((spriteId) => {
			const cell = makeSpriteCell(spriteId);
			gridEl.appendChild(cell);
		});
	});
};

const renderExit = () => {
	exitEl.innerHTML = "";
	exitEl.classList.add("exit-sprites");
	exitSprites.forEach((spriteId) => {
		const cell = makeSpriteCell(spriteId);
		exitEl.appendChild(cell);
	});
};

const positionExit = () => {
	const rootStyle = getComputedStyle(document.documentElement);
	const tileSize = parseFloat(rootStyle.getPropertyValue("--tile-size"));
	const exitOffset = parseFloat(rootStyle.getPropertyValue("--exit-offset-x")) || 0;
	const gap = parseFloat(getComputedStyle(gridEl).gap) || 0;
	const left = gridEl.offsetLeft + rawLevel.exit.col * (tileSize + gap) + exitOffset;
	exitEl.style.left = `${left}px`;
	exitEl.style.top = `${gridEl.offsetTop + gridEl.offsetHeight + 8}px`;
};

const getLinkedRows = (rowIndex: number) => {
	const linked = new Set<number>([rowIndex]);
	for (let col = 0; col < rawLevel.width; col += 1) {
		const sprite = gridState[rowIndex][col];
		if (sprite === SPRITE_PLAYER_UP[0] || sprite === SPRITE_PLAYER_DOWN[0]) {
			if (rowIndex + 1 < rawLevel.height) {
				linked.add(rowIndex + 1);
			}
		}
		if (sprite === SPRITE_PLAYER_UP[1] || sprite === SPRITE_PLAYER_DOWN[1]) {
			if (rowIndex - 1 >= 0) {
				linked.add(rowIndex - 1);
			}
		}
		if (sprite === SPRITE_BLOCK_2_UP[0] || sprite === SPRITE_BLOCK_2_DOWN[0]) {
			if (rowIndex + 1 < rawLevel.height) {
				linked.add(rowIndex + 1);
			}
		}
		if (sprite === SPRITE_BLOCK_2_UP[1] || sprite === SPRITE_BLOCK_2_DOWN[1]) {
			if (rowIndex - 1 >= 0) {
				linked.add(rowIndex - 1);
			}
		}
	}
	return Array.from(linked).sort((a, b) => a - b);
};

const canShiftRows = (rowsToShift: number[], dir: "left" | "right") => {
	return rowsToShift.every((row) => {
		if (dir === "left") {
			return isEmpty(gridState[row][0]);
		}
		return isEmpty(gridState[row][gridState[row].length - 1]);
	});
};

const canShiftRow = (rowIndex: number, dir: "left" | "right") => {
	const rowsToShift = getLinkedRows(rowIndex);
	return canShiftRows(rowsToShift, dir);
};

const shiftRow = (rowIndex: number, dir: "left" | "right") => {
	const rowsToShift = getLinkedRows(rowIndex);
	if (!canShiftRows(rowsToShift, dir)) {
		return false;
	}
	rowsToShift.forEach((rowIndexToShift) => {
		const row = gridState[rowIndexToShift];
		if (dir === "left") {
			row.shift();
			row.push(-1);
		} else {
			row.pop();
			row.unshift(-1);
		}
	});
	return true;
};

const movePlayer = (dir: "up" | "down") => {
	const player = findPlayerTop();
	if (!player) {
		return false;
	}
	const { row, col } = player;
	const topSprite = gridState[row][col];
	const bottomSprite = gridState[row + 1][col];
	if (dir === "up") {
		if (row - 1 < 0 || !isEmpty(gridState[row - 1][col])) {
			return false;
		}
		gridState[row - 1][col] = topSprite;
		gridState[row][col] = bottomSprite;
		gridState[row + 1][col] = -1;
		return true;
	}
	const nextRow = row + 2;
	if (nextRow >= gridState.length || !isEmpty(gridState[nextRow][col])) {
		return false;
	}
	gridState[row][col] = -1;
	gridState[row + 1][col] = topSprite;
	gridState[nextRow][col] = bottomSprite;
	return true;
};

const renderRowControls = () => {
	leftControls.innerHTML = "";
	rightControls.innerHTML = "";
	for (let row = 0; row < rawLevel.height; row += 1) {
		const leftBtn = document.createElement("button");
		leftBtn.textContent = "◀";
		leftBtn.disabled = !canShiftRow(row, "left");
		leftBtn.addEventListener("click", () => {
			if (shiftRow(row, "left")) {
				statusEl.textContent = `Row ${row + 1} shifted left.`;
				render();
			}
		});

		const rightBtn = document.createElement("button");
		rightBtn.textContent = "▶";
		rightBtn.disabled = !canShiftRow(row, "right");
		rightBtn.addEventListener("click", () => {
			if (shiftRow(row, "right")) {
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
	playerUpBtn.disabled =
		player.row - 1 < 0 || !isEmpty(gridState[player.row - 1][player.col]);
	playerDownBtn.disabled =
		player.row + 2 >= gridState.length ||
		!isEmpty(gridState[player.row + 2][player.col]);
};

const render = () => {
	renderGrid();
	renderExit();
	renderRowControls();
	updatePlayerButtons();
	positionExit();
};

playerUpBtn.addEventListener("click", () => {
	if (movePlayer("up")) {
		statusEl.textContent = "Player moved up.";
		render();
	}
});

playerDownBtn.addEventListener("click", () => {
	if (movePlayer("down")) {
		statusEl.textContent = "Player moved down.";
		render();
	}
});

render();
window.addEventListener("resize", positionExit);
