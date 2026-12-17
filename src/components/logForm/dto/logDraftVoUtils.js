import { normalizeTimeValue } from "../utils";

export function safeArray(value) {
    return Array.isArray(value) ? value : [];
}

export function round2(value) {
    return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

export function round4(value) {
    return Math.round((Number(value || 0) + Number.EPSILON) * 10000) / 10000;
}

export function getTaskQuantity(task) {
    return Number(task?.report?.quantity || 0);
}

export function getTaskQuantityGood(task) {
    return Number(task?.report?.quantityGood || 0);
}

export function getTaskQuantityScrap(task) {
    return Number(task?.report?.quantityScrap || 0);
}

export function getTaskRemarks(task) {
    return task?.report?.remarks ?? null;
}

export function getTaskIsRework(task) {
    return Boolean(task?.report?.is_rework);
}

export function getTaskProductionTaskId(task) {
    return task?.report?.productionTaskId ?? null;
}

export function getTimeDuration(time) {
    return Number(time?.duration || 0);
}

export function splitDurationByRatio(duration, ratio) {
    return round2(Number(duration || 0) * Number(ratio || 0));
}

export function splitAmountByRatio(amount, ratio) {
    return round4(Number(amount || 0) * Number(ratio || 0));
}

export function getTaskDividerFactor(task) {
    return Number(task?.report?.dividerFactor || 0);
}

export function getTaskAllocations(
    tasks = [],
    {
        requiresQuantity = true,
        useDividerFactor = false,
    } = {}
) {
    const normalized = safeArray(tasks)
        .map((task) => {
            const rawQuantity = getTaskQuantity(task);
            const rawDividerFactor = getTaskDividerFactor(task);

            const quantity = requiresQuantity
                ? rawQuantity
                : rawQuantity > 0
                    ? rawQuantity
                    : 1;

            const allocationBase = useDividerFactor
                ? rawDividerFactor
                : quantity;

            return {
                task,
                quantity,
                dividerFactor: rawDividerFactor,
                allocationBase,
            };
        })
        .filter((item) => item.allocationBase > 0);

    const totalAllocationBase = normalized.reduce(
        (sum, item) => sum + item.allocationBase,
        0
    );

    if (!totalAllocationBase) return [];

    return normalized.map((item) => ({
        task: item.task,
        quantity: item.quantity,
        dividerFactor: item.dividerFactor,
        ratio: item.allocationBase / totalAllocationBase,
    }));
}



export function roundToStepDown(value, step) {
    const normalizedStep = Number(step || 0);
    const normalizedValue = Number(value || 0);

    if (!normalizedStep || normalizedStep <= 0) {
        return round4(normalizedValue);
    }

    const units = Math.floor(normalizedValue / normalizedStep);
    return round4(units * normalizedStep);
}

export function allocateAmountsByRatioWithStep(
    total,
    ratios = [],
    step = 0.01
) {
    const safeTotal = Number(total || 0);
    const safeStep = Number(step || 0.01);
    const safeRatios = safeArray(ratios).map((ratio) =>
        Math.max(0, Number(ratio || 0))
    );

    if (!safeRatios.length) {
        return [];
    }

    if (safeTotal <= 0) {
        return safeRatios.map(() => 0);
    }

    if (!Number.isFinite(safeStep) || safeStep <= 0) {
        throw new Error(`Niepoprawny step materiału: ${step}`);
    }

    const ratioSum = safeRatios.reduce(
        (sum, ratio) => sum + ratio,
        0
    );

    if (ratioSum <= 0) {
        return safeRatios.map(() => 0);
    }

    /*
     * WAŻNE:
     *
     * Ilość raportowana musi być zgodna ze step.
     *
     * step = 1
     * total = 400
     * => 400 jednostek
     *
     * step = 0.1
     * total = 12.5
     * => 125 jednostek
     */
    const rawTotalUnits = safeTotal / safeStep;
    const totalUnits = Math.round(rawTotalUnits);

    /*
     * Nie pozwalamy helperowi po cichu zmienić ilości.
     *
     * Np. total=5.5 i step=1 nie może nagle
     * zostać potraktowane jako 6.
     */
    if (Math.abs(rawTotalUnits - totalUnits) > 1e-8) {
        throw new Error(
            `Ilość ${safeTotal} nie jest zgodna ze step ${safeStep}.`
        );
    }

    const normalizedRatios = safeRatios.map(
        (ratio) => ratio / ratioSum
    );

    const rawUnits = normalizedRatios.map(
        (ratio) => totalUnits * ratio
    );

    /*
     * Najpierw bierzemy pełne jednostki.
     */
    const allocatedUnits = rawUnits.map((units) =>
        Math.floor(units)
    );

    /*
     * Następnie MUSIMY rozdać wszystkie pozostałe jednostki.
     */
    let unitsLeft =
        totalUnits -
        allocatedUnits.reduce((sum, units) => sum + units, 0);

    /*
     * Largest remainder method:
     * dodatkowe jednostki dostają alokacje,
     * które straciły najwięcej przez floor().
     */
    const remainderOrder = rawUnits
        .map((units, index) => ({
            index,
            remainder: units - Math.floor(units),
        }))
        .sort((a, b) => {
            if (b.remainder !== a.remainder) {
                return b.remainder - a.remainder;
            }

            // stabilny tie-break
            return a.index - b.index;
        });

    let cursor = 0;

    while (unitsLeft > 0) {
        const target =
            remainderOrder[cursor % remainderOrder.length];

        allocatedUnits[target.index] += 1;

        unitsLeft -= 1;
        cursor += 1;
    }

    return allocatedUnits.map((units) =>
        round4(units * safeStep)
    );
}

export function allocateAmountByRatioWithStep(
    amount,
    allocations = [],
    step = 0.01
) {
    const safeAllocations = safeArray(allocations);

    if (!safeAllocations.length) {
        return [];
    }

    const allocatedAmounts =
        allocateAmountsByRatioWithStep(
            amount,
            safeAllocations.map(
                (allocation) => allocation.ratio
            ),
            step
        );

    return safeAllocations.map((allocation, index) => ({
        ...allocation,
        allocatedAmount: allocatedAmounts[index],
    }));
}

export function allocateIntegerAcrossPeople(total, items = []) {
    const safeItems = safeArray(items);
    const normalizedTotal = Math.max(0, parseInt(Number(total || 0), 10) || 0);

    if (!safeItems.length) return [];
    if (!normalizedTotal) {
        return safeItems.map((item) => ({
            ...item,
            allocatedInt: 0,
        }));
    }

    const base = Math.floor(normalizedTotal / safeItems.length);
    const remainder = normalizedTotal % safeItems.length;

    return safeItems.map((item, index) => ({
        ...item,
        allocatedInt: base + (index < remainder ? 1 : 0),
    }));
}

export function allocateAmountAcrossPeopleWithStep(total, employees = [], step = 0.01) {
    const safeEmployees = safeArray(employees);
    const totalAmount = Number(total || 0);

    if (!safeEmployees.length) return [];
    if (!totalAmount) {
        return safeEmployees.map((employee) => ({
            employee,
            allocatedAmount: 0,
        }));
    }

    const employeeRatio = 1 / safeEmployees.length;

    return allocateAmountByRatioWithStep(
        totalAmount,
        safeEmployees.map((employee) => ({
            employee,
            ratio: employeeRatio,
        })),
        step
    ).map((allocation) => ({
        employee: allocation.employee,
        allocatedAmount: allocation.allocatedAmount,
    }));
}

export function getOutputWorkDate(selectedEmployees = [], machineTime = null) {
    const firstEmployeeDate = selectedEmployees?.[0]?.time?.date ?? null;
    const machineDate = machineTime?.date ?? null;

    return firstEmployeeDate || machineDate || null;
}

export function timeToMinutes(value) {
    const time = String(value ?? "").padStart(4, "0");

    const hours = Number(time.slice(0, 2));
    const minutes = Number(time.slice(2, 4));

    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

    return hours * 60 + minutes;
}

export function minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return `${String(hours).padStart(2, "0")}${String(mins).padStart(2, "0")}`;
}

export function splitTimeSequentially(time, allocations = []) {
    const startMinutes = timeToMinutes(time?.start);

    if (startMinutes === null) return [];

    const totalMinutes = Math.round(Number(time?.duration || 0) * 60);
    let cursor = startMinutes;

    return allocations.map((allocation, index) => {
        const isLast = index === allocations.length - 1;

        const minutes = isLast
            ? startMinutes + totalMinutes - cursor
            : Math.round(totalMinutes * Number(allocation.ratio || 0));

        const start = cursor;
        const end = cursor + minutes;

        cursor = end;

        return {
            allocation,
            time: {
                ...time,
                start: minutesToTime(start),
                end: minutesToTime(end),
                duration: round2(minutes / 60),
            },
        };
    });
}

export function buildPreview({
    selectedProcess,
    selectedMachine,
    selectedEmployees,
    selectedTasks,
    materials,
    allocations,
    operationLogs,
    machineLogs,
    materialLogs,
    outputLogs,
    requiresTasks,
    requiresQuantity,
    requiresRemarks,
    isRework
}) {
    return {
        process: selectedProcess
            ? {
                id: selectedProcess.id,
                name: selectedProcess.name,
                isTask: Boolean(selectedProcess.is_task),
                requiresQuantity: Boolean(selectedProcess.requires_quantity),
                requiresRemarks: Boolean(selectedProcess.requires_remarks),
            }
            : null,

        machine: selectedMachine
            ? {
                id: selectedMachine.id,
                name: selectedMachine.name,
            }
            : null,

        flags: {
            requiresTasks,
            requiresQuantity,
            requiresRemarks,
            isRework,
        },

        employees: selectedEmployees.map((employee) => ({
            id: employee.id,
            name:
                employee.fullName ??
                `${employee.firstName ?? ""} ${employee.lastName ?? ""}`.trim(),
            time: normalizeTimeValue(employee.time),
        })),

        tasks: selectedTasks.map((task) => ({
            id: task.id,
            jiraKey: task.jiraKey,
            name: task.name,
            quantity: task?.report?.quantity ?? null,
            quantityGood: task?.report?.quantityGood ?? null,
            quantityScrap: task?.report?.quantityScrap ?? null,
            remarks: task?.report?.remarks ?? null,
            is_rework: task?.report?.is_rework ?? false,
        })),

        materials: materials.map((material) => ({
            id: material.id,
            name: material.name,
            unit: material.unit,
            required: material.required,
        })),

        allocations: allocations.map((item) => ({
            taskId: item.task.id,
            jiraKey: item.task.jiraKey,
            quantity: item.quantity,
            ratio: round4(item.ratio),
        })),

        counts: {
            operationLogs: operationLogs.length,
            machineLogs: machineLogs.length,
            materialLogs: materialLogs.length,
            outputLogs: outputLogs.length,
        },
    };
}

export function buildValidation({
    selectedTasks,
    selectedEmployees,
    selectedProcess,
    selectedMachine,
    materials,
    materialsReport,
    requiresTasks,
    requiresQuantity,
    requiresRemarks,
    allocations
}) {
    const errors = [];

    if (!selectedProcess) {
        errors.push("Brak wybranego procesu.");
    }

    if (!selectedEmployees.length) {
        errors.push("Brak wybranych pracowników.");
    }

    if (requiresTasks && !selectedTasks.length) {
        errors.push("Brak wybranych tasków.");
    }

    if (requiresTasks && requiresQuantity) {
        const missingQuantity = selectedTasks.some(
            (task) => !Number(task?.report?.quantity || 0)
        );

        if (missingQuantity) {
            errors.push("Każdy task musi mieć uzupełnioną ilość czynności.");
        }
    }

    if (requiresTasks && requiresRemarks) {
        const missingRemarks = selectedTasks.some(
            (task) => !(task?.report?.remarks ?? "").trim()
        );

        if (missingRemarks) {
            errors.push("Każdy task musi mieć uzupełnione uwagi.");
        }
    }

    if (requiresTasks && selectedProcess?.machines?.length > 0 && !selectedMachine) {
        errors.push("Proces wymaga wyboru maszyny.");
    }

    const requiredMaterials = materials.filter((item) => item.required);

    requiredMaterials.forEach((material) => {
        const row = materialsReport?.[material.id];
        const qty = Number(row?.qty || 0);

        if (!qty) {
            errors.push(`Materiał wymagany bez ilości: ${material.name}.`);
        }
    });

    if (selectedProcess?.requires_material) {
        const sumQty = Object.keys(materialsReport).reduce((acc, key) => {
            return acc += +materialsReport[key]?.qty || 0;
        }, 0);

        if (sumQty === 0) {
            errors.push("Proces wymaga minimum jednej wypełnionej Ilosci materiału");
        }
    }

    const isProduction = Boolean(selectedProcess?.is_production);

    const hasMaterialQty = Object.keys(materialsReport).some((key) => {
        const row = materialsReport[key];

        return (
            Number(row?.qty || 0) > 0 ||
            Number(row?.wasteQty || 0) > 0
        );
    });

    if (isProduction && hasMaterialQty && selectedTasks.length) {
        const missingGoodOrScrapQty = selectedTasks.some((task) => {
            const quantityGood = Number(task?.report?.quantityGood || 0);
            const quantityScrap = Number(task?.report?.quantityScrap || 0);

            return quantityGood + quantityScrap <= 0;
        });

        if (missingGoodOrScrapQty) {
            errors.push(
                "Dla produkcji z materiałem każdy task musi mieć uzupełnioną ilość dobrą lub brak."
            );
        }
    }

    if (isProduction && selectedTasks.length) {
        const missingDividerFactor = selectedTasks.some(
            (task) => Number(task?.report?.dividerFactor || 0) <= 0
        );

        if (missingDividerFactor) {
            errors.push("Dla produkcji każdy task musi mieć uzupełniony współczynnik podziału.");
        }
    }

    if (selectedTasks.length && !allocations.length) {
        errors.push(
            requiresQuantity
                ? "Brak poprawnej alokacji tasków. Uzupełnij ilości."
                : "Brak poprawnej alokacji tasków."
        );
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

export function splitAmountPreservingTotal(
    total,
    ratios,
    step = 0.01
) {
    const safeTotal = Number(total || 0);
    const safeStep = Number(step || 0.01);

    if (!safeTotal || !ratios.length) {
        return ratios.map(() => 0);
    }

    let remaining = safeTotal;

    return ratios.map((ratio, index) => {
        const isLast = index === ratios.length - 1;

        if (isLast) {
            return round4(remaining);
        }

        const amount = roundToStepDown(
            safeTotal * Number(ratio || 0),
            safeStep
        );

        remaining = round4(remaining - amount);

        return amount;
    });
}