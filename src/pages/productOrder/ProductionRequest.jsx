import React, { useEffect, useState } from "react";
import dayjs from "dayjs";

import {
    Box,
    Button,
    CircularProgress,
    Fade,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";

import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

const ProductionRequest = ({ id, value, allowed, reasons = [], onChange }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        setError(null);
        setLoading(false);
    }, [id]);

    const handleRequest = async () => {
        if (!id || value || loading || !allowed || !onChange) return;

        setLoading(true);
        setError(null);

        try {
            const requestedAt = dayjs().format("YYYY-MM-DD HH:mm:ss");
            const updated = await onChange(requestedAt);

            if (!updated) {
                throw new Error("Nie udało się zlecić produkcji.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Nie udało się zlecić produkcji."
            );
        } finally {
            setLoading(false);
        }
    };

    const renderTooltip = () => {
        if (allowed) {
            return "Zlecenie produkcji spowoduje wysłanie powiadomienia e-mail.";
        }

        return (
            <Box sx={{ py: 0.5 }}>
                <Typography variant="caption" fontWeight={600}>
                    Nie można zlecić produkcji
                </Typography>

                <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2 }}>
                    {reasons?.map((reason, index) => (
                        <li key={index}>{reason}</li>
                    ))}
                </Box>
            </Box>
        );
    };

    if (value) {
        return (
            <Fade in timeout={400}>
                <Box>
                    <Typography variant="caption" color="text.secondary">
                        Zlecono produkcję
                    </Typography>

                    <Stack direction="row" spacing={0.5} alignItems="center">
                        <CheckCircleOutlineIcon
                            color="success"
                            sx={{ fontSize: 16 }}
                        />

                        <Tooltip title={dayjs(value).format("DD.MM.YYYY HH:mm:ss")}>
                            <Typography variant="body2" fontWeight={600}>
                                {dayjs(value).format("DD.MM.YYYY")}
                            </Typography>
                        </Tooltip>
                    </Stack>
                </Box>
            </Fade>
        );
    }

    return (
        <Stack spacing={0.5} alignItems="flex-start">
            <Tooltip title={renderTooltip()} arrow>
                <span>
                    <Button
                        size="small"
                        variant="outlined"
                        color="success"
                        disabled={!id || !allowed || loading || !onChange}
                        onClick={handleRequest}
                        startIcon={
                            loading
                                ? <CircularProgress size={14} color="inherit" />
                                : <SendOutlinedIcon />
                        }
                        sx={{
                            textTransform: "none",
                            fontSize: 12,
                            py: 0.3,
                            transition: "all 0.2s ease",
                            "&:hover .MuiButton-startIcon": {
                                transform: "translateX(3px)",
                            },
                            "& .MuiButton-startIcon": {
                                transition: "transform 0.2s ease",
                            },
                        }}
                    >
                        {loading ? "Zlecanie..." : "Zleć produkcję"}
                    </Button>
                </span>
            </Tooltip>

            {error && (
                <Typography variant="caption" color="error">
                    {error}
                </Typography>
            )}
        </Stack>
    );
};

export default ProductionRequest;