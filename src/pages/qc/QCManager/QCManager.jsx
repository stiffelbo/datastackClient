import React from "react";

import { Stack, Box } from "@mui/material";

import useQCManager from "./useQCManager";

import QCManagerToolbar from "./QCManagerToolbar";
import QCDefectsTable from "./QCDefectsTable";
import QCDefectDetails from "./QCDefectDetails";
import QCManagerDialogs from "./QCManagerDialogs";

const QCManager = ({
    entity,
    filesEntity,
    context,
    height = 400,
}) => {
    console.log(context);
    const manager = useQCManager({ entity, filesEntity, context });

    return (
        <Stack spacing={1} sx={{ width: "100%", minHeight: 0 }}>

            <QCManagerToolbar manager={manager} />

            <Box sx={{ minHeight: 0 }}>
                <QCDefectsTable manager={manager} height={height} />
            </Box>

            {manager.hasActiveRow && (
                <QCDefectDetails manager={manager} />
            )}

            <QCManagerDialogs manager={manager} />

        </Stack>
    );
};

export default QCManager;