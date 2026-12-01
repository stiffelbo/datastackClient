import React from 'react';

import { Box, ButtonBase, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

import CheckIcon from '@mui/icons-material/Check';

export const resolveAccent = color => {
    return /^#[0-9a-f]{6}$/i.test(color ?? '') ? color : '#78909c';
};

// =========================================================
// DEFAULT CELL CONTENT
// =========================================================

export const DefaultCell = ({ item, selected, config }) => {
    return (
        <Typography sx={{ fontSize: config.fontSize ?? 12, fontWeight: selected ? 600 : 400 }}>
            {item.label}
        </Typography>
    );
};

// =========================================================
// CELL CONTAINER
// =========================================================

const CellContainer = ({ item, selected, disabled, onToggle, config, children }) => {
    const accent = resolveAccent(item.color);

    return (
        <ButtonBase
            disabled={disabled}
            onClick={onToggle}
            aria-pressed={selected}
            title={item.description || item.label}
            sx={{
                position: 'relative',
                display: 'flex',
                alignItems: 'stretch',
                flexDirection: 'column',
                boxSizing: 'border-box',
                width: config.width ?? '100%',
                minWidth: config.minWidth ?? 0,
                maxWidth: '100%',
                minHeight: config.height ?? 28,
                p: config.padding ?? 0.5,
                pr: 3,
                gap: config.gap ?? 0.25,
                border: '1px solid',
                borderLeft: `3px solid ${accent}`,
                borderColor: selected ? accent : 'divider',
                borderLeftColor: accent,
                borderRadius: 0.75,
                bgcolor: selected ? alpha(accent, 0.16) : 'background.paper',
                color: 'text.primary',
                textAlign: 'left',
                fontSize: config.fontSize ?? 12,

                '&:hover': {
                    bgcolor: alpha(accent, selected ? 0.24 : 0.06),
                    borderColor: accent,
                },

                '&.Mui-focusVisible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                },

                '&.Mui-disabled': {
                    opacity: 0.45,
                },
            }}
        >
            {selected && (
                <Box sx={{ position: 'absolute', top: 3, right: 3, display: 'flex', color: 'success.main' }}>
                    <CheckIcon sx={{ fontSize: 16 }} />
                </Box>
            )}

            {children}
        </ButtonBase>
    );
};

// =========================================================
// RENDER CELL
// =========================================================

export const renderCell = (renderer, props, renderers = {}) => {
    const Cell = renderers[renderer] ?? DefaultCell;

    return (
        <CellContainer {...props}>
            <Cell {...props} />
        </CellContainer>
    );
};