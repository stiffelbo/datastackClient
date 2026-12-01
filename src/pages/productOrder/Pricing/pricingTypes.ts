// =========================================================
// PRICING ITEM
// =========================================================

/**
 * Znormalizowana pozycja cennikowa przekazywana do kalkulatora.
 * Powstaje przez jawne mapowanie danych z Configuratora.
 * Nie zawiera metadanych związanych z prezentacją i selekcją.
 */
export interface PricingItem {
    id: number;                         // ID pozycji cennikowej
    ennoblingId: number;                // ID definicji uszlachetnienia
    code: string;                       // Kod uszlachetnienia
    name: string;                       // Nazwa uszlachetnienia

    category: string | null;             // Kategoria uszlachetnienia
    group: string | null;                // Grupa uszlachetnienia
    subgroup: string | null;             // Podgrupa uszlachetnienia
    discountGroup: string | null;        // Techniczny identyfikator grupy rabatowej

    setupPrice: number;                 // Cena przygotowania pierwszej realizacji
    reorderPrice: number;               // Cena przygotowania kolejnej realizacji

    unitPriceS: number;                 // Cena jednostkowa dla rozmiaru S
    unitPriceM: number;                 // Cena jednostkowa dla rozmiaru M
    unitPriceL: number;                 // Cena jednostkowa dla rozmiaru L
    unitPriceXL: number;                // Cena jednostkowa dla rozmiaru XL

    qtyDiscount: boolean;               // Czy pozycja podlega rabatowi ilościowemu
}


// =========================================================
// PRICING CONTEXT
// =========================================================

/**
 * Rozmiar cennikowy produktu.
 * Wyznaczany na podstawie średnicy i konfiguracji przedziałów.
 */
export type PricingSize = 'S' | 'M' | 'L' | 'XL';

/**
 * Kontekst konkretnej kalkulacji.
 * Powstaje przez jawne mapowanie danych zamówienia i formularza.
 * Nie zawiera polityki cenowej ani reguł kalkulacyjnych.
 */
export interface PricingContext {
    priceListId: number;                // ID zastosowanego cennika
    currency: string;                   // Waluta cennika, np. PLN, EUR, USD

    quantity: number;                   // Nakład zamówienia
    diameter: number;                   // Średnica produktu w mm
    stamp: string;                      // Rodzaj stempla, np. BU, Proof

    highRelief: boolean;                // Czy produkt posiada wysoki relief
    elaborated: boolean;                // Czy produkt posiada skomplikowany relief
    realizationNo: number;              // Numer realizacji: 1 = pierwsza, >1 = reorder

    designPrice: number;                // Jednorazowy koszt projektu
    manualDiscount: number;             // Ręczny rabat jednostkowy w procentach
    conversionRate: number;             // Kurs przeliczeniowy waluty
    gmi: boolean;                       // Czy zastosować rabat GMI
}


// =========================================================
// SIZE CONFIGURATION
// =========================================================

/**
 * Definicja przedziału rozmiaru cennikowego.
 * Przedziały sprawdzane są w kolejności zdefiniowanej w konfiguracji.
 */
export interface SizeRange {
    size: PricingSize;                  // Wynikowy rozmiar cennikowy
    max: number | null;                 // Górna granica; null = brak ograniczenia
    inclusive?: boolean;                // Czy górna granica należy do przedziału
}


// =========================================================
// QUANTITY DISCOUNTS
// =========================================================

/**
 * Pojedynczy próg rabatu ilościowego.
 * Stosowany jest najwyższy osiągnięty próg ilościowy.
 */
export interface QuantityDiscount {
    minQuantity: number;                // Minimalny nakład wymagany do rabatu
    discount: number;                   // Rabat procentowy, np. 6 = 6%
}


// =========================================================
// ITEM SELECTOR
// =========================================================

/**
 * Wartość selektora może wskazywać pojedynczą wartość
 * lub zbiór dopuszczalnych wartości.
 */
export type SelectorValue = string | string[] | null;

/**
 * Deklaratywny selektor pozycji cennikowych.
 *
 * Poszczególne pola łączone są warunkiem AND.
 * Wartości wewnątrz tablicy łączone są warunkiem OR.
 * Brak pola oznacza brak ograniczenia.
 * Jawne null oznacza dopasowanie wartości null.
 */
export interface PricingItemSelector {
    code?: string | string[];
    category?: SelectorValue;
    group?: SelectorValue;
    subgroup?: SelectorValue;
    discountGroup?: SelectorValue;
    qtyDiscount?: boolean;
}

// =========================================================
// COMBINATION RULES
// =========================================================

/**
 * Sposób wyboru pozycji objętych rabatem kombinacyjnym.
 *
 * all:
 * Rabat obejmuje wszystkie pozycje spełniające selektor target.
 *
 * exceptHighest:
 * Rabat obejmuje wszystkie dopasowane pozycje poza najdroższą.
 *
 * lowest:
 * Rabat obejmuje wyłącznie najtańszą dopasowaną pozycję.
 */
export type CombinationMode = 'all' | 'exceptHighest' | 'lowest';

/**
 * Reguła rabatowa wynikająca z kombinacji wybranych uszlachetnień.
 * Silnik interpretuje selektory, a nie znaczenie nazw grup.
 */
export interface CombinationRule {
    id: string;
    name: string;

    trigger?: PricingItemSelector;
    target: PricingItemSelector;

    minItems?: number;
    mode: CombinationMode;

    discount: number;
    priority?: number;
}


// =========================================================
// MULTIPLIER RULES
// =========================================================

/**
 * Warunki kontekstowe aktywujące regułę cenową.
 * Wszystkie zdefiniowane warunki muszą zostać spełnione.
 */
export interface PricingContextSelector {
    stamp?: string | string[];
    highRelief?: boolean;
    elaborated?: boolean;
    gmi?: boolean;

    minQuantity?: number;
    maxQuantity?: number;

    minDiameter?: number;
    maxDiameter?: number;

    minRealizationNo?: number;
    maxRealizationNo?: number;
}

/**
 * Reguła mnożnika technologicznego.
 *
 * multiplier = 1.25 oznacza podwyższenie ceny o 25%.
 * multiplier = 0.75 oznacza obniżenie ceny o 25%.
 */
export interface MultiplierRule {
    id: string;                         // Unikalny identyfikator reguły
    name: string;                       // Nazwa reguły do prezentacji i audytu

    context: PricingContextSelector;    // Warunki aktywacji reguły
    target?: PricingItemSelector;       // Ograniczenie do określonych pozycji
    multiplier: number;                 // Wartość mnożnika

    priority?: number;                  // Kolejność wykonywania reguł
}


// =========================================================
// CALCULATION POLICY
// =========================================================

/**
 * Sposób kumulowania rabatów procentowych.
 *
 * additive:
 * Rabaty sumowane względem wspólnej podstawy.
 * 10% + 5% = 15%.
 *
 * sequential:
 * Rabaty naliczane kolejno od aktualnej wartości.
 * 10% + 5% = 14.5% efektywnego rabatu.
 */
export type DiscountMode = 'additive' | 'sequential';

/**
 * Sposób kumulowania mnożników technologicznych.
 *
 * additive:
 * Sumowanie odchyleń od wartości 1.
 * 1.25 i 1.25 = 1.50.
 *
 * sequential:
 * Przemnożenie kolejnych mnożników.
 * 1.25 i 1.25 = 1.5625.
 */
export type MultiplierMode = 'additive' | 'sequential';

/**
 * Polityka dokładności wartości wynikowych.
 * Nie określa dokładności obliczeń pośrednich.
 */
export interface PricingPrecision {
    setupPrice: number;                 // Liczba miejsc dziesiętnych ceny przygotowania
    unitPrice: number;                  // Liczba miejsc dziesiętnych ceny jednostkowej
    totalPrice: number;                 // Liczba miejsc dziesiętnych wartości zamówienia
    discount: number;                   // Liczba miejsc dziesiętnych wartości procentowych
}


// =========================================================
// PRICING CONFIGURATION
// =========================================================

/**
 * Polityka cenowa przekazywana do kalkulatora.
 * Definiuje sposób interpretacji danych cennikowych,
 * naliczania rabatów oraz mnożników technologicznych.
 */
export interface PricingConfig {
    sizeRanges: SizeRange[];             // Definicje rozmiarów cennikowych
    quantityDiscounts: QuantityDiscount[]; // Siatka rabatów ilościowych

    combinationRules?: CombinationRule[]; // Reguły kombinacyjne
    multipliers?: MultiplierRule[];      // Reguły mnożników technologicznych

    gmiDiscount: number;                // Rabat GMI w procentach

    discountMode: DiscountMode;         // Sposób kumulowania rabatów
    multiplierMode: MultiplierMode;     // Sposób kumulowania mnożników

    precision: PricingPrecision;        // Dokładność wartości wynikowych
}


// =========================================================
// PRICING RESULT ITEM
// =========================================================

/**
 * Wynik kalkulacji pojedynczej pozycji cennikowej.
 *
 * Płaska struktura przeznaczona do:
 * - prezentacji w tabeli,
 * - eksportu do Excela,
 * - serializacji JSON,
 * - audytu historycznych kalkulacji.
 *
 * Wszystkie ceny wyrażone są w walucie cennika.
 */
export interface PricingResultItem {
    id: number;
    ennoblingId: number;
    code: string;
    name: string;

    category: string | null;
    group: string | null;
    subgroup: string | null;
    discountGroup: string | null;

    qtyDiscount: boolean;

    // Stawka przygotowania zależna od numeru realizacji
    setupPrice: number;

    // Kolejne poziomy ceny jednostkowej
    unitPriceBase: number;
    unitPriceBeforeManualDiscount: number;
    unitPrice: number;

    // Zastosowane rabaty procentowe
    combinationDiscount: number;
    quantityDiscount: number;
    manualDiscount: number;
    gmiDiscount: number;
    totalDiscount: number;

    // Łączny mnożnik technologiczny ceny jednostkowej
    multiplier: number;

    // Kwotowa wartość rabatu na jedną sztukę
    unitDiscountValue: number;

    // Wartości dla całego nakładu
    productionPrice: number;
    totalPrice: number;

    // Identyfikatory zastosowanych reguł
    appliedRules: string[];
}


// =========================================================
// PRICING TOTALS
// =========================================================

/**
 * Zagregowane wartości wszystkich pozycji kalkulacji.
 * Wszystkie ceny wyrażone są w walucie cennika.
 */
export interface PricingTotals {
    designPrice: number;                    // Jednorazowa cena projektu
    setupPrice: number;                     // Suma kosztów przygotowania

    unitPriceBase: number;                  // Suma bazowych stawek jednostkowych
    unitPriceBeforeManualDiscount: number;  // Stawka przed ręcznym rabatem
    unitPrice: number;                      // Końcowa stawka jednostkowa

    productionPrice: number;                // unitPrice * quantity
    totalPrice: number;                     // designPrice + setupPrice + productionPrice

    unitDiscountValue: number;              // Wartość rabatu na jedną sztukę
    discountValue: number;                  // unitDiscountValue * quantity
}


// =========================================================
// PRICING FORM DATA
// =========================================================

/**
 * DTO wyjściowe przeznaczone bezpośrednio do formularza zamówienia.
 *
 * Nazewnictwo snake_case jest zgodne z polami encji ProductOrder.
 *
 * Ręczny rabat nie jest uwzględniony w unit_price,
 * ponieważ formularz przechowuje go osobno w unit_discount.
 */
export interface PricingFormData {
    price_list_id: number;              // ID zastosowanego cennika
    content_code: string;               // Kod wybranych uszlachetnień
    design_price: number;               // Cena projektu
    setup_price: number;                // Końcowa cena przygotowania
    unit_price: number;                 // Cena jednostkowa przed ręcznym rabatem
    unit_discount: number;              // Ręczny rabat procentowy
    conversion_rate: number;            // Kurs przeliczeniowy waluty
    is_gmi: 0 | 1;                      // Flaga zastosowania rabatu GMI
}


// =========================================================
// PRICING SNAPSHOT
// =========================================================

/**
 * Utrwalony wynik kalkulacji.
 *
 * Obiekt przeznaczony do serializacji JSON i zapisania
 * niezależnie od aktualnego stanu cennika.
 *
 * Nie zawiera funkcji, referencji do komponentów React
 * ani danych prezentacyjnych Configuratora.
 */
export interface PricingSnapshot {
    version: number;                    // Wersja struktury snapshotu
    context: PricingContext;            // Kontekst wykorzystany do kalkulacji

    size: PricingSize;                   // Wyznaczony rozmiar cennikowy
    contentCode: string;                // Kod konfiguracji

    discountMode: DiscountMode;         // Zastosowany sposób kumulowania rabatów
    multiplierMode: MultiplierMode;     // Zastosowany sposób kumulowania mnożników
    precision: PricingPrecision;        // Zastosowana polityka dokładności

    items: PricingResultItem[];         // Szczegółowe wyniki poszczególnych pozycji
    totals: PricingTotals;              // Zagregowany wynik kalkulacji
}


// =========================================================
// PRICING RESULT
// =========================================================

/**
 * Kompletny wynik działania usePricing.
 *
 * form:
 * Dane gotowe do przeniesienia do formularza zamówienia.
 *
 * snapshot:
 * Dane do prezentacji, analizy oraz utrwalenia w bazie.
 *
 * Przy valid = false wynik nie powinien być zapisywany.
 */
export interface PricingResult {
    valid: boolean;                     // Czy kalkulacja jest poprawna
    errors: string[];                   // Błędy uniemożliwiające zapis
    warnings: string[];                 // Ostrzeżenia nieblokujące zapisu

    form: PricingFormData;
    snapshot: PricingSnapshot;
}


// =========================================================
// PRICING OPTIONS
// =========================================================

/**
 * Kompletny kontrakt wejściowy funkcji usePricing.
 *
 * items   - co wyceniamy
 * context - w jakich warunkach wyceniamy
 * config  - według jakich zasad wyceniamy
 */
export interface PricingOptions {
    items: PricingItem[];
    config: PricingConfig;
    context: PricingContext;
}