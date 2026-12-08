import React from "react";

import {
    Box,
    Stack,
    Typography,
    Button,
    Chip,
    IconButton,
    Tooltip,
    Paper,
    LinearProgress,
    Alert,
} from "@mui/material";

import AddPhotoAlternateOutlinedIcon
    from "@mui/icons-material/AddPhotoAlternateOutlined";
import DownloadOutlinedIcon
    from "@mui/icons-material/DownloadOutlined";
import DeleteOutlineIcon
    from "@mui/icons-material/DeleteOutline";
import CollectionsOutlinedIcon
    from "@mui/icons-material/CollectionsOutlined";

const QCDefectFiles = ({ manager, canEdit = false }) => {
    const {
        activeRow,
        activeFiles,
        filesLoading,
        filesError,
        uploadFiles,
        downloadFile,
        downloadFiles,
        openDialog,
    } = manager;

    if (!activeRow) return null;

    const id = activeRow.id;

    const handleUpload = async (event) => {
        const files = Array.from(event.target.files ?? []);

        event.target.value = "";

        if (!files.length) return;

        try {
            await uploadFiles(id, files);
        } catch {
            // Błąd prezentowany w Alert.
        }
    };

    return (
        <Stack spacing={1.5}>

            <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                flexWrap="wrap"
            >
                <CollectionsOutlinedIcon color="action" />

                <Typography variant="subtitle2">
                    Dokumentacja fotograficzna
                </Typography>

                <Chip
                    size="small"
                    label={activeFiles.length}
                />

                <Box sx={{ flexGrow: 1 }} />

                <Button
                    size="small"
                    startIcon={<DownloadOutlinedIcon />}
                    disabled={!activeFiles.length || filesLoading}
                    onClick={() => downloadFiles([id])}
                >
                    ZIP
                </Button>

                {canEdit && (
                    <Button
                        component="label"
                        size="small"
                        variant="contained"
                        disabled={filesLoading}
                        startIcon={<AddPhotoAlternateOutlinedIcon />}
                    >
                        Dodaj zdjęcia

                        <input
                            hidden
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleUpload}
                        />
                    </Button>
                )}
            </Stack>

            {filesLoading && <LinearProgress />}

            {filesError && (
                <Alert severity="error">
                    {filesError.message ?? "Błąd obsługi dokumentacji."}
                </Alert>
            )}

            {!filesLoading && !activeFiles.length && (
                <Alert severity="info" variant="outlined">
                    Brak dokumentacji fotograficznej.
                </Alert>
            )}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fill, minmax(150px, 1fr))",
                    gap: 1,
                }}
            >
                {activeFiles.map((file, index) => (
                    <Paper
                        key={file.fileName}
                        variant="outlined"
                        sx={{ overflow: "hidden" }}
                    >
                        <Box
                            component="img"
                            src={file.url}
                            alt={file.fileName}
                            loading="lazy"
                            onClick={() => openDialog("gallery", {
                                ids: [id],
                                index,
                            })}
                            sx={{
                                display: "block",
                                width: "100%",
                                height: 125,
                                objectFit: "cover",
                                cursor: "zoom-in",
                                bgcolor: "action.hover",
                            }}
                        />

                        <Box sx={{ px: 1, pt: 0.5 }}>
                            <Tooltip title={file.fileName}>
                                <Typography
                                    variant="caption"
                                    component="div"
                                    noWrap
                                >
                                    {file.fileName}
                                </Typography>
                            </Tooltip>
                        </Box>

                        <Stack
                            direction="row"
                            justifyContent="flex-end"
                        >
                            <Tooltip title="Pobierz zdjęcie">
                                <IconButton
                                    size="small"
                                    onClick={() => downloadFile(file)}
                                >
                                    <DownloadOutlinedIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>

                            {canEdit && (
                                <Tooltip title="Usuń zdjęcie">
                                    <IconButton
                                        size="small"
                                        color="error"
                                        disabled={filesLoading}
                                        onClick={() => openDialog("deleteFile", {
                                            id,
                                            fileName: file.fileName,
                                        })}
                                    >
                                        <DeleteOutlineIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </Stack>
                    </Paper>
                ))}
            </Box>
        </Stack>
    );
};

export default QCDefectFiles;