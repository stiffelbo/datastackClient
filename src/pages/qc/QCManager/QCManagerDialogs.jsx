import React from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";

import QCDefectGallery from "./QCDefectGallery";
import QCDefectReviewForm from "./QCDefectReviewForm";
import QCDefectSplitForm from "./QCDefectSplitForm";
import QCReportPreview from "./QCReportPreview";

const QCManagerDialogs = ({ manager }) => {
    const { dialog, closeDialog } = manager;

    if (!dialog) return null;

    switch (dialog.type) {
        case "gallery":
            return <QCDefectGallery manager={manager} />;

        case "review":
            return <QCDefectReviewForm manager={manager} />;

        case "split":
            return <QCDefectSplitForm manager={manager} />;

        case "report":
            return <QCReportPreview manager={manager} />;

        case "deleteFile":
            return (
                <Dialog open onClose={closeDialog}>
                    <DialogTitle>Usuń dokumentację</DialogTitle>

                    <DialogContent>
                        <Typography variant="body2">
                            Czy usunąć plik {dialog.params.fileName}?
                        </Typography>
                    </DialogContent>

                    <DialogActions>
                        <Button onClick={closeDialog}>Anuluj</Button>

                        <Button
                            color="error"
                            disabled={!manager.removeFile || manager.filesLoading}
                            onClick={async () => {
                                await manager.removeFile(
                                    dialog.params.id,
                                    dialog.params.fileName
                                );

                                closeDialog();
                            }}
                        >
                            Usuń
                        </Button>
                    </DialogActions>
                </Dialog>
            );

        case "send":
            return (
                <Dialog open onClose={closeDialog}>
                    <DialogTitle>Przekazanie raportu klientowi</DialogTitle>

                    <DialogContent>
                        <Typography variant="body2">
                            Oznaczyć {dialog.params.ids.length} zgłoszeń jako przekazane klientowi?
                        </Typography>
                    </DialogContent>

                    <DialogActions>
                        <Button onClick={closeDialog}>Anuluj</Button>

                        <Button
                            variant="contained"
                            disabled={!manager.markSentToClient || manager.loading}
                            onClick={async () => {
                                await manager.markSentToClient(dialog.params.ids);
                                closeDialog();
                            }}
                        >
                            Potwierdź
                        </Button>
                    </DialogActions>
                </Dialog>
            );

        default:
            return null;
    }
};

export default QCManagerDialogs;