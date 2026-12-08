import React from "react";

import {
    Box,
    Stack,
    Button,
    Chip,
    Tooltip,
    IconButton,
    Divider,
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import FolderZipOutlinedIcon from "@mui/icons-material/FolderZipOutlined";
import CallSplitOutlinedIcon from "@mui/icons-material/CallSplitOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";

const QCManagerToolbar = ({ manager }) => {
    const {
        rows,
        selectedRows,
        hasSelection,
        loading,
        openDialog,
        refresh,
        clearSelection,
    } = manager;

    const pendingCount = rows.filter(
        row => row.approval_status === "pending"
    ).length;

    const reportRows = hasSelection ? selectedRows : rows;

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
                startIcon={<FactCheckOutlinedIcon />}
                disabled={!hasSelection || loading}
                onClick={() => openDialog("review", {
                    ids: selectedRows.map(row => row.id),
                })}
            >
                Akceptacja
            </Button>

            <Button
                size="small"
                startIcon={<CallSplitOutlinedIcon />}
                disabled={selectedRows.length !== 1 || loading}
                onClick={() => openDialog("split", {
                    id: selectedRows[0].id,
                })}
            >
                Podziel
            </Button>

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

            <Button
                size="small"
                startIcon={<FolderZipOutlinedIcon />}
                disabled={!manager.downloadFiles || !reportRows.length}
                onClick={() => manager.downloadFiles(
                    reportRows.map(row => row.id)
                )}
            >
                ZIP
            </Button>

            <Button
                size="small"
                startIcon={<SendOutlinedIcon />}
                disabled={!manager.markSentToClient || !hasSelection}
                onClick={() => openDialog("send", {
                    ids: selectedRows.map(row => row.id),
                })}
            >
                Wysłano do klienta
            </Button>

            <Box sx={{ flex: 1 }} />
        </Stack>
    );
};

export default QCManagerToolbar;