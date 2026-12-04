import React, { useState, useEffect } from "react";

import {
    Autocomplete,
    TextField,
    CircularProgress,
    Box,
    Stack,
    Typography,
    Chip,
    IconButton,
} from "@mui/material";

import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";

import http from "../../http";
import { mapProductOrderToDto } from "./dto/jiraTaskDto";

const ProductOrderTaskLookup = ({
    endpoint = "/product_order/search.php",
    recentTasksEndpoint = "/jira_issue_user_logs/getRecentTasks.php",
    onAdd,
    sx = {},
}) => {
    const [query, setQuery] = useState("");
    const [options, setOptions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        if (query.trim().length < 2) {
            setOptions([]);
            setLoading(false);
            setError(null);
            return;
        }

        const timer = setTimeout(async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await http.get(`${endpoint}?search=${query.trim()}`);

                if (cancelled) return;

                setOptions(
                    Array.isArray(response.data)
                        ? response.data
                        : []
                );
            } catch (e) {
                if (cancelled) return;

                setOptions([]);
                setError("Nie udało się pobrać zleceń.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 350);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query, endpoint]);

    const handleSelect = (_, value) => {
        if (!value) return;

        onAdd?.(value);

        setQuery("");
        setOptions([]);
    };

    return (
        <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={sx}
        >
            <Autocomplete
                fullWidth
                size="small"
                options={options}
                value={selected}
                inputValue={query}
                loading={loading}
                filterOptions={(options) => options}
                isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                }
                getOptionLabel={(option) =>
                    option.label ??
                    option.design ??
                    String(option.id)
                }
                onChange={handleSelect}
                onInputChange={(_, value, reason) => {
                    if (reason === "input" || reason === "clear") {
                        setQuery(value);
                        setSelected(null);
                    }
                }}
                noOptionsText={
                    query.length < 2
                        ? "Wprowadź minimum 2 znaki"
                        : "Brak zleceń"
                }
                loadingText="Wyszukiwanie zleceń..."
                renderInput={(params) => (
                    <TextField
                        {...params}
                        label="Szukaj aktywne po id, design, nr produkcyjny..."
                        placeholder="Numer zlecenia, produkt, projekt..."
                        error={Boolean(error)}
                        helperText={error}
                        InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                                <>
                                    {loading && (
                                        <CircularProgress size={18} />
                                    )}
                                    {params.InputProps.endAdornment}
                                </>
                            ),
                        }}
                    />
                )}
                renderOption={(props, option) => {
                    const { key, ...otherProps } = props;

                    return (
                        <Box
                            component="li"
                            key={option.id}
                            {...otherProps}
                        >
                            <Stack spacing={0.5} width="100%">
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                    flexWrap="wrap"
                                >
                                    <Typography
                                        variant="subtitle2"
                                        fontWeight={700}
                                    >
                                        {option.order_number}
                                    </Typography>

                                    <Chip
                                        size="small"
                                        label={`ID: ${option.id}`}
                                        variant="outlined"
                                    />

                                    <Chip
                                        size="small"
                                        label={`Realizacja: ${option.realization_no}`}
                                        variant="outlined"
                                    />

                                    <Chip
                                        size="small"
                                        label={`${option.qty_ordered ?? 0} szt.`}
                                        color="primary"
                                        variant="outlined"
                                    />
                                </Stack>

                                <Typography variant="body2">
                                    {option.design}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    {[
                                        option.productType,
                                        option.content_code,
                                        option.coinCode,
                                    ].filter(Boolean).join(" · ")}
                                </Typography>
                            </Stack>
                        </Box>
                    );
                }}
            />
        </Stack>
    );
};

export default ProductOrderTaskLookup;