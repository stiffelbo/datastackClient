import React from 'react';

import {
    Paper,
    Stack,
    Typography,
    TextField,
    MenuItem,
    FormControlLabel,
    Checkbox,
    Divider,
    Grid,
    IconButton,
    Tooltip,
} from '@mui/material';

import RestartAltIcon from '@mui/icons-material/RestartAlt';

const PricingContextForm = ({
    context = {},
    onChange,
    onReset,
    priceLists = [],
    stampOptions = [],
}) => {
    const numericFields = [
        { name: 'quantity', label: 'Nakład' },
        { name: 'diameter', label: 'Średnica [mm]' },
        { name: 'realizationNo', label: 'Nr realizacji' },
        { name: 'designPrice', label: 'Design' },
        { name: 'manualDiscount', label: 'Rabat %' },
        { name: 'conversionRate', label: 'Kurs waluty' },
    ];

    const booleanFields = [
        { name: 'highRelief', label: 'High relief' },
        { name: 'elaborated', label: 'Elaborated' },
        { name: 'gmi', label: 'GMI' },
    ];

    return (
        <Paper variant="outlined" sx={{ p: 1, height: '100%', boxSizing: 'border-box' }}>
            <Stack spacing={1}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="subtitle2">
                        Kontekst kalkulacji
                    </Typography>

                    <Tooltip title="Przywróć dane zamówienia">
                        <IconButton size="small" onClick={onReset}>
                            <RestartAltIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>

                <Divider />

                <TextField
                    select
                    fullWidth
                    size="small"
                    label="Cennik"
                    value={context?.priceListId || ''}
                    onChange={event => onChange('priceListId', event.target.value)}
                >
                    {priceLists.map(item => (
                        <MenuItem key={item.id} value={item.id}>
                            {item.name}
                        </MenuItem>
                    ))}
                </TextField>

                <Grid container spacing={1}>
                    {numericFields.map(field => (
                        <Grid key={field.name} size={6}>
                            <TextField
                                fullWidth
                                size="small"
                                type="number"
                                label={field.label}
                                value={context[field.name] ?? ''}
                                onChange={event => onChange(field.name, event.target.value)}
                            />
                        </Grid>
                    ))}

                    <Grid size={6}>
                        <TextField
                            select={stampOptions.length > 0}
                            fullWidth
                            size="small"
                            label="Stempel"
                            value={context.stamp ?? ''}
                            onChange={event => onChange('stamp', event.target.value)}
                        >
                            {stampOptions.map(option => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Waluta"
                            value={context.currency ?? ''}
                            slotProps={{ input: { readOnly: true } }}
                        />
                    </Grid>
                </Grid>

                <Stack spacing={0}>
                    {booleanFields.map(field => (
                        <FormControlLabel
                            key={field.name}
                            label={<Typography sx={{ fontSize: 12 }}>{field.label}</Typography>}
                            control={
                                <Checkbox
                                    size="small"
                                    checked={Boolean(context[field.name])}
                                    onChange={event => onChange(field.name, event.target.checked)}
                                />
                            }
                        />
                    ))}
                </Stack>

                <Typography variant="caption" color="text.secondary">
                    Parametry robocze kalkulacji. Zmiany nie są zapisywane w zamówieniu.
                </Typography>
            </Stack>
        </Paper>
    );
};

export default PricingContextForm;