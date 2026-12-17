import React, { useState, useEffect, useMemo } from "react";
import { Alert, Grid, Box, Typography, LinearProgress, Button, ToggleButtonGroup, ToggleButton } from "@mui/material";
import { useRwd } from "../../context/RwdContext";
import { useAuth } from "../../context/AuthContext";

//Hooks
import useTasks from "./hooks/useTasks";
import useBrigades from "./hooks/useBrigades";
import useProcesses from "./hooks/useProcesses";
import useJiraIssueUserLogs from "./hooks/useJiraIssueUserLogs";

//DTO
import { makeUid } from './dto/jiraTaskDto';
import { brigadeEmployeesDto } from "./dto/brigadesDto";
import { structuresDto } from "./dto/structuresDto";
import { processesDto, buildMachineIndex, hasMachines } from "./dto/processesDto";
import { logDraftVo } from "./dto/logDraftVo";
import { makeControlTablesSchemas } from "./dto/makeControlTablesSchemas";

//Utils
import { defaultTime, REFERENCES } from "./utils";

import Manual from "../Manual";

import JiraTaskLookup from "./JiraTaskLookup";
import ProductOrderTaskLookup from "./ProductOrderTaskLookup";
import SelectedTasksList from "./SelectedTasksList";
import ProcessForm from "./ProcessForm";
import TimeForm from "./TimeForm";
import BrigadeEmployeesForm from "./BrigadeEmployeesForm";

import PowerTable from "../powerTable/powerTable";
import RenderLogErrors from "./RenderLogErrors";
import SubmitLogForm from "./SubmitLogForm";
import MachineIndexedForm from "./MachineIndexedForm";
import MissingReportsWarning from "./MissingReportsWarning";

const LogForm = ({ initialTasks = [], onTaskAdd = () => { }, reference = REFERENCES.JIRA }) => {

    const auth = useAuth();
    const { user } = auth;

    useEffect(() => {
        auth.refreshUser();
    }, []);

    if (!user) return <Alert severity="error">Brak danych użytkownika. Zaloguj się ponownie.</Alert>;
    if (!user.brigades.length) return <Alert severity="warning">Brak danych o pracownikach powiązanych z użytkownikiem</Alert>
    if (!user.processes.length) return <Alert severity="warning">Brak danych o procesach do raportownaia</Alert>

    const [time, setTime] = useState(defaultTime());
    const [showControlData, setShowControlData] = useState(false);
    const [reportMode, setReportMode] = useState('process'); // 'process' | 'machine'
    const [nonTaskRemarks, setNonTaskRemarks] = useState('');

    const handleSetTime = (value) => {
        setTime(value);
    }

    //Hooks
    const { height } = useRwd();

    const brigade = useBrigades({ initialTime: time, employees: brigadeEmployeesDto(user.brigades) });

    const singleUser = user.brigades.length === 1;

    const processesAfterDTO = processesDto(user.processes);
    const structures = structuresDto(user.structures);
    const canUseMachineMode = hasMachines(processesAfterDTO);

    const machineIndexedProcessesDTO =
        canUseMachineMode
            ? buildMachineIndex(processesAfterDTO)
            : [];

    useEffect(() => {
        if (!canUseMachineMode && reportMode === "machine") {
            setReportMode("process");
        }
    }, [canUseMachineMode, reportMode]);

    const processDefinitions = processesDto(user.processes);

    const productionTasksProcesses = processDefinitions?.filter(p => p.is_task) || [];

    const processes = useProcesses({
        processes: processDefinitions,
        onChange: null,
        employeeTimeMap: brigade.computed.employeeTimeMap,
        mode: reportMode
    });

    let requiresTasks = true;
    let requiresQuantity = true;
    let requiresRemarks = false;
    let isProduction = true;

    if (processes.data.selectedProcess) {
        requiresTasks = !Boolean(processes.data.selectedProcess.is_general);
        requiresQuantity = processes.data.selectedProcess.requires_quantity;
        requiresRemarks = processes.data.selectedProcess.requires_remarks;
        isProduction = processes.data.selectedProcess.is_production;
    }

    const tasks = useTasks({ requiresQuantity, requiresRemarks, requiresTasks, initialValues: { tasks: initialTasks }, reference, productionTasksProcesses: productionTasksProcesses });
    const draft = logDraftVo({
        tasksState: tasks.state.tasks,
        brigadesState: brigade.state.brigades,
        processesState: {
            selectedProcess: processes.data.selectedProcess,
            selectedMachine: processes.data.selectedMachine,
            machineTime: processes.state.machineTime,
            materialsReport: processes.state.materialsReport,
            materials: processes.data.materials,
            isRework: processes.state.isRework,
            structureId: processes.state.structureId,
        },
        nonTaskRemarks: nonTaskRemarks,
        reference
    });

    const log = useJiraIssueUserLogs(auth);

    const handleSubmit = async () => {
        await log.save(draft.logs);
        processes.actions.resetProcesses();
        tasks.actions.clearTasks();
        if (!singleUser) {
            brigade.actions.clearAll();
        }
    }

    const renderModeToggle = () => {
        if (!canUseMachineMode) return;
        return (<ToggleButtonGroup
            value={reportMode}
            exclusive
            onChange={(e, value) => value && setReportMode(value)}
            size="small"
            sx={{ my: 1 }}
            color="success"
        >
            <ToggleButton value="process">Tryb proces</ToggleButton>
            <ToggleButton value="machine">Tryb maszyna</ToggleButton>
        </ToggleButtonGroup>);
    }

    const renderControlTables = (show = true) => {
        if (!show) return null;
        if (!draft) return null;

        const tableSchemas = makeControlTablesSchemas({
            employees: brigade.state.brigades,
            selectedProcess: processes.data.selectedProcess,
            structures
        });

        if (!tableSchemas) return null;

        const tables = [
            {
                title: 'Czasy Pracownika',
                emptyText: 'Brak danych w kategorii: Czasy Pracownika',
                entityName: 'LogPreview_Operation',
                data: draft.logs.operationLogs,
                columnSchema: tableSchemas.operationLog
            },
            {
                title: 'Ilosci Produkcyjne',
                emptyText: 'Brak danych w kategorii: Ilości Produkcyjne',
                entityName: 'LogPreview_OutputsLogs',
                data: draft.logs.outputLogs,
                columnSchema: tableSchemas.outputLog
            },
            {
                title: 'Czasy Maszyn',
                emptyText: 'Brak danych w kategorii: Czasy Maszyn',
                entityName: 'LogPreview_MachineLogs',
                data: draft.logs.machineLogs,
                columnSchema: tableSchemas.machineLog
            },
            {
                title: 'Materiały',
                emptyText: 'Brak danych w kategorii: Materiały',
                entityName: 'LogPreview_MaterialsLogs',
                data: draft.logs.materialLogs,
                columnSchema: tableSchemas.materialLog
            }
        ];

        return (
            <Grid container>
                {tables.map(({ title, emptyText, entityName, data, columnSchema }) => {
                    const hasContent = Array.isArray(data) && data.length > 0;

                    return (
                        <Grid item size={12} key={entityName}>
                            <Box mt={2}>
                                {hasContent && <Typography variant="h6" gutterBottom>
                                    {title}
                                </Typography>}

                                {hasContent ? (
                                    <PowerTable
                                        entityName={entityName}
                                        data={data}
                                        rowHeight={60}
                                        columnSchema={columnSchema}
                                    />
                                ) : (
                                    <Alert severity="info">
                                        {emptyText}
                                    </Alert>
                                )}
                            </Box>
                        </Grid>
                    );
                })}
            </Grid>
        );
    };

    const renderForm = () => {
        // 'process' | 'machine'
        if (reportMode === 'process') {
            return <ProcessForm processes={processes} disabled={log.loading} structures={structures} />
        }
        if (reportMode === 'machine') {
            return <MachineIndexedForm processes={processes} settings={machineIndexedProcessesDTO} disabled={log.loading} />
        }
    }

    const renderTaskLookup = () => {
        switch (reference) {
            case REFERENCES.JIRA:
                return initialTasks.length === 0 && (
                    <JiraTaskLookup
                        onAdd={tasks.actions.addTask}
                        sx={{ width: "100%" }}
                    />
                );

            case REFERENCES.PRODUCT_ORDER:
                return initialTasks.length === 0 && (<ProductOrderTaskLookup
                        onAdd={tasks.actions.addTask}
                        sx={{ width: "100%" }}
                    />
                );

            default:
                return null;
        }
    };

    return <Box mt={3} sx={{ width: '100%', height: height - 112, overflowY: 'auto', pr: 2 }}>
        <MissingReportsWarning report={user?.worklog} />
        <Grid container spacing={2} alignItems="flex-start" sx={{ mb: 3 }}>
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <Grid container spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item sx={{ flexShrink: 0 }}>
                        <Manual name="LogFormDoc" iconOnly />
                    </Grid>

                    <Grid item zeroMinWidth sx={{ flexGrow: 1 }}>
                        {renderTaskLookup()}
                    </Grid>
                </Grid>

                <SelectedTasksList
                    tasks={tasks}
                    reference={reference}
                    requiresTasks={requiresTasks}
                    sx={{ mb: 2 }}
                    showDelete={initialTasks.length === 0}
                    settings={processes.settings.tasks}
                    nonTaskRemarks={nonTaskRemarks}
                    setNonTaskRemarks={setNonTaskRemarks}
                />
                {renderModeToggle()}
                {renderForm()}
                <RenderLogErrors errors={draft?.meta?.errors} sx={{ my: 2, width: '100%', maxWidth: '100%' }} />
            </Grid>

            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                {brigade.state.brigades.length > 1 && <TimeForm onChange={handleSetTime} value={time} sx={{ my: 2 }} />}
                <BrigadeEmployeesForm
                    employees={brigade.state.brigades}
                    selectedIds={brigade.computed.selectedIds}
                    employeeTimes={brigade.computed.employeeTimeMapAll ?? brigade.computed.employeeTimeMap}
                    initialTime={time}
                    onToggle={brigade.actions.toggleSelected}
                    onSelectAll={brigade.actions.selectAll}
                    onClear={brigade.actions.clearAll}
                    onEmployeeTimeChange={brigade.actions.setEmployeeTime}
                />
                <Button
                    onClick={() => setShowControlData(!showControlData)}
                    color={showControlData ? 'warning' : 'primary'}
                    size="small"
                    sx={{ width: '100%' }}
                    variant="outlined"
                >
                    {showControlData ? 'Ukryj dane kontrolne' : 'Pokaż dane kontrolne'}
                </Button>
            </Grid>
            <Grid item size={12}>
                <SubmitLogForm
                    dataErrors={draft?.meta?.errors}
                    logError={log.error}
                    result={log.result}
                    loading={log.loading}
                    onSave={handleSubmit}
                    onClear={() => log.clear()}
                />
            </Grid>
        </Grid>

        {renderControlTables(showControlData)}
    </Box>;
}

export default LogForm;