import { useState } from "react";
import dayjs from "dayjs";

const useQCManager = ({ entity, filesEntity, context }) => {
    const [selectedIds, setSelectedIds] = useState([]);
    const [activeId, setActiveId] = useState(null);
    const [dialog, setDialog] = useState(null);
    const [notifying, setNotifying] = useState(false);
    const [notificationRequired, setNotificationRequired] = useState(false);

    const requireNotification = () => {
        setNotificationRequired(true);
    };

    const notify = async (type) => {
        if (notifying || !context?.id || !entity.action) return false;

        setNotifying(true);

        try {
            const response = await entity.action({
                action: "notify",
                issue_id: context.type === "issue" ? context.id : null,
                product_order_id: context.type === "po" ? context.id : null,
                params: { type },
            });

            if (response?.sent !== true) {
                return false;
            }

            setNotificationRequired(false);

            return true;
        } finally {
            setNotifying(false);
        }
    };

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

    const resolveRowsToSend = () => {
        const candidates = selectedIds.length ? selectedRows : rows;

        return candidates.filter(row =>
            Boolean(Number(row.is_active)) &&
            !row.sent_to_client_at
        );
    };

    const rowsToSend = resolveRowsToSend();

    const markSentToClient = async () => {
        const candidates = resolveRowsToSend();

        if (!candidates.length || !entity.updateMany) return 0;

        const ids = candidates.map(row => row.id);

        if (!window.confirm(
            `Oznaczyć ${ids.length} wad jako wysłane do klienta?`
        )) {
            return 0;
        }

        const updated = await entity.updateMany(ids, {
            sent_to_client_at: dayjs().format("YYYY-MM-DD"),
        });

        if (updated > 0) {
            setNotificationRequired(true);
        }

        return updated;
    };

    const trackMutation = (handler) => {
        if (!handler) return null;

        return async (...args) => {
            const result = await handler(...args);

            if (result !== null && result !== undefined && result !== false) {
                requireNotification();
            }

            return result;
        };
    };

    const create = trackMutation(entity.create);
    const update = trackMutation(entity.update);
    const updateField = trackMutation(entity.updateField);
    const updateMany = trackMutation(entity.updateMany);
    const remove = trackMutation(entity.remove);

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

        notificationRequired,
        notifying,
        requireNotification,
        notify,

        create,
        update,
        updateField,
        updateMany,
        remove,

        notificationRequired,
        requireNotification,
        notify,
        notifying,

        rowsToSend,
        markSentToClient,
        canMarkSentToClient: Boolean(entity.updateMany) && rowsToSend.length > 0,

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