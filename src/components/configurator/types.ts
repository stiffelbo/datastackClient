export type Id = string | number;
export type Layout = 'rows' | 'columns' | 'wrap';
export type Level = 'group' | 'subgroup' | 'metaGroup';
export interface Item {
    id: Id;
    code: string;
    label: string;
    group?: string;
    subgroup?: string;
    metaGroup?: string;
    exclusiveGroup?: string | null;
    color?: string | null;
    description?: string;
    renderer?: string;
    disabled?: boolean;
    data?: Record<string, unknown>;
}
export interface GroupConfig {
    layout?: Layout;
    order?: string[];
    labels?: Record<string, string>;
    showLabel?: boolean;
    selectionMode?: SelectionMode;
    selectionModes?: Record<string, SelectionMode>;
    padding?: number;
    headerPadding?: number;
    fontSize?: number;
    gap?: number;
}

export interface ItemConfig {
    layout?: Layout;
    renderer?: string;
    width?: string | number;
    height?: number;
    minWidth?: number;
    padding?: number;
    fontSize?: number;
    secondaryFontSize?: number;
    gap?: number;
    order?: string[];
}

export interface Config {
    group?: GroupConfig;
    subgroup?: GroupConfig;
    metaGroup?: GroupConfig;
    filters?: boolean;
    item?: ItemConfig;
}
export type Node = { type: 'item'; key: string; item: Item; renderer: string } | { type: Level; key: string; label: string; layout: Layout; children: Node[] };
export interface Content { code: string; codes: string[]; ids: Id[]; items: Item[]; unresolved: string[] }
export interface Codec { encode: (codes: string[]) => string; decode: (code: string) => string[] }
export type Blocking = (context: { item: Item; selectedIds: Id[]; selectedItems: Item[]; items: Item[] }) => Id[];
export interface Options {
    items: Item[];
    config?: Config;
    initialContent?: string | string[] | Content;
    codec?: Codec;
    blocking?: Blocking;
    sortSelection?: (items: Item[]) => Item[];
}

export type SelectionMode = 'toggle' | 'multiple';

export interface Filters { search: string; group: string | null; subgroup: string | null; metaGroup: string | null; selectedOnly: boolean }
