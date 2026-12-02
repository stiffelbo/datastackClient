// =========================================================
// NUMERIC UTILS
// =========================================================

const round = (value, precision = 2) => {
    const factor = 10 ** precision;
    return Math.round((value + Number.EPSILON) * factor) / factor;
};

const isNonNegative = value => {
    return Number.isFinite(value) && value >= 0;
};

const isPositive = value => {
    return Number.isFinite(value) && value > 0;
};

const isDiscount = value => {
    return Number.isFinite(value) && value >= 0 && value <= 100;
};

const clampDiscount = value => {
    return Math.min(100, Math.max(0, value));
};

const applyDiscount = (price, discount) => {
    return price * (1 - discount / 100);
};

const combineDiscounts = (discounts, config) => {
    if (config.discountMode === 'additive') {
        return clampDiscount(discounts.reduce((sum, discount) => sum + discount, 0));
    }

    const factor = discounts.reduce((result, discount) => result * (1 - discount / 100), 1);

    return clampDiscount((1 - factor) * 100);
};


// =========================================================
// VALIDATION
// =========================================================

const validateInput = ({ items, context, config }) => {
    const errors = [];

    // Context

    if (!Number.isInteger(context.priceListId) || context.priceListId <= 0) errors.push('Nie wybrano cennika.');
    if (!Number.isInteger(context.quantity) || context.quantity <= 0) errors.push('Nieprawidłowy nakład.');
    if (!Number.isInteger(context.quantityInvoiced) || context.quantityInvoiced < 0) errors.push('Nieprawidłowa ilość fakturowana.');
    if (!isPositive(context.diameter)) errors.push('Nieprawidłowa średnica.');
    if (!context.stamp?.trim()) errors.push('Nie określono rodzaju stempla.');
    if (!isNonNegative(context.designPrice)) errors.push('Nieprawidłowa cena projektu.');
    if (!isDiscount(context.manualDiscount)) errors.push('Nieprawidłowy rabat dodatkowy.');
    if (!isPositive(context.conversionRate)) errors.push('Nieprawidłowy kurs waluty.');

    // Items

    const ids = new Set();
    const codes = new Set();

    const priceFields = [
        'setupPrice',
        'reorderPrice',
        'unitPriceS',
        'unitPriceM',
        'unitPriceL',
        'unitPriceXL',
    ];

    for (const item of items) {
        const label = item.code || item.name || item.id;

        if (!Number.isInteger(item.id) || item.id <= 0) errors.push(`${label}: nieprawidłowe ID.`);
        if (!Number.isInteger(item.ennoblingId) || item.ennoblingId <= 0) errors.push(`${label}: nieprawidłowe ID uszlachetnienia.`);
        if (!item.code) errors.push(`${label}: brak kodu.`);
        if (ids.has(item.id)) errors.push(`${label}: powielone ID.`);
        if (codes.has(item.code)) errors.push(`${label}: powielony kod.`);

        ids.add(item.id);
        codes.add(item.code);

        for (const field of priceFields) {
            if (!isNonNegative(item[field])) errors.push(`${label}: nieprawidłowa stawka ${field}.`);
        }
    }

    // Configuration

    if (!config.sizeRanges?.length) errors.push('Brak konfiguracji rozmiarów.');
    if (!isDiscount(config.gmiDiscount)) errors.push('Nieprawidłowy rabat GMI.');

    for (const rule of config.quantityDiscounts ?? []) {
        if (!Number.isInteger(rule.minQuantity) || rule.minQuantity < 0) errors.push('Nieprawidłowy próg ilościowy.');
        if (!isDiscount(rule.discount)) errors.push(`Nieprawidłowy rabat dla progu ${rule.minQuantity}.`);
    }

    for (const rule of config.combinationRules ?? []) {
        if (!isDiscount(rule.discount)) errors.push(`Nieprawidłowy rabat kombinacyjny: ${rule.id}.`);
        if (!isDiscount(rule.setupDiscount ?? 0)) errors.push(`Nieprawidłowy rabat setup/reorder: ${rule.id}.`);
    }

    for (const rule of config.multipliers ?? []) {
        if (!isPositive(rule.multiplier)) errors.push(`Nieprawidłowy mnożnik: ${rule.id}.`);
    }

    return errors;
};


// =========================================================
// SIZE AND BASE PRICE
// =========================================================

const resolveSize = (diameter, config) => {
    if (!isPositive(diameter)) return null;

    for (const range of config.sizeRanges ?? []) {
        if (range.max === null) return range.size;

        const matches = range.inclusive ? diameter <= range.max : diameter < range.max;

        if (matches) return range.size;
    }

    return null;
};

const resolveUnitPrice = (item, size) => {
    return item[`unitPrice${size}`];
};


// =========================================================
// SELECTORS
// =========================================================

const matchesValue = (value, selector) => {
    if (selector === undefined) return true;
    if (Array.isArray(selector)) return selector.includes(value);

    return value === selector;
};

const matchesItem = (item, selector = {}) => {
    return Object.entries(selector).every(([field, value]) => matchesValue(item[field], value));
};

const matchesContext = (context, selector = {}) => {
    const {
        minQuantity,
        maxQuantity,
        minDiameter,
        maxDiameter,
        minRealizationNo,
        maxRealizationNo,
        ...fields
    } = selector;

    if (minQuantity !== undefined && context.quantity < minQuantity) return false;
    if (maxQuantity !== undefined && context.quantity > maxQuantity) return false;

    if (minDiameter !== undefined && context.diameter < minDiameter) return false;
    if (maxDiameter !== undefined && context.diameter > maxDiameter) return false;

    if (minRealizationNo !== undefined && context.realizationNo < minRealizationNo) return false;
    if (maxRealizationNo !== undefined && context.realizationNo > maxRealizationNo) return false;

    return Object.entries(fields).every(([field, value]) => matchesValue(context[field], value));
};


// =========================================================
// QUANTITY DISCOUNT
// =========================================================

const resolveQuantityDiscount = (context, config) => {
    const thresholds = (config.quantityDiscounts ?? [])
        .filter(rule => context.quantity >= rule.minQuantity)
        .sort((a, b) => b.minQuantity - a.minQuantity);

    return thresholds[0]?.discount ?? 0;
};


// =========================================================
// COMBINATION DISCOUNTS
// =========================================================

/**
 * Pierwsza dopasowana reguła według priority ma pierwszeństwo.
 * Rabaty kombinacyjne nie kumulują się na jednej pozycji.
 */
const resolveCombinationDiscounts = (items, size, config) => {
    const result = new Map();

    const rules = [...(config.combinationRules ?? [])].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

    for (const rule of rules) {

        if (rule.trigger && !items.some(item => matchesItem(item, rule.trigger))) continue;

        const targets = items.filter(item => matchesItem(item, rule.target));
        const minItems = rule.minItems ?? (rule.mode === 'all' ? 1 : 2);

        if (targets.length < minItems) continue;

        let discountedItems = [];

        switch (rule.mode) {
            case 'all':
                discountedItems = targets;
                break;

            case 'exceptHighest': {
                const sorted = [...targets].sort((a, b) => resolveUnitPrice(b, size) - resolveUnitPrice(a, size) || a.id - b.id);
                discountedItems = sorted.slice(1);
                break;
            }

            case 'lowest': {
                const sorted = [...targets].sort((a, b) => resolveUnitPrice(a, size) - resolveUnitPrice(b, size) || a.id - b.id);
                discountedItems = sorted.slice(0, 1);
                break;
            }
        }

        for (const item of discountedItems) {
            if (!item.qtyDiscount || result.has(item.id)) continue;

            result.set(item.id, {
                discount: rule.discount,
                setupDiscount: rule.setupDiscount ?? 0,
                appliedRules: [rule.id],
            });
        }
    }

    return result;
};


// =========================================================
// TECHNOLOGICAL MULTIPLIERS
// =========================================================

const resolveMultiplier = (item, context, config) => {
    const multipliers = [];
    const appliedRules = [];

    const rules = [...(config.multipliers ?? [])].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

    for (const rule of rules) {
        if (!matchesContext(context, rule.context)) continue;
        if (rule.target && !matchesItem(item, rule.target)) continue;

        multipliers.push(rule.multiplier);
        appliedRules.push(rule.id);
    }

    const multiplier = config.multiplierMode === 'additive'
        ? 1 + multipliers.reduce((sum, value) => sum + value - 1, 0)
        : multipliers.reduce((result, value) => result * value, 1);

    return {
        multiplier,
        appliedRules,
    };
};


// =========================================================
// ITEM CALCULATION
// =========================================================

const calculateItem = ({ item, context, config, size, quantityDiscount, combination }) => {

    const precision = config.precision;
    const discountable = item.qtyDiscount === true;

    // -----------------------------------------------------
    // BASE PRICES
    // -----------------------------------------------------

    const setupPriceBase = item.setupPrice;
    const reorderPriceBase = item.reorderPrice;
    const unitPriceBase = resolveUnitPrice(item, size);

    // -----------------------------------------------------
    // DISCOUNTS
    // -----------------------------------------------------

    const combinationDiscount = discountable ? combination?.discount ?? 0 : 0;
    const setupDiscount = discountable ? combination?.setupDiscount ?? 0 : 0;

    const itemQuantityDiscount = discountable ? quantityDiscount : 0;
    const manualDiscount = discountable ? context.manualDiscount : 0;
    const gmiDiscount = discountable && context.gmi ? config.gmiDiscount : 0;

    // -----------------------------------------------------
    // MULTIPLIER
    // -----------------------------------------------------

    const multiplierResult = resolveMultiplier(item, context, config);
    const multiplier = multiplierResult.multiplier;

    const unitPriceAdjusted = unitPriceBase * multiplier;

    // -----------------------------------------------------
    // SETUP AND REORDER
    // -----------------------------------------------------

    const setupPrice = applyDiscount(setupPriceBase, setupDiscount);
    const reorderPrice = applyDiscount(reorderPriceBase, setupDiscount);

    // -----------------------------------------------------
    // UNIT
    // -----------------------------------------------------

    const automaticDiscount = combineDiscounts([combinationDiscount, itemQuantityDiscount, gmiDiscount], config);

    const unitPriceBeforeManualDiscount = applyDiscount(unitPriceAdjusted, automaticDiscount);
    const unitPrice = applyDiscount(unitPriceBeforeManualDiscount, manualDiscount);

    const totalDiscount = (1 - (1 - automaticDiscount / 100) * (1 - manualDiscount / 100)) * 100;
    const unitDiscountValue = unitPriceAdjusted - unitPrice;

    // -----------------------------------------------------
    // APPLIED RULES
    // -----------------------------------------------------

    const appliedRules = [
        ...(discountable ? combination?.appliedRules ?? [] : []),
        ...multiplierResult.appliedRules,
    ];

    if (itemQuantityDiscount > 0) appliedRules.push('quantity-discount');
    if (gmiDiscount > 0) appliedRules.push('gmi-discount');
    if (manualDiscount > 0) appliedRules.push('manual-discount');

    // -----------------------------------------------------
    // RESULT
    // -----------------------------------------------------

    return {
        id: item.id,
        ennoblingId: item.ennoblingId,
        code: item.code,
        name: item.name,

        category: item.category,
        group: item.group,
        subgroup: item.subgroup,

        qtyDiscount: item.qtyDiscount,

        setupPriceBase: round(setupPriceBase, precision.setupPrice),
        reorderPriceBase: round(reorderPriceBase, precision.setupPrice),
        unitPriceBase: round(unitPriceBase, precision.unitPrice),

        setupPrice: round(setupPrice, precision.setupPrice),
        reorderPrice: round(reorderPrice, precision.setupPrice),

        unitPriceBeforeManualDiscount: round(unitPriceBeforeManualDiscount, precision.unitPrice),
        unitPrice: round(unitPrice, precision.unitPrice),

        setupDiscount: round(setupDiscount, precision.discount),
        combinationDiscount: round(combinationDiscount, precision.discount),
        quantityDiscount: round(itemQuantityDiscount, precision.discount),
        manualDiscount: round(manualDiscount, precision.discount),
        gmiDiscount: round(gmiDiscount, precision.discount),
        totalDiscount: round(totalDiscount, precision.discount),

        multiplier,

        unitDiscountValue: round(unitDiscountValue, precision.unitPrice),

        appliedRules,
    };
};


// =========================================================
// TOTALS
// =========================================================

const calculateTotals = (items, context, config) => {

    const precision = config.precision;
    const quantity = context.quantityInvoiced;

    // -----------------------------------------------------
    // AGGREGATION
    // -----------------------------------------------------

    const sums = items.reduce((result, item) => {
        result.setup += item.setupPrice;
        result.reorder += item.reorderPrice;
        result.unitBase += item.unitPriceBase;
        result.unit += item.unitPrice;
        result.unitDiscountValue += item.unitDiscountValue;

        return result;
    }, {
        setup: 0,
        reorder: 0,
        unitBase: 0,
        unit: 0,
        unitDiscountValue: 0,
    });

    // -----------------------------------------------------
    // PRICES
    // -----------------------------------------------------

    const designPrice = round(context.designPrice, precision.totalPrice);

    const setup = round(sums.setup, precision.setupPrice);
    const reorder = round(sums.reorder, precision.setupPrice);

    const unitBase = round(sums.unitBase, precision.unitPrice);
    const unit = round(sums.unit, precision.unitPrice);

    // -----------------------------------------------------
    // UNIT VARIANTS
    // -----------------------------------------------------

    const unitSetup = quantity > 0 ? unit + setup / quantity : null;
    const unitReorder = quantity > 0 ? unit + reorder / quantity : null;

    // -----------------------------------------------------
    // ORDER VALUES
    // -----------------------------------------------------

    const productionValue = round(unit * quantity, precision.totalPrice);
    const setupValue = round(designPrice + productionValue + setup, precision.totalPrice);
    const reorderValue = round(designPrice + productionValue + reorder, precision.totalPrice);

    const discountValue = round(sums.unitDiscountValue * quantity, precision.totalPrice);

    return {
        designPrice,

        setup,
        reorder,

        unitBase,
        unit,
        unitSetup,
        unitReorder,

        productionValue,
        setupValue,
        reorderValue,

        discountValue,
    };
};

const createEmptyTotals = () => {
    return {
        designPrice: 0,

        setup: 0,
        reorder: 0,

        unitBase: 0,
        unit: 0,
        unitSetup: null,
        unitReorder: null,

        productionValue: 0,
        setupValue: 0,
        reorderValue: 0,

        discountValue: 0,
    };
};


// =========================================================
// SNAPSHOT
// =========================================================

const resolveContentCode = items => {
    return items.map(item => encodeURIComponent(item.code).replace(/_/g, '%5F')).join('_');
};

const createSnapshot = ({ context, config, size, contentCode, items, totals }) => {
    return {
        version: 2,

        context: { ...context },

        size,
        contentCode,

        discountMode: config.discountMode,
        multiplierMode: config.multiplierMode,
        precision: { ...config.precision },

        items,
        totals,
    };
};


// =========================================================
// USE PRICING
// =========================================================

/**
 * Czysta funkcja domenowa.
 *
 * items   - pozycje znormalizowane przez DTO
 * config  - konfiguracja reguł cennikowych
 * context - parametry kalkulacji
 */
const usePricing = ({ items = [], config, context }) => {

    const errors = validateInput({ items, context, config });
    const warnings = [];

    const size = resolveSize(context.diameter, config);
    const contentCode = resolveContentCode(items);

    if (!size) errors.push('Nie można wyznaczyć rozmiaru cennikowego.');

    // -----------------------------------------------------
    // INVALID INPUT
    // -----------------------------------------------------

    if (errors.length) {
        return {
            valid: false,
            errors,
            warnings,
            snapshot: createSnapshot({
                context,
                config,
                size,
                contentCode,
                items: [],
                totals: createEmptyTotals(),
            }),
        };
    }

    // -----------------------------------------------------
    // DISCOUNTS
    // -----------------------------------------------------

    const quantityDiscount = resolveQuantityDiscount(context, config);
    const combinationDiscounts = resolveCombinationDiscounts(items, size, config);

    // -----------------------------------------------------
    // CALCULATION
    // -----------------------------------------------------

    const resultItems = items.map(item => {
        return calculateItem({
            item,
            context,
            config,
            size,
            quantityDiscount,
            combination: combinationDiscounts.get(item.id),
        });
    });

    const totals = calculateTotals(resultItems, context, config);

    // -----------------------------------------------------
    // RESULT VALIDATION
    // -----------------------------------------------------

    for (const item of resultItems) {
        if (!isPositive(item.multiplier)) errors.push(`${item.code}: nieprawidłowy mnożnik.`);
        if (!isNonNegative(item.setupPrice)) errors.push(`${item.code}: nieprawidłowy setup.`);
        if (!isNonNegative(item.reorderPrice)) errors.push(`${item.code}: nieprawidłowy reorder.`);
        if (!isNonNegative(item.unitPrice)) errors.push(`${item.code}: nieprawidłowy unit.`);

        if (item.unitPriceBase === 0) warnings.push(`${item.code}: zerowa stawka dla rozmiaru ${size}.`);
    }

    for (const [field, value] of Object.entries(totals)) {
        if (value === null && ['unitSetup', 'unitReorder'].includes(field)) continue;
        if (!isNonNegative(value)) errors.push(`Nieprawidłowa wartość: ${field}.`);
    }

    if (!resultItems.length) warnings.push('Nie wybrano żadnych pozycji.');
    if (context.quantityInvoiced === 0) warnings.push('Brak ilości fakturowanej.');

    // -----------------------------------------------------
    // RESULT
    // -----------------------------------------------------

    return {
        valid: errors.length === 0,
        errors,
        warnings,

        snapshot: createSnapshot({
            context,
            config,
            size,
            contentCode,
            items: resultItems,
            totals,
        }),
    };
};

export default usePricing;