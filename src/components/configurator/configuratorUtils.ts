import type { Config, Item, Level, Node, Id, Filters } from './types';
export const levels: Level[] = ['group', 'subgroup', 'metaGroup'];

export const compareOrdered = (a: string, b: string, order: string[] = []): number => {
    const indexA = order.indexOf(a);
    const indexB = order.indexOf(b);

    const rankA = indexA < 0 ? Number.MAX_SAFE_INTEGER : indexA;
    const rankB = indexB < 0 ? Number.MAX_SAFE_INTEGER : indexB;

    return rankA - rankB || a.localeCompare(b, 'en');
};

export const sortItems = (items: Item[], config: Config = {}): Item[] => {
    return [...items].sort((a, b) => {
        for (const level of levels) {
            const result = compareOrdered(a[level] ?? '', b[level] ?? '', config[level]?.order);

            if (result !== 0) return result;
        }

        return compareOrdered(a.code, b.code, config.item?.order);
    });
};

export const buildTemplate = (items: Item[], config: Config = {}): Node[] => {

    const visit = (rows: Item[], depth: number): Node[] => {

        if (depth === levels.length) {
            return rows.map(item => {
                return {
                    type: 'item',
                    key: `item:${typeof item.id}:${item.id}`,
                    item,
                    renderer: item.renderer ?? config.item?.renderer ?? 'default',
                };
            });
        }

        const level = levels[depth];
        const settings = config[level] ?? {};
        const buckets = new Map<string, Item[]>();

        for (const item of rows) {
            const value = item[level] ?? '';
            const bucket = buckets.get(value) ?? [];

            bucket.push(item);
            buckets.set(value, bucket);
        }

        return [...buckets.entries()].flatMap(([value, bucket]): Node[] => {

            const children = visit(bucket, depth + 1);

            if (!value) return children;

            return [{
                type: level,
                key: `${level}:${value}`,
                label: settings.showLabel === false ? '' : settings.labels?.[value] ?? value,
                layout: config[levels[depth + 1]]?.layout ?? config.item?.layout ?? 'wrap',
                children,
            }];
        });
    };

    return visit(sortItems(items, config), 0);
};
export const validateItems = (items: Item[]) => {
    const ids = new Set();
    const codes = new Set();

    for (const item of items) {
        if (!item.code) {
            throw new Error(`Missing configurator code for ID: ${item.id}`);
        }

        if (ids.has(item.id)) {
            throw new Error(`Duplicate configurator ID: ${item.id}`);
        }

        if (codes.has(item.code)) {
            throw new Error(`Duplicate configurator code: ${item.code}`);
        }

        ids.add(item.id);
        codes.add(item.code);
    }
};
export const defaultFilters: Filters = { search: '', group: null, subgroup: null, metaGroup: null, selectedOnly: false };

export const resolveSelectionBlocking = (item: Item, selectedItems: Item[], config: Config): Id[] => {
    const blocked = new Set<Id>();
    for (const [depth, level] of levels.entries()) {
        const value = item[level];
        if (!value) continue;
        const settings = config[level];
        const mode = settings?.selectionModes?.[value] ?? settings?.selectionMode ?? 'multiple';
        if (mode !== 'toggle') continue;
        const path = levels.slice(0, depth + 1);
        for (const selected of selectedItems) {
            if (selected.id !== item.id && path.every(key => (selected[key] ?? '') === (item[key] ?? ''))) blocked.add(selected.id);
        }
    }
    return [...blocked];
};

const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l');

export const filterItems = (items: Item[], filters: Filters, codes: string[], config: Config): Item[] => {
    const terms = normalize(filters.search).trim().split(/\s+/).filter(Boolean);
    const selected = new Set(codes);
    return items.filter(item => {
        if (filters.selectedOnly && !selected.has(item.code)) return false;
        if (levels.some(level => filters[level] !== null && filters[level] !== (item[level] ?? ''))) return false;
        const labels = levels.map(level => config[level]?.labels?.[item[level] ?? ''] ?? '');
        const text = normalize([item.code, item.label, item.description, item.group, item.subgroup, item.metaGroup, ...labels].join(' '));
        return terms.every(term => text.includes(term));
    });
};

export const getFilterOptions = (items: Item[], filters: Filters, config: Config) => {
    const options = {} as Record<Level, { value: string; label: string }[]>;
    for (const [depth, level] of levels.entries()) {
        const rows = items.filter(item => levels.slice(0, depth).every(parent => filters[parent] === null || filters[parent] === (item[parent] ?? '')));
        const values = [...new Set(rows.map(item => item[level] ?? ''))];
        const order = config[level]?.order ?? [];
        const rank = (value: string) => order.includes(value) ? order.indexOf(value) : Number.MAX_SAFE_INTEGER;
        options[level] = values.sort((a, b) => rank(a) - rank(b)).map(value => {
            return { value, label: config[level]?.labels?.[value] ?? (value || 'Bez grupy') };
        });
    }
    return options;
};

// Exclusive groups are independent of the presentation hierarchy.
export const resolveExclusiveBlocking = (item: Item, selectedItems: Item[]): Id[] => {
    if (!item.exclusiveGroup) return [];
    return selectedItems.filter(selected => selected.id !== item.id && selected.exclusiveGroup === item.exclusiveGroup).map(selected => selected.id);
};

export const validateExclusiveContent = (items: Item[]) => {
    const groups = new Map<string, Item[]>();
    for (const item of items) {
        if (!item.exclusiveGroup) continue;
        const group = groups.get(item.exclusiveGroup) ?? [];
        group.push(item);
        groups.set(item.exclusiveGroup, group);
    }
    return [...groups.entries()].filter(([, rows]) => rows.length > 1).map(([exclusiveGroup, rows]) => {
        return { exclusiveGroup, ids: rows.map(row => row.id), codes: rows.map(row => row.code) };
    });
};
