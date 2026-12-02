
const pricingConfig = {

    // =====================================================
    // SIZE RANGES
    // =====================================================

    sizeRanges: [
        { size: 'S', max: 31, inclusive: false },
        { size: 'M', max: 42, inclusive: false },
        { size: 'L', max: 65, inclusive: true },
        { size: 'XL', max: null },
    ],

    // =====================================================
    // QUANTITY DISCOUNTS
    // =====================================================

    quantityDiscounts: [
        { minQuantity: 0, discount: 0 },
        { minQuantity: 100, discount: 2 },
        { minQuantity: 250, discount: 4 },
        { minQuantity: 500, discount: 6 },
        { minQuantity: 1000, discount: 8 },
        { minQuantity: 2000, discount: 10 },
        { minQuantity: 5000, discount: 12 },
    ],

    // =====================================================
    // COMBINATION DISCOUNTS
    // =====================================================

    combinationRules: [
        {
            id: 'full-partial-plating',
            name: 'Platerowanie pełne i częściowe',
            trigger: { code: ['1au', '2au', '1ru'] },
            target: { category: ['Obverse', 'Reverse'], group: 'Plating' },
            mode: 'all',
            discount: 50,
            setupDiscount: 50,
            priority: 10,
        },
        {
            id: 'multiple-obverse-plating',
            name: 'Wielokrotne platerowanie awersu',
            target: { category: 'Obverse', group: 'Plating' },
            minItems: 2,
            mode: 'exceptHighest',
            discount: 50,
            setupDiscount: 50,
            priority: 20,
        },
        {
            id: 'multiple-reverse-plating',
            name: 'Wielokrotne platerowanie rewersu',
            target: { category: 'Reverse', group: 'Plating' },
            minItems: 2,
            mode: 'exceptHighest',
            discount: 50,
            setupDiscount: 50,
            priority: 20,
        },
        {
            id: 'double-coating',
            name: 'Powłoka dwustronna',
            trigger: { category: 'Obverse', group: 'Coating' },
            target: { category: 'Reverse', group: 'Coating' },
            mode: 'all',
            discount: 50,
            priority: 30,
        },
    ],

    // =====================================================
    // TECHNOLOGICAL MULTIPLIERS
    // =====================================================

    multipliers: [
        {
            id: 'proof',
            name: 'Stempel lustrzany',
            context: { stamp: ['Proof', 'PROOF', 'proof'] },
            multiplier: 1.25,
        },
        {
            id: 'high-relief',
            name: 'Wysoki relief',
            context: { highRelief: true },
            multiplier: 1.25,
        },
        {
            id: 'elaborated',
            name: 'Produkt skomplikowany technologicznie',
            context: { elaborated: true },
            multiplier: 1.25,
        },
    ],

    // =====================================================
    // COMMERCIAL DISCOUNTS
    // =====================================================

    gmiDiscount: 2,

    discountMode: 'additive',
    multiplierMode: 'additive',

    // =====================================================
    // PRECISION
    // =====================================================

    precision: {
        setupPrice: 2,
        unitPrice: 2,
        totalPrice: 2,
        discount: 2,
    },
};

export default pricingConfig;