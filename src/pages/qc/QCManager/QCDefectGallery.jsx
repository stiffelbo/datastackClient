import React, { useEffect, useState } from "react";

import {
    Box,
    Stack,
    Dialog,
    Typography,
    IconButton,
    CircularProgress,
    Alert,
    Tooltip,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

const QCDefectGallery = ({ manager, canEdit = false }) => {
    const {
        dialog,
        galleryFiles,
        filesLoading,
        filesError,
        closeDialog,
        downloadFile,
        removeFile,
    } = manager;

    const [deleting, setDeleting] = useState(false);

    const open = dialog?.type === "gallery";
    const initialIndex = dialog?.params?.index ?? 0;

    const [index, setIndex] = useState(initialIndex);

    const count = galleryFiles.length;

    const currentIndex = count
        ? Math.max(0, Math.min(index, count - 1))
        : 0;

    const file = galleryFiles[currentIndex] ?? null;

    useEffect(() => {
        if (open) {
            setIndex(initialIndex);
        }
    }, [open, initialIndex]);

    const prev = () => {
        if (count) {
            setIndex((currentIndex - 1 + count) % count);
        }
    };

    const next = () => {
        if (count) {
            setIndex((currentIndex + 1) % count);
        }
    };

    const handleDelete = async () => {
        if (!file || deleting || !canEdit) return;

        if (!window.confirm(`Czy na pewno chcesz usunąć zdjęcie?\n\n${file.fileName}`)) {
            return;
        }

        setDeleting(true);

        try {
            await removeFile(file.defectId, file.fileName);

            setIndex(Math.max(0, Math.min(currentIndex, count - 2)));
        } catch (error) {
            console.error("QC delete file:", error);
        } finally {
            setDeleting(false);
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            prev();
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            next();
        }
    };

    return (
        <Dialog
            open={open}
            onClose={closeDialog}
            onKeyDown={handleKeyDown}
            fullScreen
            slotProps={{
                paper: {
                    sx: {
                        bgcolor: "#15171b",
                        color: "#fff",
                    },
                },
            }}
        >
            <Stack
                sx={{
                    height: "100%",
                    minHeight: 0,
                    overflow: "hidden",
                }}
            >
                {/* HEADER */}

                <Stack
                    direction="row"
                    alignItems="center"
                    spacing={2}
                    sx={{ p: 2 }}
                >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant="caption"
                            color="grey.400"
                            noWrap
                            component="div"
                        >
                            {file?.fileName}
                        </Typography>
                    </Box>

                    <Typography variant="body2">
                        {count ? currentIndex + 1 : 0} / {count}
                    </Typography>

                    <Tooltip title="Pobierz zdjęcie">
                        <span>
                            <IconButton
                                color="inherit"
                                disabled={!file}
                                onClick={() => downloadFile(file)}
                            >
                                <DownloadOutlinedIcon />
                            </IconButton>
                        </span>
                    </Tooltip>

                    {canEdit && (
                        <Tooltip title="Usuń zdjęcie">
                            <span>
                                <IconButton
                                    color="error"
                                    disabled={!file || filesLoading || deleting}
                                    onClick={handleDelete}
                                >
                                    {deleting
                                        ? <CircularProgress size={24} color="inherit" />
                                        : <DeleteOutlineIcon />
                                    }
                                </IconButton>
                            </span>
                        </Tooltip>
                    )}

                    <IconButton
                        color="inherit"
                        onClick={closeDialog}
                    >
                        <CloseIcon />
                    </IconButton>
                </Stack>

                {/* IMAGE */}

                <Stack
                    direction="row"
                    alignItems="center"
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        minWidth: 0,
                        px: 1,
                    }}
                >
                    <IconButton
                        color="inherit"
                        disabled={count < 2}
                        onClick={prev}
                    >
                        <ChevronLeftIcon fontSize="large" />
                    </IconButton>

                    <Box
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {filesLoading ? (
                            <CircularProgress color="inherit" />
                        ) : filesError ? (
                            <Alert severity="error">
                                Nie udało się pobrać dokumentacji.
                            </Alert>
                        ) : file ? (
                            <Box
                                key={file.url}
                                component="img"
                                src={file.url}
                                alt={file.fileName}
                                sx={{
                                    display: "block",
                                    maxWidth: "100%",
                                    maxHeight: "100%",
                                    objectFit: "contain",
                                }}
                            />
                        ) : (
                            <Typography color="grey.500">
                                Brak dokumentacji fotograficznej
                            </Typography>
                        )}
                    </Box>

                    <IconButton
                        color="inherit"
                        disabled={count < 2}
                        onClick={next}
                    >
                        <ChevronRightIcon fontSize="large" />
                    </IconButton>
                </Stack>

                {/* THUMBNAILS */}

                <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                        p: 2,
                        overflowX: "auto",
                        flexShrink: 0,
                    }}
                >
                    {galleryFiles.map((item, i) => (
                        <Tooltip
                            key={`${item.defectId}_${item.fileName}`}
                            title={item.fileName}
                        >
                            <Box
                                component="button"
                                type="button"
                                onClick={() => setIndex(i)}
                                sx={{
                                    p: 0,
                                    flexShrink: 0,
                                    border: "2px solid",
                                    borderColor: i === currentIndex
                                        ? "primary.light"
                                        : "transparent",
                                    borderRadius: 1,
                                    overflow: "hidden",
                                    cursor: "pointer",
                                    bgcolor: "transparent",
                                    opacity: i === currentIndex ? 1 : 0.6,
                                    "&:hover": {
                                        opacity: 1,
                                    },
                                }}
                            >
                                <Box
                                    component="img"
                                    src={item.url}
                                    alt={item.fileName}
                                    loading="lazy"
                                    sx={{
                                        display: "block",
                                        width: 90,
                                        height: 65,
                                        objectFit: "cover",
                                    }}
                                />
                            </Box>
                        </Tooltip>
                    ))}
                </Stack>
            </Stack>
        </Dialog>
    );
};

export default QCDefectGallery;