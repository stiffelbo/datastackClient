import React from "react";

import {
    Box,
    Stack,
    Button,
    Chip,
    Tooltip,
    IconButton,
    Divider,
    Badge,
    CircularProgress,
} from "@mui/material";

import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import FolderZipOutlinedIcon from "@mui/icons-material/FolderZipOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ForwardToInboxOutlinedIcon from "@mui/icons-material/ForwardToInboxOutlined";

const QCManagerToolbar = ({ manager }) => {
    const {
        rows,
        selectedRows,
        hasSelection,
        loading,
        openDialog,
        clearSelection,
        notify,
        notifying,
        notificationRequired,
    } = manager;

    const pendingCount = rows.filter(
        row => row.approval_status === "pending"
    ).length;

    const reportRows = hasSelection ? selectedRows : rows;

    const handleNotify = async () => {
        if (!notify || notifying) return;

        try {
            await notify();
        } catch {
            // Obsługa błędu przez useEntity.action().
        }
    };
    return (
        <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            sx={{ px: 1, py: 0.5 }}
        >
            <Chip
                size="small"
                label={`Zgłoszenia: ${rows.length}`}
                variant="outlined"
            />

            <Chip
                size="small"
                label={`Oczekujące: ${pendingCount}`}
                color={pendingCount > 0 ? "warning" : "default"}
                variant="outlined"
            />

            {hasSelection && (
                <Chip
                    size="small"
                    color="primary"
                    label={`Zaznaczono: ${selectedRows.length}`}
                    onDelete={clearSelection}
                />
            )}

            <Divider orientation="vertical" flexItem />

            <Button
                size="small"
                startIcon={<CollectionsOutlinedIcon />}
                disabled={reportRows.length === 0}
                onClick={() => openDialog("gallery", {
                    ids: reportRows.map(row => row.id),
                })}
            >
                Zdjęcia
            </Button>

            <Button
                size="small"
                startIcon={<ContentCopyOutlinedIcon />}
                disabled={reportRows.length === 0}
                onClick={() => openDialog("report", {
                    ids: reportRows.map(row => row.id),
                })}
            >
                Raport
            </Button>

            <Tooltip title="Pobierz zdjęcia">
                <span>
                    <IconButton
                        size="small"
                        onClick={() => manager.downloadContextFiles()}
                        disabled={loading || !rows.length}
                    >
                        <FolderZipOutlinedIcon />
                    </IconButton>
                </span>
            </Tooltip>

            <Tooltip title="Oznacz wady jako wysłane do klienta">
                <span>
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<SendOutlinedIcon />}
                        disabled={loading || !manager.canMarkSentToClient}
                        onClick={manager.markSentToClient}
                    >
                        Wysłano do klienta ({manager.rowsToSend.length})
                    </Button>
                </span>
            </Tooltip>

            <Box sx={{ flex: 1 }} />

            {/* NOTYFIKACJE */}

            {notify && notificationRequired && (
                <Tooltip
                    title={
                        notificationRequired
                            ? "Rejestr wad zawiera zmiany, o których nie powiadomiono odbiorców."
                            : "Wyślij aktualny raport kontroli jakości."
                    }
                >
                    <span>
                        <Badge
                            color="error"
                            variant="dot"
                            invisible={!notificationRequired}
                        >
                            <Button
                                size="small"
                                color={notificationRequired ? "warning" : "primary"}
                                variant={notificationRequired ? "contained" : "outlined"}
                                disableElevation
                                disabled={loading || notifying}
                                onClick={handleNotify}
                                startIcon={
                                    notifying
                                        ? <CircularProgress size={16} color="inherit" />
                                        : <ForwardToInboxOutlinedIcon />
                                }
                            >
                                {notifying
                                    ? "Wysyłanie..."
                                    : notificationRequired
                                        ? "Powiadom o zmianach"
                                        : "Powiadom"
                                }
                            </Button>
                        </Badge>
                    </span>
                </Tooltip>
            )}
        </Stack>
    );
};

export default QCManagerToolbar;