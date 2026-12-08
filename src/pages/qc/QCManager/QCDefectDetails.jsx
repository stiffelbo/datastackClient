import React from "react";

import {
    Box,
    Stack,
    Paper,
    Typography,
    Chip,
    Divider,
    IconButton,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";

import QCDefectFiles from "./QCDefectFiles";

const approvalConfig = {
    pending: {
        label: "Oczekuje",
        color: "default",
    },
    approved: {
        label: "Zaakceptowana",
        color: "success",
    },
    partially_approved: {
        label: "Częściowo zaakceptowana",
        color: "warning",
    },
    rejected: {
        label: "Odrzucona",
        color: "error",
    },
};

const DetailValue = ({ label, value }) => (
    <Box>
        <Typography variant="caption" color="text.secondary">
            {label}
        </Typography>

        <Typography variant="body2" fontWeight={500}>
            {value ?? "—"}
        </Typography>
    </Box>
);

const QCDefectDetails = ({ manager }) => {
    const { activeRow: row, deactivate } = manager;

    if (!row) return null;

    const status = approvalConfig[row.approval_status]
        ?? approvalConfig.pending;

    return (
        <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2}>

                <Stack direction="row" alignItems="center" spacing={1}>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle1" fontWeight={600}>
                            Zgłoszenie #{row.id}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                            {row.defectNamePl ?? `Typ wady #${row.defect_type_id}`}
                        </Typography>
                    </Box>

                    <Chip
                        size="small"
                        label={status.label}
                        color={status.color}
                        variant="outlined"
                    />

                    <IconButton size="small" onClick={deactivate}>
                        <CloseIcon />
                    </IconButton>
                </Stack>

                <Divider />

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "repeat(2, 1fr)",
                            md: "repeat(4, 1fr)",
                        },
                        gap: 2,
                    }}
                >
                    <DetailValue label="Ilość zgłoszona" value={row.qty} />
                    <DetailValue label="Zaakceptowano" value={row.reviewed_qty} />
                    <DetailValue label="Data zgłoszenia" value={row.reported_at} />
                    <DetailValue label="Zgłaszający" value={row.reporterName} />

                    <DetailValue label="Proces" value={row.processName} />
                    <DetailValue label="Dział" value={row.structureName} />
                    <DetailValue label="Rozpatrzył" value={row.reviewerName} />
                    <DetailValue label="Data decyzji" value={row.reviewed_at} />
                </Box>

                {row.notes && (
                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Uwagi kontrolera
                        </Typography>

                        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                            {row.notes}
                        </Typography>
                    </Box>
                )}

                {row.review_notes && (
                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Uwagi do decyzji
                        </Typography>

                        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                            {row.review_notes}
                        </Typography>
                    </Box>
                )}

                <Divider />

                <QCDefectFiles manager={manager} />

            </Stack>
        </Paper>
    );
};

export default QCDefectDetails;