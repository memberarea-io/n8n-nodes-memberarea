import { IDataObject } from 'n8n-workflow';

export const MAX_FILTER_PATHS = 5;

export const APP_STEP_EVENT = 'automation.app_step';

export const APP_STEP_APP = 'n8n';

export const FILTER_PATH_PATTERN = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+){0,4}$/;

type FilterScalar = string | number | boolean;
export type HookFilters = { [path: string]: FilterScalar | FilterScalar[] };

function coerce(value: string): FilterScalar {
	const trimmed = value.trim();
	if (trimmed === 'true') return true;
	if (trimmed === 'false') return false;
	return trimmed;
}

export function buildHookFilters(collection: IDataObject | undefined): HookFilters {
	const rows = ((collection?.filter as IDataObject[] | undefined) ?? []).filter(
		(row) => String(row.path ?? '').trim() !== '',
	);
	const filters: HookFilters = {};

	for (const row of rows) {
		const path = String(row.path).trim();
		if (!FILTER_PATH_PATTERN.test(path)) {
			throw new Error(
				`Filter path "${path}" is not a dot path into the event payload, for example course.id`,
			);
		}
		const value = coerce(String(row.value ?? ''));
		const existing = filters[path];
		if (existing === undefined) {
			filters[path] = value;
		} else if (Array.isArray(existing)) {
			existing.push(value);
		} else {
			filters[path] = [existing, value];
		}
	}

	if (Object.keys(filters).length > MAX_FILTER_PATHS) {
		throw new Error(`A trigger accepts at most ${MAX_FILTER_PATHS} different filter paths`);
	}

	return filters;
}

export function withAppStep(filters: HookFilters, stepName: string): HookFilters {
	const scoped: HookFilters = { ...filters, 'step.app': APP_STEP_APP };
	const name = stepName.trim();
	if (name !== '') {
		scoped['step.name'] = name;
	}
	if (Object.keys(scoped).length > MAX_FILTER_PATHS) {
		throw new Error(
			`A trigger accepts at most ${MAX_FILTER_PATHS} different filter paths, including the step app and the step name`,
		);
	}
	return scoped;
}

function canonical(filters: unknown): string {
	const source =
		filters && typeof filters === 'object' && !Array.isArray(filters) ? (filters as IDataObject) : {};
	const entries = Object.entries(source)
		.map(([path, value]): [string, string[]] => [
			path,
			(Array.isArray(value) ? value : [value]).map((single) => String(single)).sort(),
		])
		.sort(([a], [b]) => a.localeCompare(b));
	return JSON.stringify(entries);
}

export function sameFilters(stored: unknown, wanted: HookFilters): boolean {
	return canonical(stored) === canonical(wanted);
}
