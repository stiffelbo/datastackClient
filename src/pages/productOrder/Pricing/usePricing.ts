import type {
    PricingOptions,
    PricingResult,
    PricingItem,
    PricingContext,
    PricingConfig,
    PricingSize,
    PricingItemSelector,
    PricingContextSelector,
    PricingResultItem,
    PricingTotals,
    PricingFormData,
    PricingSnapshot,
    SelectorValue,
} from './pricingTypes.ts';


// =========================================================
// NUMERIC UTILS
// =========================================================

const round = (value: number, precision: number = 2): number => {
    const factor = 10 ** precision;
    return Math.round((value + Number.EPSILON) * factor) / factor;
};

const isNonNegative = (value: number): boolean => {
    return Number.isFinite(value) && value >= 0;
};

const isPositive = (value: number): boolean => {
    return Number.isFinite(value) && value > 0;
};

const isDiscount = (value: number): boolean => {
    return Number.isFinite(value) && value >= 0 && value <= 100;
};

const clampDiscount = (value: number): number => {
    return Math.min(100, Math.max(0, value));
};


// =========================================================
// VALIDATION
// =========================================================

const validateInput = ({ items, context, config }: PricingOptions): string[] => {
    const errors: string[] = [];

    // Kontekst

    if (!Number.isInteger(context.priceListId) || context.priceListId <= 0) errors.push('Nie wybrano cennika.');
    if (!context.currency?.trim()) errors.push('Brak waluty cennika.');
    if (!Number.isInteger(context.quantity) || context.quantity <= 0) errors.push('Nakład musi być dodatnią liczbą całkowitą.');
    if (!isPositive(context.diameter)) errors.push('Nieprawidłowa średnica produktu.');
    if (!context.stamp?.trim()) errors.push('Nie określono rodzaju stempla.');
    if (!Number.isInteger(context.realizationNo) || context.realizationNo < 1) errors.push('Nieprawidłowy numer realizacji.');
    if (!isNonNegative(context.designPrice)) errors.push('Nieprawidłowa cena projektu.');
    if (!isDiscount(context.manualDiscount)) errors.push('Rabat ręczny musi mieścić się w zakresie 0–100%.');
    if (!isPositive(context.conversionRate)) errors.push('Nieprawidłowy kurs waluty.');

    // Pozycje cennikowe

    const ids = new Set<number>();
    const codes = new Set<string>();

    for (const item of items) {
        const label = item.code || item.name || String(item.id);

        if (!Number.isInteger(item.id) || item.id <= 0) errors.push(`${label}: nieprawidłowe ID pozycji.`);
        if (!Number.isInteger(item.ennoblingId) || item.ennoblingId <= 0) errors.push(`${label}: nieprawidłowe ID uszlachetnienia.`);
        if (!item.code?.trim()) errors.push(`${label}: brak kodu.`);

        if (ids.has(item.id)) errors.push(`${label}: powielone ID pozycji.`);
        if (codes.has(item.code)) errors.push(`${label}: powielony kod.`);

        ids.add(item.id);
        codes.add(item.code);

        if (!isNonNegative(item.setupPrice)) errors.push(`${label}: nieprawidłowa cena setup.`);
        if (!isNonNegative(item.reorderPrice)) errors.push(`${label}: nieprawidłowa cena reorder.`);
        if (!isNonNegative(item.unitPriceS)) errors.push(`${label}: nieprawidłowa cena S.`);
        if (!isNonNegative(item.unitPriceM)) errors.push(`${label}: nieprawidłowa cena M.`);
        if (!isNonNegative(item.unitPriceL)) errors.push(`${label}: nieprawidłowa cena L.`);
        if (!isNonNegative(item.unitPriceXL)) errors.push(`${label}: nieprawidłowa cena XL.`);
    }

    // Konfiguracja rozmiarów

    if (!config.sizeRanges.length) errors.push('Brak konfiguracji rozmiarów cennikowych.');

    let previousMax = 0;

    for (const [index, range] of config.sizeRanges.entries()) {
        if (range.max === null) {
            if (index !== config.sizeRanges.length - 1) errors.push('Nieograniczony przedział rozmiaru musi być ostatni.');
            continue;
        }

        if (!isPositive(range.max) || range.max <= previousMax) errors.push(`Nieprawidłowy przedział rozmiaru ${range.size}.`);

        previousMax = range.max;
    }

    // Konfiguracja rabatów

    if (!isDiscount(config.gmiDiscount)) errors.push('Nieprawidłowa wartość rabatu GMI.');

    for (const rule of config.quantityDiscounts) {
        if (!Number.isInteger(rule.minQuantity) || rule.minQuantity < 0) errors.push('Nieprawidłowy próg rabatu ilościowego.');
        if (!isDiscount(rule.discount)) errors.push(`Nieprawidłowy rabat ilościowy dla progu ${rule.minQuantity}.`);
    }

    for (const rule of config.combinationRules ?? []) {
        if (!isDiscount(rule.discount)) errors.push(`Nieprawidłowy rabat kombinacyjny: ${rule.id}.`);
    }

    for (const rule of config.multipliers ?? []) {
        if (!isPositive(rule.multiplier)) errors.push(`Nieprawidłowy mnożnik: ${rule.id}.`);
    }

    // Dokładność

    for (const [key, value] of Object.entries(config.precision)) {
        if (!Number.isInteger(value) || value < 0 || value > 8) errors.push(`Nieprawidłowa dokładność: ${key}.`);
    }

    return errors;
};


// =========================================================
// SIZE RESOLUTION
// =========================================================

/**
 * Wyznacza rozmiar na podstawie średnicy.
 * Przedziały sprawdzane są w kolejności konfiguracji.
 */
const resolveSize = (diameter: number, config: PricingConfig): PricingSize | null => {
    for (const range of config.sizeRanges) {
        if (range.max === null) return range.size;

        const matches = range.inclusive ? diameter <= range.max : diameter < range.max;

        if (matches) return range.size;
    }

    return null;
};


// =========================================================
// BASE PRICES
// =========================================================

/**
 * Zwraca bazową stawkę jednostkową dla rozmiaru produktu.
 */
const resolveUnitPrice = (item: PricingItem, size: PricingSize): number => {
    switch (size) {
        case 'S': return item.unitPriceS;
        case 'M': return item.unitPriceM;
        case 'L': return item.unitPriceL;
        case 'XL': return item.unitPriceXL;
    }
};

/**
 * Setup i reorder nie podlegają rabatom ani mnożnikom.
 */
const resolveSetupPrice = (item: PricingItem, context: PricingContext): number => {
    return context.realizationNo > 1 ? item.reorderPrice : item.setupPrice;
};


// =========================================================
// SELECTOR MATCHING
// =========================================================

/**
 * undefined - brak ograniczenia.
 * null      - dopasowanie wartości null.
 * array     - dopasowanie jednej z wartości.
 */
const matchesValue = (value: string | null, selector: SelectorValue | undefined): boolean => {
    if (selector === undefined) return true;
    if (Array.isArray(selector)) return value !== null && selector.includes(value);

    return value === selector;
};

/**
 * Wszystkie pola selektora łączone są warunkiem AND.
 */
const matchesItem = (item: PricingItem, selector: PricingItemSelector): boolean => {
    if (!matchesValue(item.code, selector.code)) return false;
    if (!matchesValue(item.category, selector.category)) return false;
    if (!matchesValue(item.group, selector.group)) return false;
    if (!matchesValue(item.subgroup, selector.subgroup)) return false;
    if (!matchesValue(item.discountGroup, selector.discountGroup)) return false;

    if (selector.qtyDiscount !== undefined && item.qtyDiscount !== selector.qtyDiscount) return false;

    return true;
};

/**
 * Dopasowanie warunków technologicznych i handlowych.
 */
const matchesContext = (context: PricingContext, selector: PricingContextSelector): boolean => {
    if (!matchesValue(context.stamp, selector.stamp)) return false;

    if (selector.highRelief !== undefined && context.highRelief !== selector.highRelief) return false;
    if (selector.elaborated !== undefined && context.elaborated !== selector.elaborated) return false;
    if (selector.gmi !== undefined && context.gmi !== selector.gmi) return false;

    if (selector.minQuantity !== undefined && context.quantity < selector.minQuantity) return false;
    if (selector.maxQuantity !== undefined && context.quantity > selector.maxQuantity) return false;

    if (selector.minDiameter !== undefined && context.diameter < selector.minDiameter) return false;
    if (selector.maxDiameter !== undefined && context.diameter > selector.maxDiameter) return false;

    if (selector.minRealizationNo !== undefined && context.realizationNo < selector.minRealizationNo) return false;
    if (selector.maxRealizationNo !== undefined && context.realizationNo > selector.maxRealizationNo) return false;

    return true;
};


// =========================================================
// DISCOUNT CALCULATION
// =========================================================

/**
 * Łączy wiele rabatów w jeden efektywny rabat procentowy.
 *
 * additive:
 * 10% + 5% = 15%
 *
 * sequential:
 * 10% + 5% = 14.5%
 */
const combineDiscounts = (discounts: number[], config: PricingConfig): number => {
    if (config.discountMode === 'additive') {
        return clampDiscount(discounts.reduce((sum, discount) => sum + discount, 0));
    }

    const factor = discounts.reduce((result, discount) => result * (1 - discount / 100), 1);

    return clampDiscount((1 - factor) * 100);
};

const applyDiscount = (price: number, discount: number): number => {
    return price * (1 - discount / 100);
};


// =========================================================
// QUANTITY DISCOUNT
// =========================================================

/**
 * Zwraca rabat przypisany do najwyższego osiągniętego
 * progu ilościowego.
 */
const resolveQuantityDiscount = (context: PricingContext, config: PricingConfig): number => {
    const thresholds = config.quantityDiscounts
        .filter(rule => context.quantity >= rule.minQuantity)
        .sort((a, b) => b.minQuantity - a.minQuantity);

    return thresholds[0]?.discount ?? 0;
};


// =========================================================
// COMBINATION DISCOUNTS
// =========================================================

interface CombinationResult {
    discounts: number[];
    appliedRules: string[];
}

/**
 * Wyznacza rabaty kombinacyjne dla całego zbioru
 * wybranych uszlachetnień.
 *
 * Reguły nie modyfikują danych źródłowych.
 * Wynik indeksowany jest po ID pozycji cennikowej.
 */
const resolveCombinationDiscounts = (
    items: PricingItem[],
    size: PricingSize,
    config: PricingConfig,
): Map<number, CombinationResult> => {

    const result = new Map<number, CombinationResult>();

    const rules = [...(config.combinationRules ?? [])].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

    for (const rule of rules) {

        // Sprawdzenie warunku aktywującego regułę

        if (rule.trigger && !items.some(item => matchesItem(item, rule.trigger!))) continue;

        // Wyszukanie pozycji objętych regułą

        const targets = items.filter(item => matchesItem(item, rule.target));

        const minItems = rule.minItems ?? (rule.mode === 'all' ? 1 : 2);

        if (targets.length < minItems) continue;

        let discountedItems: PricingItem[] = [];

        // Wyznaczenie pozycji rabatowanych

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

        // Rejestracja rabatu

        for (const item of discountedItems) {
            const entry = result.get(item.id) ?? { discounts: [], appliedRules: [] };

            entry.discounts.push(rule.discount);
            entry.appliedRules.push(rule.id);

            result.set(item.id, entry);
        }
    }

    return result;
};


// =========================================================
// TECHNOLOGICAL MULTIPLIERS
// =========================================================

interface MultiplierResult {
    multiplier: number;
    appliedRules: string[];
}

/**
 * Wyznacza mnożnik technologiczny dla pojedynczej pozycji.
 *
 * additive:
 * 1.25 + 1.25 = 1.50
 *
 * sequential:
 * 1.25 * 1.25 = 1.5625
 */
const resolveMultiplier = (
    item: PricingItem,
    context: PricingContext,
    config: PricingConfig,
): MultiplierResult => {

    const multipliers: number[] = [];
    const appliedRules: string[] = [];

    const rules = [...(config.multipliers ?? [])].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

    for (const rule of rules) {
        if (!matchesContext(context, rule.context)) continue;
        if (rule.target && !matchesItem(item, rule.target)) continue;

        multipliers.push(rule.multiplier);
        appliedRules.push(rule.id);
    }

    let multiplier = 1;

    if (config.multiplierMode === 'additive') {
        multiplier = 1 + multipliers.reduce((sum, value) => sum + value - 1, 0);
    } else {
        multiplier = multipliers.reduce((result, value) => result * value, 1);
    }

    return {
        multiplier,
        appliedRules,
    };
};


// =========================================================
// ITEM CALCULATION
// =========================================================

interface CalculateItemOptions {
    item: PricingItem;
    context: PricingContext;
    config: PricingConfig;
    size: PricingSize;
    quantityDiscount: number;
    combination?: CombinationResult;
}

/**
 * Kalkulacja pojedynczej pozycji cennikowej.
 */
const calculateItem = ({
    item,
    context,
    config,
    size,
    quantityDiscount,
    combination,
}: CalculateItemOptions): PricingResultItem => {

    const precision = config.precision;

    // -----------------------------------------------------
    // BASE PRICES
    // -----------------------------------------------------

    const setupPrice = resolveSetupPrice(item, context);
    const unitPriceBase = resolveUnitPrice(item, size);

    // -----------------------------------------------------
    // DISCOUNTS
    // -----------------------------------------------------

    const combinationDiscount = combineDiscounts(combination?.discounts ?? [], config);
    const itemQuantityDiscount = item.qtyDiscount ? quantityDiscount : 0;
    const gmiDiscount = context.gmi ? config.gmiDiscount : 0;
    const manualDiscount = context.manualDiscount;

    // -----------------------------------------------------
    // TECHNOLOGICAL MULTIPLIER
    // -----------------------------------------------------

    const multiplierResult = resolveMultiplier(item, context, config);
    const multiplier = multiplierResult.multiplier;

    const unitPriceAdjusted = unitPriceBase * multiplier;

    // -----------------------------------------------------
    // AUTOMATIC DISCOUNTS
    // -----------------------------------------------------

    const automaticDiscount = combineDiscounts([
        combinationDiscount,
        itemQuantityDiscount,
        gmiDiscount,
    ], config);

    const unitPriceBeforeManualDiscount = applyDiscount(unitPriceAdjusted, automaticDiscount);

    // -----------------------------------------------------
    // MANUAL DISCOUNT
    // -----------------------------------------------------

    const unitPrice = applyDiscount(unitPriceBeforeManualDiscount, manualDiscount);

    // Efektywny rabat względem ceny po mnożniku technologicznym

    const totalDiscount = (1 - (1 - automaticDiscount / 100) * (1 - manualDiscount / 100)) * 100;

    const unitDiscountValue = unitPriceAdjusted - unitPrice;

    // -----------------------------------------------------
    // ITEM TOTALS
    // -----------------------------------------------------

    const roundedSetupPrice = round(setupPrice, precision.setupPrice);
    const roundedUnitPrice = round(unitPrice, precision.unitPrice);

    const productionPrice = round(roundedUnitPrice * context.quantity, precision.totalPrice);
    const totalPrice = round(roundedSetupPrice + productionPrice, precision.totalPrice);

    // -----------------------------------------------------
    // APPLIED RULES
    // -----------------------------------------------------

    const appliedRules = [
        ...(combination?.appliedRules ?? []),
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
        discountGroup: item.discountGroup,

        qtyDiscount: item.qtyDiscount,

        setupPrice: roundedSetupPrice,

        unitPriceBase: round(unitPriceBase, precision.unitPrice),
        unitPriceBeforeManualDiscount: round(unitPriceBeforeManualDiscount, precision.unitPrice),
        unitPrice: roundedUnitPrice,

        combinationDiscount: round(combinationDiscount, precision.discount),
        quantityDiscount: round(itemQuantityDiscount, precision.discount),
        manualDiscount: round(manualDiscount, precision.discount),
        gmiDiscount: round(gmiDiscount, precision.discount),
        totalDiscount: round(totalDiscount, precision.discount),

        multiplier,

        unitDiscountValue: round(unitDiscountValue, precision.unitPrice),

        productionPrice,
        totalPrice,

        appliedRules,
    };
};


// =========================================================
// TOTALS
// =========================================================

/**
 * Agregacja wyników poszczególnych pozycji.
 *
 * Design naliczany jest tylko raz dla całego zamówienia.
 *
 * Końcowa cena jednostkowa wyliczana jest z zagregowanej
 * stawki przed rabatem ręcznym, tak samo jak w formularzu
 * ProductOrder.
 */
const calculateTotals = (
    items: PricingResultItem[],
    context: PricingContext,
    config: PricingConfig,
): PricingTotals => {

    const precision = config.precision;

    const sums = items.reduce((result, item) => {
        result.setupPrice += item.setupPrice;
        result.unitPriceBase += item.unitPriceBase;
        result.unitPriceBeforeManualDiscount += item.unitPriceBeforeManualDiscount;
        result.unitDiscountValue += item.unitDiscountValue;

        return result;
    }, {
        setupPrice: 0,
        unitPriceBase: 0,
        unitPriceBeforeManualDiscount: 0,
        unitDiscountValue: 0,
    });

    const designPrice = round(context.designPrice, precision.totalPrice);
    const setupPrice = round(sums.setupPrice, precision.setupPrice);

    const unitPriceBase = round(sums.unitPriceBase, precision.unitPrice);
    const unitPriceBeforeManualDiscount = round(sums.unitPriceBeforeManualDiscount, precision.unitPrice);

    const unitPrice = round(
        applyDiscount(unitPriceBeforeManualDiscount, context.manualDiscount),
        precision.unitPrice,
    );

    const productionPrice = round(unitPrice * context.quantity, precision.totalPrice);
    const totalPrice = round(designPrice + setupPrice + productionPrice, precision.totalPrice);

    const unitDiscountValue = round(sums.unitDiscountValue, precision.unitPrice);
    const discountValue = round(unitDiscountValue * context.quantity, precision.totalPrice);

    return {
        designPrice,
        setupPrice,

        unitPriceBase,
        unitPriceBeforeManualDiscount,
        unitPrice,

        productionPrice,
        totalPrice,

        unitDiscountValue,
        discountValue,
    };
};


// =========================================================
// CONTENT CODE
// =========================================================

/**
 * Zachowuje kolejność pozycji przekazanych przez Configurator.
 */
const resolveContentCode = (items: PricingItem[]): string => {
    return items.map(item => encodeURIComponent(item.code).replace(/_/g, '%5F')).join('_');
};


// =========================================================
// FORM DTO
// =========================================================

/**
 * Dane gotowe do przeniesienia do ProductOrderPricingForm.
 *
 * unit_price nie zawiera rabatu ręcznego.
 * Rabat ręczny zapisywany jest oddzielnie w unit_discount.
 */
const createFormData = (
    context: PricingContext,
    totals: PricingTotals,
    contentCode: string,
): PricingFormData => {

    return {
        price_list_id: context.priceListId,
        content_code: contentCode,

        design_price: totals.designPrice,
        setup_price: totals.setupPrice,
        unit_price: totals.unitPriceBeforeManualDiscount,

        unit_discount: context.manualDiscount,
        conversion_rate: context.conversionRate,

        is_gmi: context.gmi ? 1 : 0,
    };
};


// =========================================================
// SNAPSHOT
// =========================================================

const createSnapshot = (
    context: PricingContext,
    config: PricingConfig,
    size: PricingSize,
    contentCode: string,
    items: PricingResultItem[],
    totals: PricingTotals,
): PricingSnapshot => {

    return {
        version: 1,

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
// EMPTY TOTALS
// =========================================================

const createEmptyTotals = (): PricingTotals => {
    return {
        designPrice: 0,
        setupPrice: 0,

        unitPriceBase: 0,
        unitPriceBeforeManualDiscount: 0,
        unitPrice: 0,

        productionPrice: 0,
        totalPrice: 0,

        unitDiscountValue: 0,
        discountValue: 0,
    };
};


// =========================================================
// USE PRICING
// =========================================================

/**
 * Czysta funkcja domenowa.
 *
 * Nie posiada stanu.
 * Nie korzysta z React hooks.
 * Nie wykonuje operacji API.
 * Nie modyfikuje danych wejściowych.
 *
 * Każda zmiana items, context lub config powoduje
 * wyznaczenie nowego wyniku kalkulacji.
 */
const usePricing = ({ items, config, context }: PricingOptions): PricingResult => {

    // =====================================================
    // VALIDATION
    // =====================================================

    const errors = validateInput({ items, config, context });
    const warnings: string[] = [];

    // =====================================================
    // SIZE AND CONTENT CODE
    // =====================================================

    const size = resolveSize(context.diameter, config);
    const contentCode = resolveContentCode(items);

    if (size === null) errors.push('Nie można wyznaczyć rozmiaru cennikowego.');

    // =====================================================
    // INVALID RESULT
    // =====================================================

    if (errors.length || size === null) {
        const totals = createEmptyTotals();

        return {
            valid: false,
            errors,
            warnings,
            form: createFormData(context, totals, contentCode),
            snapshot: createSnapshot(context, config, size ?? 'S', contentCode, [], totals),
        };
    }

    // =====================================================
    // QUANTITY DISCOUNT
    // =====================================================

    const quantityDiscount = resolveQuantityDiscount(context, config);

    // =====================================================
    // COMBINATION DISCOUNTS
    // =====================================================

    const combinationDiscounts = resolveCombinationDiscounts(items, size, config);

    // =====================================================
    // ITEM CALCULATION
    // =====================================================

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

    // =====================================================
    // RESULT VALIDATION
    // =====================================================

    for (const item of resultItems) {
        if (!isPositive(item.multiplier)) errors.push(`${item.code}: nieprawidłowy łączny mnożnik technologiczny.`);
        if (!isNonNegative(item.unitPrice)) errors.push(`${item.code}: nieprawidłowa wynikowa cena jednostkowa.`);
        if (!isNonNegative(item.totalPrice)) errors.push(`${item.code}: nieprawidłowa wartość pozycji.`);

        if (item.unitPriceBase === 0) warnings.push(`${item.code}: zerowa stawka cennikowa dla rozmiaru ${size}.`);
    }

    if (!resultItems.length) warnings.push('Nie wybrano żadnych uszlachetnień.');

    // =====================================================
    // TOTALS
    // =====================================================

    const totals = calculateTotals(resultItems, context, config);

    if (!isNonNegative(totals.totalPrice)) errors.push('Nieprawidłowa wartość końcowa kalkulacji.');

    // =====================================================
    // FORM AND SNAPSHOT
    // =====================================================

    const form = createFormData(context, totals, contentCode);
    const snapshot = createSnapshot(context, config, size, contentCode, resultItems, totals);

    // =====================================================
    // RESULT
    // =====================================================

    return {
        valid: errors.length === 0,
        errors,
        warnings,
        form,
        snapshot,
    };
};

export default usePricing;