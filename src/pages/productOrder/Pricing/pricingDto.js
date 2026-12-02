// =========================================================
// NORMALIZATION
// =========================================================

const toNumber = (value, fallback = 0) => {
    if (value == null || value === '') return fallback;

    const number = Number(value);

    return Number.isFinite(number) ? number : fallback;
};

const toBoolean = value => {
    return value === true || value === 1 || value === '1' || value === 'true';
};

const toString = (value, fallback = '') => {
    if (value == null) return fallback;

    return String(value).trim() || fallback;
};


// =========================================================
// CONTEXT
// =========================================================

export const toPricingContext = data => {
    return {
        priceListId: toNumber(data.priceListId),
        currency: toString(data.currency),

        quantity: toNumber(data.quantity),
        quantityInvoiced: toNumber(data.quantityInvoiced),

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
// ITEM
// =========================================================

export const toPricingItem = item => {
    const data = item.data ?? {};

    return {
        id: toNumber(item.id),
        ennoblingId: toNumber(data.ennobling_id),
        code: toString(item.code),
        name: toString(data.name ?? item.label),

        category: toString(data.category ?? data.side) || null,
        group: toString(data.group_name ?? data.type) || null,
        subgroup: toString(data.subgroup) || null,

        setupPrice: toNumber(data.setup_price, NaN),
        reorderPrice: toNumber(data.reorder_price, NaN),

        unitPriceS: toNumber(data.unit_price_s, NaN),
        unitPriceM: toNumber(data.unit_price_m, NaN),
        unitPriceL: toNumber(data.unit_price_l, NaN),
        unitPriceXL: toNumber(data.unit_price_xl, NaN),

        qtyDiscount: toBoolean(data.qty_discount),
    };
};

export const toPricingItems = items => {
    return items.map(toPricingItem);
};