import React from 'react';
import { Box, Stack, Typography } from '@mui/material';

const formatPrice = value => {
    if (value == null || value === '' || !Number.isFinite(Number(value))) return '—';

    return Number(value).toFixed(2);
};

const PricingConfiguratorItem = ({ item, selected, config }) => {
    const data = item.data ?? {};

    console.log(item);

    const fontSize = config.fontSize ?? 11;
    const secondaryFontSize = config.secondaryFontSize ?? 10;

    const prices = [
        { label: 'Setup', value: data.setup_price },
        { label: 'Reorder', value: data.reorder_price },
        { label: 'S', value: data.unit_price_s },
        { label: 'M', value: data.unit_price_m },
        { label: 'L', value: data.unit_price_l },
        { label: 'XL', value: data.unit_price_xl },
    ];

    const hasPrices = prices.some(price => Number(price.value) > 0);

    return (
        <Box sx={{ width: '100%', minWidth: 0 }}>
            <Stack direction="row" spacing={0.75} alignItems="baseline">
                <Typography sx={{ flex: 1, fontSize, fontWeight: selected ? 700 : 500, lineHeight: 1.25, overflowWrap: 'anywhere' }}>
                    {item.group} - {item.label}
                </Typography>

                <Typography color="text.secondary" sx={{ fontSize: secondaryFontSize, fontFamily: 'monospace' }}>
                    {item.code}
                </Typography>
            </Stack>

            {hasPrices ? (
                <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                    {prices.map(price => (
                        <Typography key={price.label} component="span" sx={{ fontSize: secondaryFontSize, lineHeight: 1.2, whiteSpace: 'nowrap', color: Number(price.value) > 0 ? 'text.secondary' : 'text.disabled' }}>
                            {price.label}: <Box component="span" sx={{ fontWeight: 600 }}>{formatPrice(price.value)}</Box>
                        </Typography>
                    ))}
                </Stack>
            ) : (
                <Typography sx={{ fontSize: secondaryFontSize, color: 'warning.main', lineHeight: 1.2 }}>
                    Brak dodatnich stawek
                </Typography>
            )}
        </Box>
    );
};

export default PricingConfiguratorItem;