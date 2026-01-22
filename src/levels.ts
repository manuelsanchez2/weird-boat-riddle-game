import type { RawLevel } from './sprite-map';

type RawModule = { default: RawLevel };

const modules = import.meta.glob<RawModule>('./data/levels/*.json', { eager: true });

const parseLevelId = (path: string) => {
	const match = path.match(/(\d+)\.json$/);
	return match ? Number(match[1]) : Number.NaN;
};

const entries = Object.entries(modules)
	.map(([path, mod]) => {
		const id = parseLevelId(path);
		return [id, mod.default] as const;
	})
	.filter(([id]) => Number.isFinite(id))
	.sort((a, b) => a[0] - b[0]);

export const RAW_LEVEL_LIST = entries.map(([id, level]) => ({ id, level }));

export const RAW_LEVELS: Record<number, RawLevel> = Object.fromEntries(entries);
