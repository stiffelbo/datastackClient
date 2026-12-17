import React, { useEffect } from "react";
import {
    Box,
    Stack,
    Switch,
    Typography,
    Alert,
    Fade,
    keyframes,
    TextField,
    Tooltip
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";


import TaskInfo from "./TaskInfo";
import InputNumber from "./InputNumber";
import InputText from "./InputText";
import ProductionTasksList from "./ProductionTasksList";

import ProductOrderTaskInfo from "./ProductOrderTaskInfo";
import { REFERENCES } from "./utils";


const pulseIn = keyframes`
    0% {
        box-shadow: 0 0 0 0 rgba(211, 47, 47, 0.22);
        border-color: rgba(211, 47, 47, 0.45);
    }
    70% {
        box-shadow: 0 0 0 10px rgba(211, 47, 47, 0);
        border-color: rgba(211, 47, 47, 0.85);
    }
    100% {
        box-shadow: 0 0 0 0 rgba(211, 47, 47, 0);
        border-color: rgba(211, 47, 47, 0.45);
    }
`;

function renderEmpty(emptyMessage, requiresTasks, nonTaskRemarks, setNonTaskRemarks) {
    if (requiresTasks) {
        return (
            <Fade in>
                <Alert
                    severity="warning"
                    variant="outlined"
                    icon={<WarningAmberIcon fontSize="small" />}
                    sx={{
                        borderRadius: 2,
                        alignItems: "center",
                        bgcolor: "warning.50",
                    }}
                >
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Wymagane jest wskazanie taska
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Wybrany proces wymaga przypisania raportowanych danych do zadania.
                    </Typography>
                </Alert>
            </Fade>
        );
    }

    return (
        <Fade in>
            <Box
                sx={{
                    border: "1px dashed",
                    borderColor: "divider",
                    borderRadius: 2,
                    p: 2,
                    bgcolor: "background.paper",
                }}
            >
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <AssignmentTurnedInIcon
                        fontSize="small"
                        color="success"
                        sx={{ mt: 0.25 }}
                    />

                    <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Task nie jest wymagany
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                            Wybrany proces może zostać zaraportowany bez wskazywania zadania.
                        </Typography>
                    </Box>

                </Stack>
                <Box mt={2}>
                    <TextField
                        value={nonTaskRemarks}
                        onChange={e => setNonTaskRemarks(e.target.value)}
                        multiline
                        rows={4}
                        fullWidth
                        placeholder="Dodaj uwagi"
                    />
                </Box>
            </Box>
        </Fade>
    );
}

function getTaskKey(task) {
    return (
        task?.genId ??
        task?.id ??
        task?.jiraId ??
        task?.jira_id ??
        task?.jiraKey ??
        task?.jira_key ??
        task?.key ??
        task?.task
    );
}

function renderTaskInputs(task, tasksHook, settings = {}) {
    const quantity = task?.report?.quantity ?? settings.qty?.initialValue ?? "";
    const quantityGood = task?.report?.quantityGood ?? settings.qtyGood?.initialValue ?? "";
    const quantityScrap = task?.report?.quantityScrap ?? settings.qtyScrap?.initialValue ?? "";
    const dividerFactor = task?.report?.dividerFactor ?? settings.dividerFactor?.initialValue ?? "";
    const remarks = task?.report?.remarks ?? settings.remarks?.initialValue ?? "";
    const productionTaskId = task?.report?.productionTaskId ?? null;
    const isRework = task?.report?.is_rework ?? false;

    return (
        <Stack spacing={1.5}>
            <Stack spacing={1} direction="row">
                {settings.qty?.show && (
                    <InputNumber
                        label={settings.qty.label}
                        value={quantity}
                        required={settings.qty.required}
                        disabled={settings.qty.disabled}
                        min={0}
                        step={1}
                        onChange={(value) =>
                            tasksHook.actions.setTaskQuantity(task, value)
                        }
                    />
                )}

                {settings.qtyGood?.show && (
                    <InputNumber
                        label={settings.qtyGood.label}
                        value={quantityGood}
                        required={settings.qtyGood.required}
                        disabled={settings.qtyGood.disabled}
                        min={0}
                        step={1}
                        onChange={(value) =>
                            tasksHook.actions.setTaskQuantityGood(task, value)
                        }
                    />
                )}

                {settings.qtyScrap?.show && (
                    <InputNumber
                        label={settings.qtyScrap.label}
                        value={quantityScrap}
                        required={settings.qtyScrap.required}
                        disabled={settings.qtyScrap.disabled}
                        min={0}
                        step={1}
                        onChange={(value) =>
                            tasksHook.actions.setTaskQuantityScrap(task, value)
                        }
                    />
                )}
                {settings.dividerFactor?.show && (
                    <Tooltip
                        arrow
                        placement="top"
                        title={
                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                    Podział czasu i materiału
                                </Typography>

                                <Typography variant="caption" component="div">
                                    Współczynnik określa proporcję podziału
                                    zaraportowanego czasu i zużytych materiałów
                                    pomiędzy wybrane zadania.
                                </Typography>

                                <Typography
                                    variant="caption"
                                    component="div"
                                    sx={{ mt: 1 }}
                                >
                                    • 1 : 1 — podział po 50%<br />
                                    • 1 : 2 — podział 33% i 67%<br />
                                    • 1 : 3 — podział 25% i 75%
                                </Typography>
                            </Box>
                        }
                    >
                        <Box sx={{ flex: 1, minWidth: 120 }}>
                            <InputNumber
                                label={settings.dividerFactor.label}
                                value={dividerFactor}
                                required={settings.dividerFactor.required}
                                disabled={settings.dividerFactor.disabled}
                                min={0}
                                step={0.01}
                                onChange={(value) =>
                                    tasksHook.actions.setTaskDividerFactor(task, value)
                                }
                            />
                        </Box>
                    </Tooltip>
                )}
                <Box
                    onClick={() => tasksHook.actions.setTaskIsRework(task, !isRework)}
                    sx={theme => ({
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 0.75,
                        px: 1.25,
                        flexShrink: 0,
                        minHeight: 40,
                        border: "1px solid",
                        borderRadius: 1,
                        borderColor: isRework ? "warning.main" : "divider",
                        bgcolor: isRework
                            ? alpha(theme.palette.warning.main, 0.08)
                            : "transparent",
                        color: isRework ? "warning.main" : "text.secondary",
                        cursor: "pointer",
                        userSelect: "none",
                        transition: "all 150ms ease",
                        "&:hover": {
                            bgcolor: isRework
                                ? alpha(theme.palette.warning.main, 0.14)
                                : "action.hover",
                        },
                    })}
                >
                    <BuildOutlinedIcon sx={{ fontSize: 18 }} />

                    <Typography
                        variant="body2"
                        fontWeight={isRework ? 600 : 400}
                        sx={{ whiteSpace: "nowrap" }}
                    >
                        Poprawka
                    </Typography>

                    <Switch
                        size="small"
                        color="warning"
                        checked={isRework}
                        onClick={event => event.stopPropagation()}
                        onChange={(_, checked) =>
                            tasksHook.actions.setTaskIsRework(task, checked)
                        }
                        slotProps={{
                            input: {
                                "aria-label": "Raportowanie poprawki",
                            },
                        }}
                    />
                </Box>
            </Stack>



            {settings.remarks?.show && (
                <InputText
                    label={settings.remarks.label}
                    value={remarks}
                    onChange={(value) =>
                        tasksHook.actions.setTaskRemarks(task, value)
                    }
                    required={settings.remarks.required}
                    disabled={settings.remarks.disabled}
                    multiline
                    rows={4}
                    fullWidth
                />
            )}
        </Stack>
    );
}

function renderTaskItem(
    task,
    tasksHook,
    showDelete,
    settings,
    index,
    total,
    reference
) {
    const TaskComponent = reference === REFERENCES.PRODUCT_ORDER
        ? ProductOrderTaskInfo
        : TaskInfo;

    return (
        <Box key={getTaskKey(task)}>
            <TaskComponent
                data={task}
                onRemove={tasksHook.actions.removeTask}
                showDelete={showDelete}
                onMoveUp={() => tasksHook.actions.moveTaskUp(task)}
                onMoveDown={() => tasksHook.actions.moveTaskDown(task)}
                disableMoveUp={index === 0}
                disableMoveDown={index === total - 1}
                isList={true}
            >
                {renderTaskInputs(task, tasksHook, settings)}
                <ProductionTasksList
                    tasks={task?.tasks ?? []}
                    selectedId={task?.report?.productionTaskId ?? null}
                    onSelect={productionTask =>
                        tasksHook.actions.setTaskProductionTaskId(
                            task,
                            Number(task.report?.productionTaskId) === Number(productionTask.id)
                                ? null
                                : productionTask.id
                        )
                    }
                />
            </TaskComponent>
        </Box>
    );
}

function renderList(taskItems, tasksHook, showDelete, settings, reference) {
    return (
        <Stack spacing={1}>
            {taskItems.map((task, index) =>
                renderTaskItem(
                    task,
                    tasksHook,
                    showDelete,
                    settings,
                    index,
                    taskItems.length,
                    reference
                )
            )}
        </Stack>
    );
}

export default function SelectedTasksList({
    tasks,
    emptyMessage = "Brak dodanych tasków.",
    sx = {},
    showDelete = true,
    settings = {},
    nonTaskRemarks = '',
    setNonTaskRemarks = null,
    reference,
    processes
}) {
    const taskItems = tasks?.state?.tasks ?? [];
    const requiresTasks = settings?.meta?.requiresTasks;

    const isEmpty = !Array.isArray(taskItems) || taskItems.length === 0;
    const shouldPulse = isEmpty && requiresTasks;

    useEffect(() => {
        if (nonTaskRemarks && requiresTasks) {
            setNonTaskRemarks('');
        }
    }, [requiresTasks, isEmpty, nonTaskRemarks]);

    return (
        <Box
            sx={{
                border: "1px solid",
                borderColor: shouldPulse ? "warning.main" : "divider",
                borderRadius: 2,
                p: 2,
                bgcolor: shouldPulse ? "warning.50" : "grey.50",
                animation: shouldPulse
                    ? `${pulseIn} 1.8s ease-in-out infinite`
                    : "none",
                transition: "all 180ms ease",
                ...sx,
            }}
        >
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1 }}
            >
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Wybrane taski
                </Typography>

                {isEmpty && (
                    <Typography
                        variant="caption"
                        color={requiresTasks ? "warning.dark" : "text.secondary"}
                        sx={{ fontWeight: 600 }}
                    >
                        {requiresTasks ? "Wymagane" : "Opcjonalne"}
                    </Typography>
                )}
            </Stack>

            {isEmpty
                ? renderEmpty(emptyMessage, requiresTasks, nonTaskRemarks, setNonTaskRemarks)
                : renderList(taskItems, tasks, showDelete, settings, reference)}
        </Box>
    );
}