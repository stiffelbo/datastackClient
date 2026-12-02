import { useState } from 'react';
import type { Content, Id, Options, Filters, Level } from './types';
import { buildContent, decodeContent, defaultCodec } from './configuratorCodec';
import { buildTemplate, sortItems, validateItems, defaultFilters, filterItems, getFilterOptions, resolveSelectionBlocking, resolveExclusiveBlocking, validateExclusiveContent, levels } from './configuratorUtils.ts';
const useConfigurator = ({ items, config = {}, initialContent = [], codec = defaultCodec, blocking, sortSelection }: Options) => {
    validateItems(items);
    const [codes, setCodes] = useState<string[]>(() => decodeContent(initialContent, codec));
    const content = buildContent(
        codes,
        items,
        codec,
        sortSelection ?? (selected => sortItems(selected, config))
    );
    const [filters, setFilters] = useState<Filters>({ ...defaultFilters });
    const visibleItems = filterItems(items, filters, codes, config);
    const template = buildTemplate(visibleItems, config);
    const filterOptions = getFilterOptions(items, filters, config);
    const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
        setFilters(previous => {
            const next = { ...previous, [key]: value };
            const depth = levels.indexOf(key as Level);
            if (depth >= 0) for (const level of levels.slice(depth + 1)) next[level] = null;
            return next;
        });
    };
    const change = (id: Id, mode: 'toggle' | 'select' | 'deselect') => {
        const item = items.find(row => row.id === id);
        if (!item || item.disabled) return;
        setCodes(previous => {
            const selected = previous.includes(item.code);
            if (mode === 'deselect' || (mode === 'toggle' && selected)) return previous.filter(code => code !== item.code);
            if (selected) return previous;
            const selectedItems = items.filter(row => previous.includes(row.code));
            const customBlocked = blocking?.({ item, selectedIds: selectedItems.map(row => row.id), selectedItems, items }) ?? [];
            const blocked = new Set([...resolveExclusiveBlocking(item, selectedItems), ...resolveSelectionBlocking(item, selectedItems, config), ...customBlocked]);
            const blockedCodes = new Set(items.filter(row => blocked.has(row.id)).map(row => row.code));
            return [...previous.filter(code => !blockedCodes.has(code)), item.code];
        });
    };
    const load = (value: string | string[] | Content) => setCodes(decodeContent(value, codec));
    return {
        items, config, template, content, visibleItems, filters, filterOptions,
        conflicts: validateExclusiveContent(content.items),
        filterActions: { setFilter, reset: () => setFilters({ ...defaultFilters }) },
        selectedIds: content.ids, selectedItems: content.items, unresolved: content.unresolved,
        actions: {
            toggle: (id: Id) => change(id, 'toggle'),
            select: (id: Id) => change(id, 'select'),
            deselect: (id: Id) => change(id, 'deselect'),
            isSelected: (id: Id) => content.ids.includes(id),
            clear: () => setCodes([]),
            reset: () => load(initialContent),
            loadString: (value: string) => load(value),
            loadArray: (value: string[]) => load(value),
            loadIds: (ids: Id[]) => {
                const missing = ids.filter(id => !items.some(item => item.id === id));
                if (missing.length) throw new Error(`Unknown IDs: ${missing.join(', ')}`);
                load(items.filter(item => ids.includes(item.id)).map(item => item.code));
            },
            loadJson: (value: string | Content) => load(typeof value === 'string' ? JSON.parse(value) as Content : value),
            exportJson: () => JSON.stringify(content),
        },
    };
};
export default useConfigurator;
