import React from "react";

import {
    Alert,
    Box,
    Stack,
    Typography,
    Chip,
    IconButton,
    Divider,
    Avatar,
    Tooltip,
} from "@mui/material";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import TollOutlinedIcon from "@mui/icons-material/TollOutlined";

const ProductOrderTaskInfo = ({
    data,
    onRemove = null,
    showDelete = true,
    sx = {},
    children = null,
    onMoveDown,
    onMoveUp,
    disableMoveDown,
    disableMoveUp,
    isList = false,
}) => {
    if (!data) return null;

    if (!data.id) {
        return (
            <Alert severity="error" variant="outlined" sx={sx}>
                Brak danych zlecenia produkcyjnego.
            </Alert>
        );
    }

    return (
        <Box
            sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                bgcolor: "background.paper",
                p: 1.5,
                ...sx,
            }}
        >
            <Stack spacing={1.5}>

                {/* Nagłówek zlecenia */}
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                >
                    <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1}
                        useFlexGap
                        flexWrap="wrap"
                    >
                        <Typography variant="subtitle2" fontWeight={700}>
                            {data.key ?? `PO #${data.id}`}
                        </Typography>

                        <Chip
                            size="small"
                            variant="outlined"
                            label={`PO: ${data.id}`}
                        />

                        <Chip
                            size="small"
                            variant="outlined"
                            color={data.isActive ? "success" : "default"}
                            label={data.isActive ? "Aktywne" : "Zamknięte"}
                        />
                    </Stack>

                    {isList && (
                        <Stack direction="row" sx={{ flexShrink: 0 }}>
                            <IconButton
                                size="small"
                                onClick={onMoveUp}
                                disabled={disableMoveUp}
                                title="Przesuń wyżej"
                            >
                                <KeyboardArrowUpIcon fontSize="small" />
                            </IconButton>

                            <IconButton
                                size="small"
                                onClick={onMoveDown}
                                disabled={disableMoveDown}
                                title="Przesuń niżej"
                            >
                                <KeyboardArrowDownIcon fontSize="small" />
                            </IconButton>

                            {showDelete && onRemove && (
                                <IconButton
                                    size="small"
                                    color="error"
                                    title="Usuń z listy"
                                    onClick={() => onRemove(data)}
                                >
                                    <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                            )}
                        </Stack>
                    )}
                </Stack>

                {/* Dane produktu */}
                <Stack direction="row" spacing={2} alignItems="flex-start">
                    <Tooltip title={data.name ?? ""}>
                        <Avatar
                            variant="rounded"
                            src={
                                typeof data.profileUrl === "string"
                                    ? data.profileUrl
                                    : undefined
                            }
                            sx={{
                                width: 90,
                                height: 90,
                                bgcolor: "action.hover",
                                color: "text.secondary",
                                border: "1px solid",
                                borderColor: "divider",
                                flexShrink: 0,
                                "& img": {
                                    objectFit: "contain",
                                },
                            }}
                        >
                            <TollOutlinedIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                    </Tooltip>

                    <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant="body2"
                            fontWeight={600}
                            sx={{ overflowWrap: "anywhere" }}
                        >
                            {data.name ?? "Brak nazwy produktu"}
                        </Typography>

                        <Stack
                            direction="row"
                            spacing={0.5}
                            useFlexGap
                            flexWrap="wrap"
                        >
                            {data.productGroup && (
                                <Chip
                                    size="small"
                                    label={data.productGroup}
                                />
                            )}

                            {data.contentCode && (
                                <Chip
                                    size="small"
                                    variant="outlined"
                                    label={data.contentCode}
                                />
                            )}

                            {data.coinCode && (
                                <Chip
                                    size="small"
                                    variant="outlined"
                                    label={data.coinCode}
                                />
                            )}
                        </Stack>

                        <Stack
                            direction="row"
                            spacing={2}
                            useFlexGap
                            flexWrap="wrap"
                        >
                            <Typography variant="caption" color="text.secondary">
                                Produkt: <b>{data.productId ?? "—"}</b>
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                                Realizacja: <b>{data.realizationNo ?? "—"}</b>
                            </Typography>
                        </Stack>
                    </Stack>
                </Stack>

                {/* Parametry zlecenia */}
                <Stack
                    direction="row"
                    spacing={3}
                    sx={{
                        bgcolor: "action.hover",
                        borderRadius: 1,
                        px: 1.5,
                        py: 1,
                    }}
                >
                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Ilość zamówiona
                        </Typography>

                        <Typography variant="h6" fontWeight={700}>
                            {data.qtyToDo ?? "—"}
                            <Typography
                                component="span"
                                variant="caption"
                                color="text.secondary"
                                sx={{ ml: 0.5 }}
                            >
                                szt.
                            </Typography>
                        </Typography>
                    </Box>

                    <Divider orientation="vertical" flexItem />

                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Termin realizacji
                        </Typography>

                        <Typography variant="body2" fontWeight={600}>
                            {data.deadline ?? "—"}
                        </Typography>
                    </Box>
                </Stack>

                {/* Wspólne inputy raportowania */}
                {children && (
                    <>
                        <Divider />
                        {children}
                    </>
                )}
            </Stack>
        </Box>
    );
};

export default ProductOrderTaskInfo;