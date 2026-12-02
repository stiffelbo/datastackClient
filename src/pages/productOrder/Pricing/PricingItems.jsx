import React from 'react';

import {
    Box,
    Button,
    Paper,
    Stack,
    Typography,
    IconButton,
    Tooltip,
    Divider,
    Alert,
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';

// =========================================================
// UTILS
// =========================================================

const formatPrice = (value, precision = 2) => {
    if (value == null || !Number.isFinite(Number(value))) return '—';

    return Number(value).toFixed(precision);
};


// =========================================================
// PRICING ITEM
// =========================================================

const PricingItem = ({ item, onRemove }) => {

    const details = [
        { label: 'Setup', value: formatPrice(item.setupPrice) },
        { label: 'Reorder', value: formatPrice(item.reorderPrice) },
        { label: 'Bazowa', value: formatPrice(item.unitPriceBase, 4) },
    ];

    if (item.qtyDiscount) {
        if (item.combinationDiscount > 0) details.push({ label: 'Komb. unit', value: `${item.combinationDiscount}%` });
        if (item.setupDiscount > 0) details.push({ label: 'Komb. setup', value: `${item.setupDiscount}%` });
        if (item.quantityDiscount > 0) details.push({ label: 'Ilość', value: `${item.quantityDiscount}%` });
        if (item.manualDiscount > 0) details.push({ label: 'Ręczny', value: `${item.manualDiscount}%` });
        if (item.gmiDiscount > 0) details.push({ label: 'GMI', value: `${item.gmiDiscount}%` });
        if (item.totalDiscount > 0) details.push({ label: 'Rabat łącznie', value: `${item.totalDiscount}%` });
    }

    if (item.multiplier !== 1) details.push({ label: 'Mnożnik', value: `×${item.multiplier}` });

    return (
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 0.75, p: 0.5 }}>
            <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.25 }}>
                        {item.name}
                    </Typography>

                    <Stack direction="row" spacing={0.75} alignItems="center">
                        <Typography sx={{ fontSize: 10, color: 'text.secondary', fontFamily: 'monospace' }}>
                            {item.code}
                        </Typography>

                        {!item.qtyDiscount && (
                            <Typography sx={{ fontSize: 10, color: 'warning.main' }}>
                                Bez rabatu
                            </Typography>
                        )}
                    </Stack>
                </Box>

                <Typography sx={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {formatPrice(item.unitPrice, 4)}
                </Typography>

                {onRemove && (
                    <Tooltip title="Usuń z konfiguracji">
                        <IconButton size="small" onClick={() => onRemove(item.id)} sx={{ p: 0.25 }}>
                            <CloseIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                    </Tooltip>
                )}
            </Stack>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1, rowGap: 0.25, mt: 0.25 }}>
                {details.map(detail => (
                    <Stack key={detail.label} direction="row" spacing={0.5}>
                        <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>
                            {detail.label}
                        </Typography>

                        <Typography sx={{ fontSize: 10, fontWeight: 600 }}>
                            {detail.value}
                        </Typography>
                    </Stack>
                ))}
            </Box>
        </Box>
    );
};


// =========================================================
// SUMMARY ROW
// =========================================================
const SummaryRow = ({ label, field, value, strValue = false, onCopy, precision = 2, suffix = '', strong = false, disabled = false }) => {

    const copyable = Boolean(field && onCopy);

    const available = strValue
        ? typeof value === 'string' && value.trim() !== ''
        : value != null && value !== '' && Number.isFinite(Number(value));

    const displayValue = available
        ? strValue ? value : formatPrice(value, precision)
        : '—';

    return (
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minHeight: 24 }}>
            <Typography sx={{ flex: 1, fontSize: 12, color: strong ? 'text.primary' : 'text.secondary' }}>
                {label}
            </Typography>

            <Typography sx={{
                fontSize: strong ? 14 : 12,
                fontWeight: strong || copyable ? 700 : 500,
                fontVariantNumeric: 'tabular-nums',
                color: available ? 'text.primary' : 'text.disabled',
                minWidth: 0,
                overflowWrap: 'anywhere',
            }}>
                {displayValue}{available ? suffix : ''}
            </Typography>

            <Box sx={{ width: 26, flexShrink: 0 }}>
                {copyable && (
                    <Tooltip title={`Przenieś do formularza: ${label}`}>
                        <span>
                            <IconButton
                                size="small"
                                color="primary"
                                disabled={disabled || !available}
                                onClick={() => onCopy({ field, value })}
                                sx={{ p: 0.5 }}
                            >
                                <ContentCopyOutlinedIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                        </span>
                    </Tooltip>
                )}
            </Box>
        </Stack>
    );
};


// =========================================================
// PRICING SUMMARY
// =========================================================

const PricingSummary = ({ pricing, onCopy, disabled = false }) => {

    const { items, totals, context, contentCode } = pricing.snapshot;
    const currency = context.currency;
    const copyDisabled = disabled || !pricing.valid || !items.length;

    return (
        <Stack spacing={0.25}>

            <SummaryRow label="Kod" field="content_code" value={contentCode} strValue={true} onCopy={onCopy} disabled={copyDisabled} />
            {/* Setup / Reorder */}

            <SummaryRow label="Setup" field="setup_price" value={totals.setup} onCopy={onCopy} disabled={copyDisabled} />
            <SummaryRow label="Reorder" field="setup_price" value={totals.reorder} onCopy={onCopy} disabled={copyDisabled} />

            <Divider sx={{ my: 0.5 }} />

            {/* Unit variants */}

            <SummaryRow label="Unit" field="unit_price" value={totals.unit} precision={4} onCopy={onCopy} disabled={copyDisabled} strong />
            <SummaryRow label="Unit Setup" field="unit_price" value={totals.unitSetup} precision={4} onCopy={onCopy} disabled={copyDisabled} />
            <SummaryRow label="Unit Reorder" field="unit_price" value={totals.unitReorder} precision={4} onCopy={onCopy} disabled={copyDisabled} />

            <Divider sx={{ my: 0.5 }} />

            {/* Context and discounts */}

            <SummaryRow label="Unit bazowa" value={totals.unitBase} precision={4} />
            <SummaryRow label="Rabat ręczny" value={context.manualDiscount} suffix="%" />
            <SummaryRow label="Nakład" value={context.quantity} precision={0} />
            <SummaryRow label="Ilość fakturowana" value={context.quantityInvoiced} precision={0} />
            <SummaryRow label="Wartość rabatów unit" value={totals.discountValue} suffix={` ${currency}`} />

            <Divider sx={{ my: 0.5 }} />

            {/* Order values */}

            <SummaryRow label="Design" value={totals.designPrice} suffix={` ${currency}`} />
            <SummaryRow label="Wartość produkcji" value={totals.productionValue} suffix={` ${currency}`} />
            <SummaryRow label="Wartość z setupem" value={totals.setupValue} suffix={` ${currency}`} strong />
            <SummaryRow label="Wartość z reorderem" value={totals.reorderValue} suffix={` ${currency}`} strong />

        </Stack>
    );
};


// =========================================================
// PRICING ITEMS
// =========================================================

const PricingItems = ({ pricing, onRemove, onCopy, disabled = false, maxListHeight = 220 }) => {

    if (!pricing?.snapshot) return null;

    const { items, context, size } = pricing.snapshot;

    const saveDisabled = disabled || !pricing.valid || !items.length || !onCopy;

    const handleSave = () => {
        if (saveDisabled) return;

        onCopy({
            field: 'pricing',
            value: JSON.stringify(pricing.snapshot.items),
        });
    };

    return (
        <Paper variant="outlined" sx={{ p: 1, height: '100%', boxSizing: 'border-box' }}>
            <Stack spacing={1}>

                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="subtitle2">
                        Kalkulacja
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                        {items.length} poz. / {size ?? '—'} / {context.currency}
                    </Typography>
                </Stack>

                <Divider />

                {!pricing.valid && (
                    <Alert severity="warning" sx={{ py: 0 }}>
                        {pricing.errors.join(', ')}
                    </Alert>
                )}

                {pricing.valid && pricing.warnings?.length > 0 && (
                    <Alert severity="info" sx={{ py: 0 }}>
                        {pricing.warnings.join(', ')}
                    </Alert>
                )}

                <Stack spacing={0.5} sx={{ maxHeight: maxListHeight, overflowY: 'auto' }}>
                    {items.map(item => (
                        <PricingItem key={item.id} item={item} onRemove={onRemove} />
                    ))}

                    {!items.length && (
                        <Typography variant="caption" color="text.secondary">
                            Brak wybranych pozycji.
                        </Typography>
                    )}
                </Stack>

                <Divider />

                <PricingSummary pricing={pricing} onCopy={onCopy} disabled={disabled} />

                <Divider />

                <Button
                    fullWidth
                    size="small"
                    variant="outlined"
                    startIcon={<SaveOutlinedIcon />}
                    disabled={saveDisabled}
                    onClick={handleSave}
                >
                    Zapisz konfigurację
                </Button>

            </Stack>
        </Paper>
    );
};

export default PricingItems;