import React, { useState } from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stack,
    TextField,
    MenuItem,
    Button,
    Alert,
} from "@mui/material";

const QCDefectReviewForm = ({ manager }) => {
    const { dialog, rows, closeDialog, review } = manager;

    const ids = dialog.params.ids ?? [];
    const reviewRows = rows.filter(row => ids.includes(row.id));
    const singleRow = reviewRows.length === 1 ? reviewRows[0] : null;

    const [status, setStatus] = useState("approved");
    const [authority, setAuthority] = useState("internal");
    const [qty, setQty] = useState(singleRow?.qty ?? "");
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const isPartial = status === "partially_approved";

    const valid = reviewRows.length > 0 && (
        !isPartial || (
            singleRow
            && Number.isInteger(Number(qty))
            && Number(qty) > 0
            && Number(qty) < Number(singleRow.qty)
        )
    );

    const handleSubmit = async () => {
        if (!valid || !review) return;

        setSaving(true);
        setError(null);

        try {
            const decisions = reviewRows.map(row => ({
                id: row.id,
                approval_status: status,
                approval_authority: authority,
                reviewed_qty: status === "rejected"
                    ? 0
                    : isPartial
                        ? Number(qty)
                        : Number(row.qty),
                review_notes: notes || null,
            }));

            await review(decisions);
            closeDialog();
        } catch (err) {
            setError(err.message ?? "Nie udało się zapisać decyzji.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open fullWidth maxWidth="sm" onClose={saving ? undefined : closeDialog}>
            <DialogTitle>
                Decyzja jakościowa ({reviewRows.length})
            </DialogTitle>

            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>

                    {error && <Alert severity="error">{error}</Alert>}

                    <TextField
                        select
                        fullWidth
                        size="small"
                        label="Decyzja"
                        value={status}
                        onChange={event => setStatus(event.target.value)}
                    >
                        <MenuItem value="approved">
                            Zaakceptowana
                        </MenuItem>

                        {singleRow && Number(singleRow.qty) > 1 && (
                            <MenuItem value="partially_approved">
                                Częściowo zaakceptowana
                            </MenuItem>
                        )}

                        <MenuItem value="rejected">
                            Odrzucona
                        </MenuItem>
                    </TextField>

                    <TextField
                        select
                        fullWidth
                        size="small"
                        label="Organ decyzyjny"
                        value={authority}
                        onChange={event => setAuthority(event.target.value)}
                    >
                        <MenuItem value="internal">Wewnętrzny</MenuItem>
                        <MenuItem value="client">Klient</MenuItem>
                    </TextField>

                    {isPartial && singleRow && (
                        <TextField
                            fullWidth
                            size="small"
                            type="number"
                            label="Ilość zaakceptowana"
                            value={qty}
                            onChange={event => setQty(event.target.value)}
                            error={!valid}
                            helperText={`Ilość zgłoszona: ${singleRow.qty}`}
                            slotProps={{
                                htmlInput: {
                                    min: 1,
                                    max: Number(singleRow.qty) - 1,
                                    step: 1,
                                },
                            }}
                        />
                    )}

                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        label="Uwagi do decyzji"
                        value={notes}
                        onChange={event => setNotes(event.target.value)}
                    />

                </Stack>
            </DialogContent>

            <DialogActions>
                <Button disabled={saving} onClick={closeDialog}>
                    Anuluj
                </Button>

                <Button
                    variant="contained"
                    disabled={!valid || saving || !review}
                    onClick={handleSubmit}
                >
                    Zapisz decyzję
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default QCDefectReviewForm;