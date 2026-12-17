import {
    Box,
    Stack,
    Paper,
    Typography,
    Chip,
    LinearProgress,
    ButtonBase,
} from "@mui/material";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import { tasksDto } from "../../pages/jiraIssueProductionTasks/IssueProductionTasks/dto/tasksDto";

const ProductionTasksList =({
    tasks = [],
    selectedId = null,
    onSelect = () => {},
}) => {
    const reportableTasks = tasks.filter(task => task.canReport === true);
    const items = tasksDto({ data: reportableTasks })
        .sort((a, b) => a.sequence_no - b.sequence_no);

    const format = (value, digits = 1) => {
        if (value == null || !Number.isFinite(value)) return "—";

        return value.toLocaleString("pl-PL", {
            maximumFractionDigits: digits,
        });
    };

    const getStatusColor = task => {
        if (task.is_done) return "success";
        if (!task.is_active) return "default";
        if (task._progress_pct >= 100) return "success";
        if (task.current_qty > 0 || task.reported_time > 0) return "info";

        return "default";
    };

    const getPaceColor = pace => {
        if (pace == null) return "text.secondary";
        if (pace >= 95) return "success.main";
        if (pace >= 80) return "warning.main";

        return "error.main";
    };

    const renderMetric = (label, value, color = "text.primary") => (
        <Box sx={{ minWidth: 0 }}>
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", fontSize: 10, lineHeight: 1.3 }}
            >
                {label}
            </Typography>

            <Typography
                variant="body2"
                fontWeight={600}
                color={color}
                sx={{ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}
            >
                {value}
            </Typography>
        </Box>
    );

    if (!items.length) {
        return (
            <Typography variant="caption" color="text.secondary">
                Brak zadań produkcyjnych dostępnych do raportowania.
            </Typography>
        );
    }

    return (
        <Stack spacing={0.75}>
            {items.map(task => {
                const disabled = task.is_done || !task.is_active;
                const selected = Number(selectedId) === task.id;

                const progress = Math.min(
                    100,
                    Math.max(0, task._progress_pct ?? 0)
                );

                const normPerHour = task.norm_time_fixed > 0
                    ? task._qty_per_hour_fixed
                    : task._qty_per_hour_calculated;

                const pace = task._pace_pct;
                const paceColor = getPaceColor(pace);

                const hasNorm = task._norm_effective > 0;

                return (
                    <Paper
                        key={task.id}
                        variant="outlined"
                        sx={{
                            overflow: "hidden",
                            borderColor: selected ? "primary.main" : "divider",
                            bgcolor: selected
                                ? "action.selected"
                                : disabled
                                    ? "action.hover"
                                    : "background.paper",
                            opacity: disabled ? 0.6 : 1,
                        }}
                    >
                        <ButtonBase
                            disabled={disabled}
                            onClick={() => onSelect(task)}
                            sx={{
                                display: "block",
                                width: "100%",
                                textAlign: "left",
                                p: 1,
                                "&:hover": {
                                    bgcolor: "action.hover",
                                },
                            }}
                        >
                            <Stack spacing={0.5}>

                                {/* Proces i status */}
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={0.75}
                                >
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ minWidth: 28 }}
                                    >
                                        {task.sequence_no}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                        sx={{ flex: 1 }}
                                    >
                                        {task.processName || "Zadanie produkcyjne"}
                                    </Typography>

                                    <Chip
                                        size="small"
                                        variant="outlined"
                                        color={getStatusColor(task)}
                                        label={
                                            !task.is_active && !task.is_done
                                                ? "Nieaktywne"
                                                : task._progress_status
                                        }
                                        sx={{
                                            height: 20,
                                            fontSize: 10,
                                        }}
                                    />

                                    {selected || task.is_done ? (
                                        <CheckCircleOutlineIcon
                                            color={selected ? "primary" : "success"}
                                            sx={{ fontSize: 18 }}
                                        />
                                    ) : (
                                        <ChevronRightIcon
                                            color="action"
                                            sx={{ fontSize: 18 }}
                                        />
                                    )}
                                </Stack>

                                {/* Nazwa zadania */}
                                {task.name && (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ fontSize: 12 }}
                                    >
                                        {task.name}
                                    </Typography>
                                )}

                                {/* Realizacja ilościowa */}
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={1}
                                >
                                    <LinearProgress
                                        variant="determinate"
                                        value={progress}
                                        color={progress >= 100 ? "success" : "primary"}
                                        sx={{
                                            flex: 1,
                                            height: 5,
                                            borderRadius: 2,
                                        }}
                                    />

                                    <Typography
                                        variant="caption"
                                        fontWeight={600}
                                        sx={{ whiteSpace: "nowrap" }}
                                    >
                                        {format(task.current_qty)} / {format(task.target_qty)} szt.
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ whiteSpace: "nowrap" }}
                                    >
                                        Dostępne: {format(task.available_qty)}
                                    </Typography>
                                </Stack>

                                {/* Normy i wydajność */}
                                <Box
                                    sx={{
                                        borderTop: 1,
                                        borderColor: "divider",
                                        pt: 0.75,
                                        mt: 0.25,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                                            gap: 1,
                                        }}
                                    >
                                        {renderMetric(
                                            "Czas / norma",
                                            `${format(task.reported_time)} / ${format(task._norm_effective)} h`
                                        )}

                                        {renderMetric(
                                            "Norma szt./h",
                                            format(normPerHour)
                                        )}

                                        {renderMetric(
                                            "Realnie szt./h",
                                            format(task._qty_per_hour_real)
                                        )}

                                        {renderMetric(
                                            "Tempo",
                                            pace != null ? `${format(pace)}%` : "—",
                                            paceColor
                                        )}
                                    </Box>

                                    <Stack
                                        direction="row"
                                        alignItems="center"
                                        justifyContent="space-between"
                                        spacing={1}
                                        sx={{ mt: 0.5 }}
                                    >
                                        <Typography
                                            variant="caption"
                                            color={paceColor}
                                            sx={{ fontSize: 11 }}
                                        >
                                            {hasNorm
                                                ? task._pace_label
                                                : "Brak ustalonej normy"}
                                        </Typography>

                                        {!task.is_done && (
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{ whiteSpace: "nowrap" }}
                                            >
                                                Pozostało: {format(task._remaining_time)} h
                                            </Typography>
                                        )}
                                    </Stack>
                                </Box>
                            </Stack>
                        </ButtonBase>
                    </Paper>
                );
            })}
        </Stack>
    );
}

export default ProductionTasksList;