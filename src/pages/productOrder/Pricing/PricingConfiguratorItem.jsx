import React from 'react';

import { Box, Stack, Typography } from '@mui/material';

const formatPrice = value => {
    if (value == null || value === '' || !Number.isFinite(Number(value))) return '—';

    return Number(value).toFixed(2);
};

const PricingConfiguratorItem = ({ item, selected, config }) => {
    const data = item.data ?? {};

    const fontSize = config.fontSize ?? 11;
    const secondaryFontSize = config.secondaryFontSize ?? 10;

    return (
        <>
            <Stack direction="row" spacing={0.75} alignItems="baseline">
                <Typography sx={{ flex: 1, fontSize, fontWeight: selected ? 700 : 500, lineHeight: 1.25, overflowWrap: 'anywhere' }}>
                    {item.label}
                </Typography>

                <Typography color="text.secondary" sx={{ fontSize: secondaryFontSize, fontFamily: 'monospace' }}>
                    {item.code}
                </Typography>
            </Stack>
        </>
    );
};

export default PricingConfiguratorItem;