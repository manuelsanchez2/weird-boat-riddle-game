export type SpriteId = number;
export type Axis = "h" | "v";
export type Direction = "up" | "down" | "left" | "right";

export type Piece =
	| {
			kind: "player";
			id: "player";
			row: number;
			col: number;
			dir: Direction;
			axis: Axis;
			length: 2;
	  }
	| {
			kind: "block";
			id: string;
			row: number;
			col: number;
			axis: Axis;
			length: 2;
	  }
	| {
			kind: "tile";
			id: "full1" | "full2" | "full3";
			row: number;
			col: number;
			axis: Axis;
			length: 1 | 2 | 3;
	  }
	| {
			kind: "marker";
			id: "triangle" | "circle";
			row: number;
			col: number;
			variant: 0 | 1 | 2 | 3;
	  };

export type Level = {
	width: number;
	height: number;
	exit: { col: number; dir: "up" | "down" };
	pieces: Piece[];
};

export type RawLevel = {
	width: number;
	height: number;
	exit: { col: number; dir: "up" | "down" };
	grid: SpriteId[][];
};

type SpriteMap = {
	tiles: {
		full1: SpriteId[];
		full2: SpriteId[];
		full3: SpriteId[];
	};
	exit: {
		up: SpriteId[];
		down: SpriteId[];
	};
	triangle: SpriteId[];
	circle: SpriteId[];
	player: Record<Direction, SpriteId[]>;
	block2: { h: SpriteId[]; v: SpriteId[] };
};

export const SPRITE_VOID = -2;
export const SPRITE_BG = 0;
export const SPRITE_FULL_1 = 1;
export const SPRITE_FULL_2 = [2, 3] as const;
export const SPRITE_FULL_3 = [4, 5, 6] as const;

export const SPRITE_EXIT_DOWN = [7, 14] as const;
export const SPRITE_EXIT_UP = [8, 15] as const;

export const SPRITE_TRIANGLE = [9, 10, 11, 12] as const;
export const SPRITE_CIRCLE = [16, 17, 18, 19] as const;

export const SPRITE_PLAYER_UP = [21, 28] as const;
export const SPRITE_PLAYER_DOWN = [22, 29] as const;

export const SPRITE_BLOCK_2_UP = [23, 30] as const;
export const SPRITE_BLOCK_2_DOWN = [24, 31] as const;

export const SPRITES: SpriteMap = {
	tiles: {
		full1: [SPRITE_FULL_1],
		full2: [...SPRITE_FULL_2],
		full3: [...SPRITE_FULL_3],
	},
	exit: {
		up: [...SPRITE_EXIT_UP],
		down: [...SPRITE_EXIT_DOWN],
	},
	triangle: [...SPRITE_TRIANGLE],
	circle: [...SPRITE_CIRCLE],
	player: {
		up: [...SPRITE_PLAYER_UP],
		down: [...SPRITE_PLAYER_DOWN],
		left: [...SPRITE_PLAYER_UP],
		right: [...SPRITE_PLAYER_DOWN],
	},
	block2: {
		h: [...SPRITE_BLOCK_2_UP],
		v: [...SPRITE_BLOCK_2_DOWN],
	},
};

export const RAW_LEVELS: Record<number, RawLevel> = {
	1: {
		width: 9,
		height: 10,
		exit: { col: 4, dir: "down" },
		grid: [
			[
				-1,
				SPRITE_TRIANGLE[0],
				SPRITE_PLAYER_DOWN[0],
				SPRITE_FULL_1,
				-1,
				SPRITE_FULL_3[0],
				SPRITE_FULL_3[1],
				SPRITE_FULL_3[2],
				-1,
			],
			[
				-1,
				-1,
				SPRITE_PLAYER_DOWN[1],
				SPRITE_FULL_3[0],
				SPRITE_FULL_3[1],
				SPRITE_FULL_3[2],
				-1,
				SPRITE_CIRCLE[0],
				-1,
			],
			[
				SPRITE_TRIANGLE[1],
				-1,
				SPRITE_FULL_2[0],
				SPRITE_FULL_2[1],
				-1,
				SPRITE_FULL_2[0],
				SPRITE_FULL_2[1],
				-1,
				-1,
			],
			[
				SPRITE_TRIANGLE[2],
				-1,
				SPRITE_FULL_1,
				-1,
				SPRITE_FULL_3[0],
				SPRITE_FULL_3[1],
				SPRITE_FULL_3[2],
				-1,
				-1,
			],
			[
				SPRITE_TRIANGLE[3],
				-1,
				SPRITE_FULL_1,
				-1,
				SPRITE_FULL_3[0],
				SPRITE_FULL_3[1],
				SPRITE_FULL_3[2],
				-1,
				-1,
			],
			[
				SPRITE_FULL_1,
				-1,
				SPRITE_FULL_3[0],
				SPRITE_FULL_3[1],
				SPRITE_FULL_3[2],
				-1,
				SPRITE_CIRCLE[2],
				-1,
				-1,
			],
			[
				SPRITE_FULL_2[0],
				SPRITE_FULL_2[1],
				-1,
				SPRITE_FULL_2[0],
				SPRITE_FULL_2[1],
				-1,
				SPRITE_TRIANGLE[2],
				-1,
				-1,
			],
			[
				-1,
				-1,
				SPRITE_FULL_3[0],
				SPRITE_FULL_3[1],
				SPRITE_FULL_3[2],
				-1,
				SPRITE_FULL_3[0],
				SPRITE_FULL_3[1],
				SPRITE_FULL_3[2],
			],
			[
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_EXIT_DOWN[0],
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
			],
			[
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_EXIT_DOWN[1],
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
				SPRITE_VOID,
			],
		],
	},
};

export const buildSpriteGrid = (level: Level): SpriteId[][] => {
	const grid: SpriteId[][] = Array.from({ length: level.height }, () =>
		Array.from({ length: level.width }, () => -1),
	);

	const placeFrames = (
		row: number,
		col: number,
		axis: Axis,
		frames: SpriteId[],
	) => {
		frames.forEach((frame, index) => {
			const r = axis === "v" ? row + index : row;
			const c = axis === "h" ? col + index : col;
			if (r < 0 || r >= level.height || c < 0 || c >= level.width) {
				return;
			}
			grid[r][c] = frame;
		});
	};

	level.pieces.forEach((piece) => {
		if (piece.kind === "marker") {
			const frame =
				piece.id === "triangle"
					? SPRITES.triangle[piece.variant]
					: SPRITES.circle[piece.variant];
			grid[piece.row][piece.col] = frame;
			return;
		}
		if (piece.kind === "tile") {
			const frames = SPRITES.tiles[piece.id];
			placeFrames(piece.row, piece.col, piece.axis, frames);
			return;
		}
		if (piece.kind === "player") {
			const frames = SPRITES.player[piece.dir];
			placeFrames(piece.row, piece.col, piece.axis, frames);
			return;
		}
		if (piece.kind === "block") {
			const frames = SPRITES.block2[piece.axis];
			placeFrames(piece.row, piece.col, piece.axis, frames);
		}
	});

	return grid;
};

export const getExitSprites = (level: Level): SpriteId[] => {
	return level.exit.dir === "down" ? SPRITES.exit.down : SPRITES.exit.up;
};

const triangleVariantBySprite = new Map<SpriteId, number>(
	SPRITES.triangle.map((sprite, index) => [sprite, index]),
);
const circleVariantBySprite = new Map<SpriteId, number>(
	SPRITES.circle.map((sprite, index) => [sprite, index]),
);

export const convertSpriteGridToLevel = (raw: RawLevel): Level => {
	if (raw.grid.length !== raw.height) {
		throw new Error(
			`Raw level height mismatch: expected ${raw.height}, got ${raw.grid.length}`,
		);
	}
	raw.grid.forEach((row, index) => {
		if (row.length !== raw.width) {
			throw new Error(
				`Raw level width mismatch on row ${index}: expected ${raw.width}, got ${row.length}`,
			);
		}
	});

	const visited = Array.from({ length: raw.height }, () =>
		Array.from({ length: raw.width }, () => false),
	);
	const pieces: Piece[] = [];

	const inBounds = (row: number, col: number) =>
		row >= 0 && row < raw.height && col >= 0 && col < raw.width;

	const markVisited = (row: number, col: number) => {
		visited[row][col] = true;
	};

	for (let row = 0; row < raw.height; row += 1) {
		for (let col = 0; col < raw.width; col += 1) {
			if (visited[row][col]) {
				continue;
			}
			const sprite = raw.grid[row][col];
			if (sprite === -1 || sprite === SPRITE_BG || sprite === SPRITE_VOID) {
				continue;
			}
			if (
				sprite === SPRITE_EXIT_UP[0] ||
				sprite === SPRITE_EXIT_UP[1] ||
				sprite === SPRITE_EXIT_DOWN[0] ||
				sprite === SPRITE_EXIT_DOWN[1]
			) {
				markVisited(row, col);
				continue;
			}

			if (sprite === SPRITE_PLAYER_UP[0] || sprite === SPRITE_PLAYER_DOWN[0]) {
				const dir: Direction = sprite === SPRITE_PLAYER_UP[0] ? "up" : "down";
				const nextRow = row + 1;
				const expected =
					dir === "up" ? SPRITE_PLAYER_UP[1] : SPRITE_PLAYER_DOWN[1];
				if (inBounds(nextRow, col) && raw.grid[nextRow][col] === expected) {
					pieces.push({
						kind: "player",
						id: "player",
						row,
						col,
						dir,
						axis: "v",
						length: 2,
					});
					markVisited(row, col);
					markVisited(nextRow, col);
					continue;
				}
			}

			if (
				sprite === SPRITE_BLOCK_2_UP[0] ||
				sprite === SPRITE_BLOCK_2_DOWN[0]
			) {
				const nextRow = row + 1;
				const expected =
					sprite === SPRITE_BLOCK_2_UP[0]
						? SPRITE_BLOCK_2_UP[1]
						: SPRITE_BLOCK_2_DOWN[1];
				if (inBounds(nextRow, col) && raw.grid[nextRow][col] === expected) {
					pieces.push({
						kind: "block",
						id: "block2",
						row,
						col,
						axis: "v",
						length: 2,
					});
					markVisited(row, col);
					markVisited(nextRow, col);
					continue;
				}
			}

			const triangleVariant = triangleVariantBySprite.get(sprite);
			if (triangleVariant !== undefined) {
				pieces.push({
					kind: "marker",
					id: "triangle",
					row,
					col,
					variant: triangleVariant as 0 | 1 | 2 | 3,
				});
				markVisited(row, col);
				continue;
			}
			const circleVariant = circleVariantBySprite.get(sprite);
			if (circleVariant !== undefined) {
				pieces.push({
					kind: "marker",
					id: "circle",
					row,
					col,
					variant: circleVariant as 0 | 1 | 2 | 3,
				});
				markVisited(row, col);
				continue;
			}

			if (sprite === SPRITE_FULL_3[0]) {
				const nextCol = col + 1;
				const nextCol2 = col + 2;
				if (
					inBounds(row, nextCol) &&
					inBounds(row, nextCol2) &&
					raw.grid[row][nextCol] === SPRITE_FULL_3[1] &&
					raw.grid[row][nextCol2] === SPRITE_FULL_3[2]
				) {
					pieces.push({
						kind: "tile",
						id: "full3",
						row,
						col,
						axis: "h",
						length: 3,
					});
					markVisited(row, col);
					markVisited(row, nextCol);
					markVisited(row, nextCol2);
					continue;
				}
				const nextRow = row + 1;
				const nextRow2 = row + 2;
				if (
					inBounds(nextRow, col) &&
					inBounds(nextRow2, col) &&
					raw.grid[nextRow][col] === SPRITE_FULL_3[1] &&
					raw.grid[nextRow2][col] === SPRITE_FULL_3[2]
				) {
					pieces.push({
						kind: "tile",
						id: "full3",
						row,
						col,
						axis: "v",
						length: 3,
					});
					markVisited(row, col);
					markVisited(nextRow, col);
					markVisited(nextRow2, col);
					continue;
				}
			}

			if (sprite === SPRITE_FULL_2[0]) {
				const nextCol = col + 1;
				if (
					inBounds(row, nextCol) &&
					raw.grid[row][nextCol] === SPRITE_FULL_2[1]
				) {
					pieces.push({
						kind: "tile",
						id: "full2",
						row,
						col,
						axis: "h",
						length: 2,
					});
					markVisited(row, col);
					markVisited(row, nextCol);
					continue;
				}
				const nextRow = row + 1;
				if (
					inBounds(nextRow, col) &&
					raw.grid[nextRow][col] === SPRITE_FULL_2[1]
				) {
					pieces.push({
						kind: "tile",
						id: "full2",
						row,
						col,
						axis: "v",
						length: 2,
					});
					markVisited(row, col);
					markVisited(nextRow, col);
					continue;
				}
			}

			if (sprite === SPRITE_FULL_1) {
				pieces.push({
					kind: "tile",
					id: "full1",
					row,
					col,
					axis: "h",
					length: 1,
				});
				markVisited(row, col);
				continue;
			}

			console.warn(`Unmapped sprite at ${row},${col}:`, sprite);
			markVisited(row, col);
		}
	}

	return {
		width: raw.width,
		height: raw.height,
		exit: raw.exit,
		pieces,
	};
};

export const LEVELS: Record<number, Level> = Object.fromEntries(
	Object.entries(RAW_LEVELS).map(([key, raw]) => [
		Number(key),
		convertSpriteGridToLevel(raw),
	]),
);
