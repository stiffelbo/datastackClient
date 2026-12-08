import React, { useState } from "react";

import {
    Box,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    TextField,
    Button,
    Alert,
} from "@mui/material";

const QCDefectSplitForm = ({ manager }) => {
    const { rows, dialog, split, closeDialog } = manager;

    const row = rows.find(item => item.id === dialog.params.id);

    const [qty, setQty] = useState(1);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    if (!row) return null;

    const originalQty = Number(row.qty);
    const splitQty = Number(qty);
    const remainingQty = originalQty - splitQty;

    const valid = Number.isInteger(splitQty)
        && splitQty > 0
        && splitQty < originalQty
        && row.approval_status === "pending";

    const handleSubmit = async () => {
        if (!valid || !split) return;

        setSaving(true);
        setError(null);

        try {
            await split(row.id, splitQty);
            closeDialog();
        } catch (err) {
            setError(err.message ?? "Nie udało się podzielić zgłoszenia.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open fullWidth maxWidth="xs" onClose={saving ? undefined : closeDialog}>
            <DialogTitle>
                Podziel zgłoszenie #{row.id}
            </DialogTitle>

            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>

                    {error && <Alert severity="error">{error}</Alert>}

                    {row.approval_status !== "pending" && (
                        <Alert severity="warning">
                            Zgłoszenie zostało już rozpatrzone.
                        </Alert>
                    )}

                    <Typography variant="body2">
                        Ilość pierwotna: <strong>{originalQty}</strong>
                    </Typography>

                    <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Ilość wydzielana"
                        value={qty}
                        onChange={event => setQty(event.target.value)}
                        error={!valid}
                        slotProps={{
                            htmlInput: {
                                min: 1,
                                max: originalQty - 1,
                                step: 1,
                            },
                        }}
                    />

                    <Stack direction="row" spacing={1}>
                        <Box sx={{ flex: 1, p: 2, bgcolor: "action.hover", borderRadius: 1 }}>
                            <Typography variant="caption">
                                Pozostaje
                            </Typography>

                            <Typography variant="h5">
                                {remainingQty}
                            </Typography>
                        </Box>

                        <Box sx={{ flex: 1, p: 2, bgcolor: "action.selected", borderRadius: 1 }}>
                            <Typography variant="caption">
                                Nowe zgłoszenie
                            </Typography>

                            <Typography variant="h5">
                                {splitQty}
                            </Typography>
                        </Box>
                    </Stack>

                    <Alert severity="info">
                        Dokumentacja fotograficzna pozostanie przy pierwotnym zgłoszeniu.
                    </Alert>

                </Stack>
            </DialogContent>

            <DialogActions>
                <Button disabled={saving} onClick={closeDialog}>
                    Anuluj
                </Button>

                <Button
                    variant="contained"
                    disabled={!valid || saving || !split}
                    onClick={handleSubmit}
                >
                    Podziel
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default QCDefectSplitForm;