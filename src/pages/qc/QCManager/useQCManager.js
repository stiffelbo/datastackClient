import { useState } from "react";

const useQCManager = ({ entity, filesEntity, context }) => {
    const [selectedIds, setSelectedIds] = useState([]);
    const [activeId, setActiveId] = useState(null);
    const [dialog, setDialog] = useState(null);

    // =====================================================
    // DATA
    // =====================================================

    const rows = entity.rows ?? [];
    const files = filesEntity?.rows ?? [];

    const activeRow = rows.find(row => row.id === activeId) ?? null;

    const selectedRows = rows.filter(row =>
        selectedIds.includes(row.id)
    );

    const hasSelection = selectedRows.length > 0;
    const hasActiveRow = activeRow !== null;

    const defectTypes = entity.schema?.options?.defect_type_id ?? [];

    // =====================================================
    // SELECTION
    // =====================================================

    const clearSelection = () => {
        setSelectedIds([]);
    };

    const selectAll = () => {
        setSelectedIds(rows.map(row => row.id));
    };

    const activate = async (row) => {
        const id = row?.id ?? null;

        setActiveId(id);

        if (id && filesEntity) {
            try {
                await filesEntity.getFiles(id);
            } catch {
                // Błąd jest dostępny w filesEntity.error.
            }
        }
    };

    const deactivate = () => {
        setActiveId(null);
    };

    // =====================================================
    // DIALOGS
    // =====================================================

    const openDialog = async (type, params = {}) => {
        setDialog({ type, params });

        if (type === "gallery" && filesEntity) {
            try {
                await filesEntity.getFiles(params.ids ?? []);
            } catch {
                // Błąd jest dostępny w filesEntity.error.
            }
        }
    };

    const closeDialog = () => {
        setDialog(null);
    };

    // =====================================================
    // SYNCHRONIZATION
    // =====================================================

    const refresh = async () => {
        await entity.refresh();
    };

    //Files

    const activeFiles = activeId
        ? filesEntity?.getCachedFiles(activeId) ?? []
        : [];

    const galleryFiles = dialog?.type === "gallery"
        ? filesEntity?.getCachedFiles(dialog.params.ids) ?? []
        : [];

    const uploadFiles = async (id, files) => {
        const result = await filesEntity.upload(id, files);

        if (result) {
            await entity.refresh();
        }

        return result;
    };

    const removeFile = async (id, fileName) => {
        const result = await filesEntity.remove(id, fileName);

        await entity.refresh();

        return result;
    };

    const downloadFiles = (ids) => {
        return filesEntity?.downloadMany(ids);
    };

    const downloadContextFiles = () => {
        if (context?.id && ["po", "issue"].includes(context.type)) {
            return filesEntity?.downloadContext(context);
        }

        return filesEntity?.downloadMany(rows.map(row => row.id));
    };

    // =====================================================
    // PUBLIC API
    // =====================================================

    return {
        entity,
        filesEntity,

        rows,
        files,
        defectTypes,
        context,

        loading: entity.loading,
        activeFiles,
        galleryFiles,

        filesLoading: filesEntity?.loading ?? false,
        filesError: filesEntity?.error ?? null,

        // Selection
        selectedIds,
        selectedRows,
        setSelectedIds,
        hasSelection,
        clearSelection,
        selectAll,

        // Active record
        activeId,
        activeRow,
        hasActiveRow,
        activate,
        deactivate,

        // Dialogs
        dialog,
        openDialog,
        closeDialog,

        // Actions
        refresh,


        uploadFiles,
        removeFile,
        downloadFiles,
        downloadContextFiles
    };
};

export default useQCManager;