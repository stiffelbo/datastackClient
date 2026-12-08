import React, { useEffect } from "react";

import {
    Box,
    Stack,
    Paper,
    Alert,
    LinearProgress,
} from "@mui/material";

import FormTemplate from "../../components/powerTable/form/formTemplate";

import useQCFiles from "./QCManager/useQCFiles";
import useQCManager from "./QCManager/useQCManager";

import QCDefectFiles from "./QCManager/QCDefectFiles";
import QCManagerDialogs from "./QCManager/QCManagerDialogs";

const QCDetails = ({ id, row, rows, entity, rwd, dashboard }) => {

    const filesEntity = useQCFiles();

    const context = {
        id: row?.product_order_id ?? row?.issue_id ?? null,
        type: row?.product_order_id ? "po" : "issue",
        isActive: Boolean(Number(row?.is_active)),
    };

    const manager = useQCManager({
        entity,
        filesEntity,
        context,
    });

    const canEdit = true;

    useEffect(() => {
        if (row?.id) {
            manager.activate(row);
        }
    }, [row?.id]);

    const onCancel = () => {
        dashboard.setCurrentId(null);
        dashboard.setTab(null);
    };

    const handleSubmit = async (data) => {
        return await entity.update(id, data);
    };

    if (!row) {
        return (
            <Alert severity="warning">
                Nie znaleziono zgłoszenia QC.
            </Alert>
        );
    }

    return (
        <Box
            sx={{
                width: "100%",
                height: "100%",
                overflowY: "auto",
                p: 1,
            }}
        >
            <Stack spacing={2}>

                {entity.loading && <LinearProgress />}

                {/* FORMULARZ EDYCJI */}

                <Paper variant="outlined" sx={{ p: 2 }}>

                    {entity.schema?.editForm?.schema && (
                        <FormTemplate
                            key={id}
                            formLabel={`Zgłoszenie wady #${id}`}
                            sendFormData={false}
                            data={row}
                            schema={entity.schema.editForm.schema}
                            onSubmit={handleSubmit}
                            onCancel={onCancel}
                        />
                    )}

                </Paper>

                {/* DOKUMENTACJA FOTOGRAFICZNA */}

                <Paper variant="outlined" sx={{ p: 2 }}>

                    <QCDefectFiles
                        manager={manager}
                        canEdit={canEdit}
                    />

                </Paper>

            </Stack>

            <QCManagerDialogs manager={manager} />

        </Box>
    );
};

export default QCDetails;