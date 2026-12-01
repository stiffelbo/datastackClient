import type { PricingContext, PricingItem } from './pricingTypes.ts';

// =========================================================
// CONTEXT INPUT
// =========================================================

export interface PricingContextInput {
    priceListId?: number | string | null;
    currency?: string | null;

    quantity?: number | string | null;
    diameter?: number | string | null;
    stamp?: string | null;

    highRelief?: boolean | number | string | null;
    elaborated?: boolean | number | string | null;
    realizationNo?: number | string | null;

    designPrice?: number | string | null;
    manualDiscount?: number | string | null;
    conversionRate?: number | string | null;
    gmi?: boolean | number | string | null;
}


// =========================================================
// NORMALIZATION
// =========================================================

const toNumber = (value: unknown, fallback = 0): number => {
    if (value == null || value === '') return fallback;

    const number = Number(value);

    return Number.isFinite(number) ? number : fallback;
};

const toBoolean = (value: unknown): boolean => {
    return value === true || value === 1 || value === '1' || value === 'true';
};

const toString = (value: unknown, fallback = ''): string => {
    if (value == null) return fallback;

    return String(value).trim() || fallback;
};


// =========================================================
// PRICING CONTEXT DTO
// =========================================================

export const toPricingContext = (data: PricingContextInput): PricingContext => {
    return {
        priceListId: toNumber(data.priceListId),
        currency: toString(data.currency),

        quantity: toNumber(data.quantity),
        diameter: toNumber(data.diameter),
        stamp: toString(data.stamp),

        highRelief: toBoolean(data.highRelief),
        elaborated: toBoolean(data.elaborated),
        realizationNo: toNumber(data.realizationNo, 1),

        designPrice: toNumber(data.designPrice),
        manualDiscount: toNumber(data.manualDiscount),
        conversionRate: toNumber(data.conversionRate, 1),
        gmi: toBoolean(data.gmi),
    };
};

// =========================================================
// PRICING ITEM INPUT
// =========================================================

export interface PricingItemInput {
    id: number | string;
    code: string;
    label: string;
    data?: Record<string, unknown>;
}


// =========================================================
// PRICING ITEM DTO
// =========================================================

export const toPricingItem = (item: PricingItemInput): PricingItem => {
    const data = item.data ?? {};

    return {
        id: toNumber(item.id),
        ennoblingId: toNumber(data.ennobling_id),
        code: toString(item.code),
        name: toString(data.name ?? item.label),

        category: toString(data.category ?? data.side) || null,
        group: toString(data.group_name ?? data.type) || null,
        subgroup: toString(data.subgroup) || null,
        discountGroup: toString(data.discount_group) || null,

        setupPrice: toNumber(data.setup_price, NaN),
        reorderPrice: toNumber(data.reorder_price, NaN),

        unitPriceS: toNumber(data.unit_price_s, NaN),
        unitPriceM: toNumber(data.unit_price_m, NaN),
        unitPriceL: toNumber(data.unit_price_l, NaN),
        unitPriceXL: toNumber(data.unit_price_xl, NaN),

        qtyDiscount: toBoolean(data.qty_discount),
    };
};


// =========================================================
// PRICING ITEMS DTO
// =========================================================

export const toPricingItems = (items: PricingItemInput[]): PricingItem[] => {
    return items.map(toPricingItem);
};