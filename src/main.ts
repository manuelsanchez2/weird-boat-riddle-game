import "./style.css";
import { LEVELS, buildSpriteGrid, getExitSprites } from "./sprite-map";

const level = LEVELS[1];
const spriteGrid = buildSpriteGrid(level);
const exitSprites = getExitSprites(level);

const gridEl = document.getElementById("grid") as HTMLDivElement | null;
const exitEl = document.getElementById("exit") as HTMLDivElement | null;

if (!gridEl || !exitEl) {
	throw new Error("Missing grid or exit element.");
}

const SHEET_COLS = 7;

const DEBUG_IDS = true;

const makeSpriteCell = (spriteId: number) => {
	const cell = document.createElement("div");
	cell.className = "sprite-cell";
	if (spriteId < 0) {
		cell.classList.add("sprite-empty");
		return cell;
	}
	const x = spriteId % SHEET_COLS;
	const y = Math.floor(spriteId / SHEET_COLS);
	cell.style.setProperty("--sprite-x", String(x));
	cell.style.setProperty("--sprite-y", String(y));
	if (DEBUG_IDS) {
		cell.dataset.id = String(spriteId);
	}
	return cell;
};

const renderGrid = () => {
	gridEl.classList.add("sprite-grid");
	if (DEBUG_IDS) {
		gridEl.classList.add("sprite-debug");
	}
	gridEl.style.gridTemplateColumns = `repeat(${level.width}, var(--tile-size))`;
	gridEl.innerHTML = "";
	spriteGrid.forEach((row) => {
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
	const tileSize = parseFloat(
		getComputedStyle(document.documentElement).getPropertyValue("--tile-size"),
	);
	const gap = parseFloat(getComputedStyle(gridEl).gap) || 0;
	const left = gridEl.offsetLeft + level.exit.col * (tileSize + gap);
	exitEl.style.left = `${left}px`;
	exitEl.style.top = `${gridEl.offsetTop + gridEl.offsetHeight + 8}px`;
};

renderGrid();
renderExit();
positionExit();

window.addEventListener("resize", positionExit);
