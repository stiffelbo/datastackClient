import React, { useEffect, useMemo } from "react";

import {
    Box,
    Stack,
    Paper,
    Alert,
    Typography,
    Divider,
    LinearProgress,
    CircularProgress,
    Chip,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import AssignmentIndOutlinedIcon from "@mui/icons-material/AssignmentIndOutlined";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";

import { useForm } from "../../components/powerTable/form/useForm";
import { normalizeSchema } from "../../components/powerTable/form/schemaUtils";
import { validatorDefault } from "../../components/powerTable/form/validator";
import { createRenderInput } from "../../components/common/RenderInput";

import FormActionsBar from "../../components/common/FormActionsBar";

import useQCFiles from "./QCManager/useQCFiles";
import useQCManager from "./QCManager/useQCManager";

import QCDefectFiles from "./QCManager/QCDefectFiles";
import QCManagerDialogs from "./QCManager/QCManagerDialogs";

// =========================================================
// LAYOUT
// =========================================================

const grid = columns => ({
    display: "grid",
    gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: `repeat(${columns}, minmax(0, 1fr))`,
    },
    gap: 1.25,
    alignItems: "start",
});

const fieldSx = {
    minWidth: 0,
    "& .MuiInputBase-root": {
        fontSize: 12.5,
    },
    "& .MuiInputLabel-root": {
        fontSize: 12.5,
    },
};

const approvalStatuses = {
    pending: {
        label: "Oczekujące",
        color: "info",
    },
    approved: {
        label: "Zaakceptowane",
        color: "success",
    },
    partially_approved: {
        label: "Częściowo zaakceptowane",
        color: "warning",
    },
    rejected: {
        label: "Odrzucone",
        color: "error",
    },
};

// =========================================================
// SECTION
// =========================================================

const Section = ({
    title,
    subtitle,
    icon: Icon,
    color = null,
    children,
}) => (
    <Paper
        variant="outlined"
        sx={{
            minWidth: 0,
            borderRadius: 1.5,
            overflow: "hidden",
        }}
    >
        <Box
            sx={theme => ({
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                px: 1.5,
                py: 1.25,
                bgcolor: color
                    ? alpha(theme.palette[color].main, 0.06)
                    : "action.hover",
            })}
        >
            <Icon
                sx={{
                    fontSize: 21,
                    color: color ? `${color}.main` : "text.secondary",
                }}
            />

            <Box>
                <Typography
                    variant="subtitle2"
                    sx={{ fontSize: 13, fontWeight: 700 }}
                >
                    {title}
                </Typography>

                {subtitle && (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        {subtitle}
                    </Typography>
                )}
            </Box>
        </Box>

        <Divider />

        <Box sx={{ p: 1.5 }}>
            {children}
        </Box>
    </Paper>
);

// =========================================================
// QC DETAILS FORM
// =========================================================

const QCDetailsForm = ({
    id,
    row,
    entity,
    rwd,
    dashboard,
}) => {

    const filesEntity = useQCFiles();

    const context = {
        id: row.product_order_id ?? row.issue_id ?? null,
        type: row.product_order_id ? "po" : "issue",
        isActive: Boolean(Number(row.is_active)),
    };

    const manager = useQCManager({
        entity,
        filesEntity,
        context,
    });

    const schema = normalizeSchema(entity.schema.editForm.schema);
    
    const form = useForm({
        data: row,
        schema,
        mode: "edit",
        validator: validatorDefault,
        onSubmit: data => entity.update(id, data),
        sendFormData: false,
        addons: null,
    });

    const renderInput = createRenderInput(form);

    const status = approvalStatuses[row.approval_status]
        ?? approvalStatuses.pending;

    const canEdit = true;

    useEffect(() => {
        if (row.id) {
            manager.activate(row);
        }
    }, [row.id]);

    // =====================================================
    // ACTIONS
    // =====================================================

    const onCancel = () => {
        dashboard.setCurrentId(null);
        dashboard.setTab(null);
    };

    const handleSubmit = () => {
        if (!form.isValid || !form.isChanged || entity.loading) {
            return;
        }

        return entity.update(id, form.formState);
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <Box
            sx={{
                width: "100%",
                height: "100%",
                minWidth: 0,
                overflowY: "auto",
                p: 1,
            }}
        >
            <Stack spacing={1.25}>

                {entity.loading && <LinearProgress />}

                {/* HEADER */}

                <Paper
                    variant="outlined"
                    sx={{
                        px: 1.5,
                        py: 1.25,
                        borderRadius: 1.5,
                    }}
                >
                    <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1.5}
                    >
                        <FactCheckOutlinedIcon
                            sx={{
                                fontSize: 28,
                                color: "text.secondary",
                            }}
                        />

                        <Box sx={{ flex: 1, minWidth: 0 }}>

                            <Typography
                                variant="subtitle1"
                                fontWeight={700}
                            >
                                Zgłoszenie wady #{id}
                            </Typography>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {row.defectNamePl ?? "Kontrola jakości"}
                            </Typography>

                        </Box>

                        <Chip
                            size="small"
                            label={`${Number(row.qty ?? 0).toLocaleString("pl-PL")} szt.`}
                            variant="outlined"
                        />

                        <Chip
                            size="small"
                            label={status.label}
                            color={status.color}
                            variant="outlined"
                        />

                    </Stack>
                </Paper>

                {/* FORMULARZ: KONTROLER | PROJECT MANAGER */}

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "minmax(0, 1fr)",
                            md: "repeat(2, minmax(0, 1fr))",
                        },
                        gap: 1.25,
                        alignItems: "stretch",
                    }}
                >

                    {/* KONTROLER JAKOŚCI */}

                    <Section
                        title="Kontroler jakości"
                        subtitle="Identyfikacja i zgłoszenie wady"
                        icon={FactCheckOutlinedIcon}
                        color="info"
                    >

                        <Stack spacing={1.25}>

                            {renderInput("defect_type_id", {}, fieldSx)}

                            <Box sx={grid(2)}>
                                {renderInput("qty", {}, fieldSx)}
                                {renderInput("defect_source", {}, fieldSx)}
                            </Box>

                            <Divider />

                            {renderInput("production_task_id", {}, fieldSx)}
                            {renderInput("source_production_task_id", {}, fieldSx)}

                            <Divider />

                            <Box sx={grid(2)}>
                                {renderInput("reported_at", {}, fieldSx)}
                                {renderInput("reported_by", {}, fieldSx)}
                            </Box>

                            {renderInput("notes", { rows: 4 }, fieldSx)}

                        </Stack>

                    </Section>

                    {/* PROJECT MANAGER */}

                    <Section
                        title="Project Manager"
                        subtitle="Rozpatrzenie i akceptacja wady"
                        icon={AssignmentIndOutlinedIcon}
                        color="primary"
                    >

                        <Stack spacing={1.25}>

                            {renderInput("approval_status", {}, fieldSx)}

                            <Box sx={grid(2)}>
                                {renderInput("approval_authority", {}, fieldSx)}
                                {renderInput("reviewed_qty", {}, fieldSx)}
                            </Box>

                            <Divider />

                            {renderInput("sent_to_client_at", {}, fieldSx)}

                            <Divider />

                            <Box sx={grid(2)}>
                                {renderInput("reviewed_at", {}, fieldSx)}
                                {renderInput("reviewed_by", {}, fieldSx)}
                            </Box>

                            {renderInput("review_notes", { rows: 4 }, fieldSx)}

                        </Stack>

                    </Section>

                </Box>

                {/* DOKUMENTACJA FOTOGRAFICZNA */}

                <QCDefectFiles
                    manager={manager}
                    canEdit={canEdit}
                />

                {/* AKCJE */}

                <Paper
                    variant="outlined"
                    sx={{
                        position: "sticky",
                        bottom: 0,
                        zIndex: 5,
                        bgcolor: "background.paper",
                        borderRadius: 1.5,
                        p: 1,
                    }}
                >
                    <FormActionsBar
                        onSubmit={handleSubmit}
                        onCancel={onCancel}
                        disabled={
                            !form.isValid ||
                            !form.isChanged ||
                            entity.loading
                        }
                        loading={entity.loading}
                    />
                </Paper>

            </Stack>

            <QCManagerDialogs manager={manager} />

        </Box>
    );
};

// =========================================================
// QC DETAILS
// =========================================================

const QCDetails = props => {
    const { id, row, entity } = props;

    if (entity.loading && !row) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
                <CircularProgress size={24} />
            </Box>
        );
    }

    if (!row) {
        return (
            <Alert severity="warning">
                Nie znaleziono zgłoszenia QC.
            </Alert>
        );
    }

    if (!entity.schema?.editForm?.schema) {
        return (
            <Alert severity="warning">
                Formularz zgłoszenia QC jest niedostępny.
            </Alert>
        );
    }

    return <QCDetailsForm key={id} {...props} />;
};

export default QCDetails;