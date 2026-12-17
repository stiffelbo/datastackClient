import { useState, useEffect } from 'react';
import { REFERENCES } from '../utils';
import { mapJiraTaskResponseToDto, mapProductOrderToDto, makeUid } from '../dto/jiraTaskDto';

export function getTaskIdentity(task) {
    return task?.genId ?? null;
}

export function getTaskSourceIdentity(task) {
    return task?.jiraId ?? task?.id ?? task?.jiraKey ?? null;
}

function getTaskKey(task) {
    if (!task || typeof task !== 'object') return '';

    return (
        task.jira_key ??
        task.key ??
        task.task ??
        ''
    );
}

function normalizeTask(task, reference = REFERENCES.JIRA, productionTasksProcesses = []) {
    if (!task || typeof task !== 'object') return null;

    if (Object.prototype.hasOwnProperty.call(task, 'report')) {
        return {
            ...task,
            genId: task.genId ?? makeUid(),
        };
    }

    switch (reference) {
        case REFERENCES.JIRA:
            return mapJiraTaskResponseToDto({ data: task, productionTasksProcesses: productionTasksProcesses });

        case REFERENCES.PRODUCT_ORDER:
            return mapProductOrderToDto({ data: task, productionTasksProcesses: productionTasksProcesses });

        default:
            return null;
    }
}

function updateTaskReport(taskOrId, patch) {
    const identity =
        typeof taskOrId === "object"
            ? getTaskIdentity(taskOrId)
            : taskOrId;

    if (!identity) return;

    setTasks((prev) =>
        prev.map((task) =>
            getTaskIdentity(task) === identity
                ? {
                    ...task,
                    report: {
                        ...task.report,
                        ...patch,
                    },
                }
                : task
        )
    );
}

function moveArrayItem(array, fromIndex, toIndex) {
    if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= array.length ||
        toIndex >= array.length
    ) {
        return array;
    }

    const next = [...array];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);

    return next;
}

export default function useTasks({ onSubmit, initialValues = {}, requiresQuantity = true, requiresRemarks = false, requiresTasks = false, reference, productionTasksProcesses }) {

    console.log(productionTasksProcesses);
    const [tasks, setTasks] = useState(
        Array.isArray(initialValues.tasks)
            ? initialValues.tasks.map(task => normalizeTask(task, reference, productionTasksProcesses)).filter(Boolean)
            : []
    );

    const initialTasksKey = Array.isArray(initialValues.tasks)
        ? initialValues.tasks.map(getTaskIdentity).join('|')
        : '';

    useEffect(() => {
        setTasks(
            Array.isArray(initialValues.tasks)
                ? initialValues.tasks.map(task => normalizeTask(task, reference, productionTasksProcesses)).filter(Boolean)
                : []
        );
    }, [initialTasksKey, reference]);

    function hasTask(taskOrId) {
        const identity =
            typeof taskOrId === 'object'
                ? getTaskIdentity(taskOrId)
                : taskOrId;

        if (!identity) return false;

        return tasks.some((task) => getTaskIdentity(task) === identity);
    }


    function getTaskById(taskOrId) {
        const identity =
            typeof taskOrId === 'object'
                ? getTaskIdentity(taskOrId)
                : taskOrId;

        if (!identity) return null;

        return tasks.find((task) => getTaskIdentity(task) === identity) ?? null;
    }

    function addTask(task) {
        if (!task || typeof task !== "object") return;

        const normalized = normalizeTask(task, reference, productionTasksProcesses);
        if (!normalized) return;

        setTasks((prev) => [
            ...prev,
            {
                ...normalized,
                genId: makeUid(),
            },
        ]);
    }

    function removeTask(taskOrId) {
        const identity =
            typeof taskOrId === 'object'
                ? getTaskIdentity(taskOrId)
                : taskOrId;

        if (!identity) return;

        setTasks((prev) =>
            prev.filter((task) => getTaskIdentity(task) !== identity)
        );
    }

    function updateTaskReport(taskOrId, patch) {
        const identity =
            typeof taskOrId === "object"
                ? getTaskIdentity(taskOrId)
                : taskOrId;

        if (!identity) return;

        setTasks((prev) =>
            prev.map((task) =>
                getTaskIdentity(task) === identity
                    ? {
                        ...task,
                        report: {
                            ...task.report,
                            ...patch,
                        },
                    }
                    : task
            )
        );
    }

    function setTaskQuantity(taskOrId, quantity) {
        updateTaskReport(taskOrId, { quantity });
    }

    function setTaskQuantityGood(taskOrId, quantityGood) {
        updateTaskReport(taskOrId, { quantityGood });
    }

    function setTaskQuantityScrap(taskOrId, quantityScrap) {
        updateTaskReport(taskOrId, { quantityScrap });
    }

    function setTaskIsRework(taskOrId, is_rework) {
        updateTaskReport(taskOrId, { is_rework });
    }

    function setTaskRemarks(taskOrId, remarks) {
        updateTaskReport(taskOrId, { remarks });
    }

    function setTaskRequiresQuantity(taskOrId, requiresQuantity) {
        updateTaskReport(taskOrId, { requiresQuantity });
    }

    function setTaskRequiresRemarks(taskOrId, requiresRemarks) {
        updateTaskReport(taskOrId, { requiresRemarks });
    }

    function setTaskDividerFactor(taskOrId, dividerFactor) {
        updateTaskReport(taskOrId, { dividerFactor });
    }

    function setTaskProductionTaskId(taskOrId, productionTaskId = null) {
        updateTaskReport(taskOrId, { productionTaskId });
    }

    function clearTasks() {
        setTasks([]);
    }

    function replaceTasks(nextTasks) {
        setTasks(
            Array.isArray(nextTasks)
                ? nextTasks
                    .map(task => normalizeTask(task, reference, productionTasksProcesses))
                    .filter(Boolean)
                : []
        );
    }

    function moveTask(taskOrId, direction) {
        const identity =
            typeof taskOrId === "object"
                ? getTaskIdentity(taskOrId)
                : taskOrId;

        if (!identity) return;

        setTasks((prev) => {
            const currentIndex = prev.findIndex(
                (task) => getTaskIdentity(task) === identity
            );

            if (currentIndex === -1) return prev;

            const nextIndex =
                direction === "up"
                    ? currentIndex - 1
                    : currentIndex + 1;

            return moveArrayItem(prev, currentIndex, nextIndex);
        });
    }

    function moveTaskUp(taskOrId) {
        moveTask(taskOrId, "up");
    }

    function moveTaskDown(taskOrId) {
        moveTask(taskOrId, "down");
    }

    function submit() {
        if (typeof onSubmit !== 'function') return;

        onSubmit({
            tasks,
        });
    }

    //Computed

    const taskKeys = tasks
        .map((task) => getTaskKey(task))
        .filter(Boolean);

    const taskIds = tasks
        .map((task) => task.jira_id ?? task.id ?? null)
        .filter(Boolean);

    const totalQuantity = tasks.reduce(
        (sum, task) => sum + Number(task?.report?.quantity || 0),
        0
    );

    const totalQuantityGood = tasks.reduce(
        (sum, task) => sum + Number(task?.report?.quantityGood || 0),
        0
    );

    const totalQuantityScrap = tasks.reduce(
        (sum, task) => sum + Number(task?.report?.quantityScrap || 0),
        0
    );

    const totalDividerFactor = tasks.reduce(
        (sum, task) => sum + Number(task?.report?.dividerFactor || 0),
        0
    );

    return {
        state: {
            tasks,
        },

        actions: {
            addTask,
            removeTask,
            clearTasks,
            replaceTasks,
            submit,
            updateTaskReport,
            setTaskQuantity,
            setTaskQuantityGood,
            setTaskQuantityScrap,
            setTaskIsRework,
            setTaskRemarks,
            setTaskRequiresQuantity,
            setTaskRequiresRemarks,
            setTaskDividerFactor,
            setTaskProductionTaskId,
            moveTask,
            moveTaskUp,
            moveTaskDown,
        },

        getters: {
            hasTask,
            getTaskById,
        },

        computed: {
            hasTasks: tasks.length > 0,
            tasksCount: tasks.length,
            taskKeys,
            taskIds,
            totalQuantity,
            totalQuantityGood,
            totalQuantityScrap,
            totalDividerFactor
        },
    };
}