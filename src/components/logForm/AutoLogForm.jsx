import React, { useState } from "react";

import {
    Box,
    Stack,
    Grid,
    Alert,
    Button,
    TextField,
    MenuItem,
    Typography,
    Checkbox,
    LinearProgress,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TableContainer,
    Paper,
} from "@mui/material";

import { useAuth } from "../../context/AuthContext";
import http from "../../http";

import useJiraIssueUserLogs from "./hooks/useJiraIssueUserLogs";

import { brigadeEmployeesDto } from "./dto/brigadesDto";
import { processesDto } from "./dto/processesDto";
import { autoLogDraftVo } from "./dto/autoLogDraftVo";

import { defaultTime } from "./utils";

import TimeForm from "./TimeForm";
import SubmitLogForm from "./SubmitLogForm";
import RenderLogErrors from "./RenderLogErrors";
import MissingReportsWarning from "./MissingReportsWarning";

const AutoLogForm = () => {
    const auth = useAuth();
    const { user } = auth;

    const log = useJiraIssueUserLogs(auth);

    const [time, setTime] = useState(defaultTime);
    const [processId, setProcessId] = useState("");
    const [remarks, setRemarks] = useState("");

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const employees = brigadeEmployeesDto(user?.brigades);

    const employee = employees.length === 1
        ? employees[0]
        : null;

    const processes = processesDto(user?.processes);

    const process = processes.find(
        p => Number(p.id) === Number(processId)
    );

    const structureId = process?.structureId;

    const draft = autoLogDraftVo({
        activities,
        employee,
        process,
        structureId,
        time,
        remarks,
    });

    const busy = loading || log.loading;

    const canFetch =
        time.date &&
        /^([01]\d|2[0-3])[0-5]\d$/.test(time.start) &&
        /^([01]\d|2[0-3])[0-5]\d$/.test(time.end) &&
        time.end > time.start;

    const handleTimeChange = (value) => {
        setTime(value);
        setActivities([]);
        setError(null);
    };

    const fetchActivities = async () => {
        if (!canFetch || busy) return;

        setLoading(true);
        setError(null);
        setActivities([]);

        try {
            const res = await http.get(
                `/user_activity/project_activity.php?date=${time.date}`
            );

            if (!Array.isArray(res)) {
                throw new Error("Nieprawidłowa odpowiedź API.");
            }

            setActivities(res.map(row => ({
                ...row,
                activity_count: Number(row.activity_count),
                isSelected: true,
            })));
        } catch (err) {
            setError(
                err?.message || "Nie udało się pobrać aktywności."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = (entity, id) => {
        setActivities(prev => prev.map(row =>
            row.entity === entity && row.id_ref === id
                ? { ...row, isSelected: !row.isSelected }
                : row
        ));
    };

    const handleSubmit = async () => {
        if (!draft.meta.valid || busy) return;

        await log.save(draft.logs);
    };

    if (!user) {
        return <Alert severity="error">
            Brak danych użytkownika.
        </Alert>;
    }

    if (!employee) {
        return <Alert severity="warning">
            Automatyczne raportowanie wymaga jednoznacznego
            powiązania użytkownika z pracownikiem.
        </Alert>;
    }

    if (!processes.length) {
        return <Alert severity="warning">
            Brak dostępnych procesów do automatycznego raportowania.
        </Alert>;
    }

    return (
        <Stack spacing={2} sx={{ mt: 2, width: "100%" }}>

            <MissingReportsWarning report={user.worklog} />

            <Typography variant="h6">
                Automatyczne raportowanie pracy
            </Typography>

            <Alert severity="info">
                {employee.fullName} — czas pracy zostanie
                rozdzielony proporcjonalnie do liczby
                aktywności w projektach i zleceniach.
            </Alert>

            <TimeForm
                value={time}
                onChange={handleTimeChange}
                disabled={busy}
            />

            <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <TextField
                        select
                        fullWidth
                        size="small"
                        label="Proces"
                        value={processId}
                        disabled={busy}
                        onChange={e => setProcessId(e.target.value)}
                    >
                        {processes.map(p => (
                            <MenuItem key={p.id} value={p.id}>
                                {p.name}
                            </MenuItem>
                        ))}
                    </TextField>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Button
                        fullWidth
                        variant="outlined"
                        disabled={!canFetch || busy}
                        onClick={fetchActivities}
                    >
                        Pobierz aktywności
                    </Button>
                </Grid>
            </Grid>

            <TextField
                label="Uwagi"
                size="small"
                fullWidth
                value={remarks}
                disabled={busy}
                required={Boolean(process?.requires_remarks)}
                onChange={e => setRemarks(e.target.value)}
            />

            {loading && <LinearProgress />}

            {error && <Alert severity="error">{error}</Alert>}

            {activities.length > 0 && (
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell padding="checkbox" />
                                <TableCell>Projekt / zlecenie</TableCell>
                                <TableCell align="right">Aktywności</TableCell>
                                <TableCell align="right">Udział</TableCell>
                                <TableCell align="right">Czas [h]</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {activities.map(row => {
                                const allocation = draft.preview.find(p =>
                                    p.entity === row.entity &&
                                    p.id_ref === row.id_ref
                                );

                                return (
                                    <TableRow
                                        key={`${row.entity}:${row.id_ref}`}
                                        sx={{
                                            opacity: row.isSelected ? 1 : 0.45,
                                        }}
                                    >
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                size="small"
                                                checked={row.isSelected}
                                                disabled={busy}
                                                onChange={() =>
                                                    handleToggle(row.entity, row.id_ref)
                                                }
                                            />
                                        </TableCell>

                                        <TableCell>
                                            <Typography variant="body2">
                                                {row.name || `#${row.id_ref}`}
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {row.entity} · {row.key || row.id_ref}
                                            </Typography>
                                        </TableCell>

                                        <TableCell align="right">
                                            {row.activity_count}
                                        </TableCell>

                                        <TableCell align="right">
                                            {((allocation?.ratio ?? 0) * 100).toFixed(1)}%
                                        </TableCell>

                                        <TableCell align="right">
                                            {(allocation?.duration ?? 0).toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}

                            <TableRow>
                                <TableCell colSpan={2}>
                                    <strong>Razem</strong>
                                </TableCell>

                                <TableCell align="right">
                                    {activities
                                        .filter(r => r.isSelected)
                                        .reduce((sum, r) => sum + r.activity_count, 0)}
                                </TableCell>

                                <TableCell align="right">
                                    {draft.meta.valid ? "100%" : "—"}
                                </TableCell>

                                <TableCell align="right">
                                    {((draft.meta.totalMinutes ?? 0) / 60).toFixed(2)}
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Box>
                <RenderLogErrors errors={draft.meta.errors} />

                <SubmitLogForm
                    dataErrors={draft.meta.errors}
                    logError={log.error}
                    result={log.result}
                    loading={busy}
                    onSave={handleSubmit}
                    onClear={log.clear}
                />
            </Box>

        </Stack>
    );
};

export default AutoLogForm;