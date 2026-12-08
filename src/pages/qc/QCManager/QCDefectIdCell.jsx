import React, { useRef, useState } from "react";

import {
    Stack,
    Typography,
    IconButton,
    Tooltip,
    CircularProgress,
    Badge,
} from "@mui/material";

import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";

const QCDefectIdCell = ({ row, manager, canEdit = false }) => {

    console.log(row);
    const inputRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const id = row.id;
    const filesCount = Number(row.files_count ?? 0);

    const handleUpload = async (event) => {
        event.stopPropagation();

        const files = Array.from(event.target.files ?? []);
        event.target.value = "";

        if (!files.length || uploading || !canEdit) return;

        setUploading(true);

        try {
            await manager.uploadFiles(id, files);
        } catch (error) {
            console.error("QC upload:", error);
        } finally {
            setUploading(false);
        }
    };

    const handleGallery = (event) => {
        event.stopPropagation();

        manager.openDialog("gallery", {
            ids: [id],
            index: 0,
        });
    };

    const handleAdd = (event) => {
        event.stopPropagation();
        inputRef.current?.click();
    };

    return (
        <Stack
            direction="row"
            alignItems="flex-start"
            spacing={0.5}
            sx={{ width: "100%", height: "100%" }}
            onClick={event => event.stopPropagation()}
            onDoubleClick={event => event.stopPropagation()}
        >

            {canEdit && (
                <Tooltip title="Dodaj zdjęcia">
                    <span>
                        <IconButton
                            size="small"
                            color="primary"
                            disabled={uploading}
                            onClick={handleAdd}
                        >
                            {uploading ? (
                                <CircularProgress size={18} />
                            ) : (
                                <AddPhotoAlternateOutlinedIcon fontSize="small" />
                            )}
                        </IconButton>
                    </span>
                </Tooltip>
            )}

            <Tooltip title={`Dokumentacja fotograficzna (${filesCount})`}>
                <IconButton
                    size="small"
                    color={filesCount > 0 ? "primary" : "default"}
                    onClick={handleGallery}
                    sx={{ mr: 0.5 }}
                >
                    <Badge
                        badgeContent={filesCount}
                        color="primary"
                        max={99}
                        sx={{
                            "& .MuiBadge-badge": {
                                fontSize: 9,
                                minWidth: 14,
                                height: 14,
                                px: 0.5,
                            },
                        }}
                    >
                        <CollectionsOutlinedIcon fontSize="small" />
                    </Badge>
                </IconButton>
            </Tooltip>

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={handleUpload}
            />
        </Stack>
    );
};

export default QCDefectIdCell;