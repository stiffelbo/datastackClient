import React from "react";

import { useTheme } from "@mui/material/styles";

import PowerTable from "../../../components/powerTable/powerTable";
import QCDefectIdCell from "./QCDefectIdCell";

import { createGetQCRowStyles } from "./utils/getQCRowStyles";

const QCDefectsTable = ({
    manager,
    height = 400,
    width = window.innerWidth,
    initialForm = {},
}) => {
    const theme = useTheme();

    const {
        entity,
        activeRow,
        activate,
        selectedIds,
        setSelectedIds,
    } = manager;

    const getRowStyles = createGetQCRowStyles(theme);

    const handleUpdateField = (data) => {
        return entity.updateField(data);
    };

    const handleDelete = async (id) => {
        return await entity.remove(id);
    };

    const columns = (entity.schema?.columns ?? []).map(c => {
    if (c.field === "id") {
        return {
            ...c,
            width: 80,
            editable: false,
            renderCell: params => (
                <QCDefectIdCell
                    row={params.row}
                    manager={manager}
                    canEdit={true}
                />
            ),
        };
    }

    return c;
});

    console.log(entity.rows);

    return (
        <PowerTable
            entityName={entity.entityName ?? "POQcDefects"}
            width={width}
            height={height}
            rowHeight={45}
            loading={entity.loading}
            data={entity.rows}
            columnSchema={columns}

            addFormSchema={entity.schema?.addForm}
            addFormInitialValues={initialForm}
            bulkEditFormSchema={null}
            importSchema={null}

            onRefresh={entity.refresh}
            onPost={entity.create}
            onEdit={handleUpdateField}
            onUpload={null}
            onBulkEdit={null}
            onDelete={handleDelete}
            onBulkDelete={null}

            error={entity.error}
            clearError={entity.clearError}

            selected={null}
            onSelect={null}
            selectedItems={null}
            onSelectItems={null}

            getRowStyles={getRowStyles}
        />
    );
};

export default QCDefectsTable;