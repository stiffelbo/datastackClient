import React, { useState } from "react";

import {
    Box,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
    FormControlLabel,
    Checkbox,
    Alert,
} from "@mui/material";

import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";

import { buildQCReport, getQCReportTitle } from "./utils/buildQCReport";
import { copyQCReport } from "./utils/copyQCReport";

const QCReportPreview = ({ manager }) => {
    const { rows, dialog, closeDialog, defectTypes = [], context } = manager;

    const ids = dialog.params.ids ?? [];
    const reportRows = rows.filter(row => ids.includes(row.id));

    const [language, setLanguage] = useState("en");
    const [title, setTitle] = useState(getQCReportTitle(context, language));
    const [includeNotes, setIncludeNotes] = useState(false);
    const [includeDecisions, setIncludeDecisions] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState(null);

    const report = buildQCReport({
        rows: reportRows,
        language,
        title: title || null,
        includeNotes,
        includeDecisions,
        defectTypes,
        context: context
    });

    const handleCopy = async () => {
        setError(null);
        setCopied(false);

        try {
            await copyQCReport(report);
            setCopied(true);
        } catch (err) {
            setError(err.message ?? "Nie udało się skopiować raportu.");
        }
    };

    return (
        <Dialog open fullWidth maxWidth="md" onClose={closeDialog}>
            <DialogTitle>
                Raport kontroli jakości
            </DialogTitle>

            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>

                    <Stack direction="row" spacing={1}>
                        <TextField
                            select
                            size="small"
                            label="Język"
                            value={language}
                            onChange={event => {
                                setLanguage(event.target.value);
                                setCopied(false);
                            }}
                            sx={{ minWidth: 140 }}
                        >
                            <MenuItem value="pl">Polski</MenuItem>
                            <MenuItem value="en">English</MenuItem>
                        </TextField>

                        <TextField
                            fullWidth
                            size="small"
                            label="Tytuł raportu"
                            placeholder={getQCReportTitle(context, language)}
                            value={title}
                            slotProps={{
                                inputLabel: { shrink: true },
                            }}
                            onChange={event => {
                                setTitle(event.target.value);
                                setCopied(false);
                            }}
                        />
                    </Stack>

                    <Stack direction="row" spacing={2}>
                        <FormControlLabel
                            label="Dołącz uwagi"
                            control={
                                <Checkbox
                                    checked={includeNotes}
                                    onChange={event => {
                                        setIncludeNotes(event.target.checked);
                                        setCopied(false);
                                    }}
                                />
                            }
                        />

                        <FormControlLabel
                            label="Dołącz decyzje"
                            control={
                                <Checkbox
                                    checked={includeDecisions}
                                    onChange={event => {
                                        setIncludeDecisions(event.target.checked);
                                        setCopied(false);
                                    }}
                                />
                            }
                        />
                    </Stack>

                    {error && <Alert severity="error">{error}</Alert>}

                    {copied && (
                        <Alert severity="success">
                            Raport został skopiowany do schowka.
                        </Alert>
                    )}

                    <Box
                        component="iframe"
                        title="Podgląd raportu QC"
                        sandbox=""
                        srcDoc={report.html}
                        sx={{
                            width: "100%",
                            minHeight: 350,
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 1,
                            bgcolor: "#fff",
                        }}
                    />

                </Stack>
            </DialogContent>

            <DialogActions>
                <Button onClick={closeDialog}>
                    Zamknij
                </Button>

                <Button
                    variant="contained"
                    startIcon={<ContentCopyOutlinedIcon />}
                    onClick={handleCopy}
                >
                    Kopiuj raport
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default QCReportPreview;