import React from 'react';

import {
    Box,
    Paper,
    Stack,
    Typography,
    IconButton,
    Tooltip,
    Divider,
    Button,
    Alert,
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';

const formatPrice = (value, precision = 2) => {
    if (value == null || !Number.isFinite(Number(value))) return '—';

    return Number(value).toFixed(precision);
};

const PricingItem = ({ item, onRemove }) => {
    const details = [
        { label: 'Setup', value: formatPrice(item.setupPrice) },
        { label: 'Bazowa', value: formatPrice(item.unitPriceBase, 4) },
        { label: 'Komb.', value: `${item.combinationDiscount}%` },
        { label: 'Ilość', value: `${item.quantityDiscount}%` },
        { label: 'Ręczny', value: `${item.manualDiscount}%` },
        { label: 'GMI', value: `${item.gmiDiscount}%` },
        { label: 'Mnożnik', value: `×${item.multiplier}` },
    ];

    return (
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 0.75, p: 0.5 }}>
            <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.25 }}>
                        {item.name}
                    </Typography>

                    <Typography sx={{ fontSize: 10, color: 'text.secondary', fontFamily: 'monospace' }}>
                        {item.code}
                    </Typography>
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

const SummaryRow = ({ label, value, strong = false }) => {
    return (
        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
            <Typography sx={{ fontSize: 12, color: strong ? 'text.primary' : 'text.secondary' }}>
                {label}
            </Typography>

            <Typography sx={{ fontSize: strong ? 14 : 12, fontWeight: strong ? 700 : 500, fontVariantNumeric: 'tabular-nums' }}>
                {value}
            </Typography>
        </Stack>
    );
};

const PricingItems = ({
    pricing,
    onRemove,
    onApply,
    maxListHeight = 220,
}) => {
    if (!pricing?.snapshot) return null;

    const { items, totals, context } = pricing.snapshot;
    const currency = context.currency;

    return (
        <Paper variant="outlined" sx={{ p: 1, height: '100%', boxSizing: 'border-box' }}>
            <Stack spacing={1}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="subtitle2">
                        Kalkulacja
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                        {items.length} poz. / {currency}
                    </Typography>
                </Stack>

                <Divider />

                {!pricing.valid && (
                    <Alert severity="warning" sx={{ py: 0 }}>
                        {pricing.errors.join(', ')}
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

                <Stack spacing={0.25}>
                    <SummaryRow label="Design" value={formatPrice(totals.designPrice)} />
                    <SummaryRow label="Setup" value={formatPrice(totals.setupPrice)} />
                    <SummaryRow label="Unit bazowa" value={formatPrice(totals.unitPriceBase, 4)} />
                    <SummaryRow label="Unit przed rabatem ręcznym" value={formatPrice(totals.unitPriceBeforeManualDiscount, 4)} />
                    <SummaryRow label="Rabat ręczny" value={`${context.manualDiscount}%`} />
                    <SummaryRow label="Unit końcowa" value={formatPrice(totals.unitPrice, 4)} strong />
                    <SummaryRow label="Nakład" value={context.quantity} />
                    <SummaryRow label="Wartość rabatów" value={formatPrice(totals.discountValue)} />

                    <Divider sx={{ my: 0.5 }} />

                    <SummaryRow label="Wartość zamówienia" value={`${formatPrice(totals.totalPrice)} ${currency}`} strong />
                </Stack>

                {onApply && (
                    <Button
                        fullWidth
                        size="small"
                        variant="outlined"
                        startIcon={<ContentCopyOutlinedIcon />}
                        disabled={!pricing.valid}
                        onClick={() => onApply(pricing)}
                    >
                        Przenieś do formularza
                    </Button>
                )}
            </Stack>
        </Paper>
    );
};

export default PricingItems;