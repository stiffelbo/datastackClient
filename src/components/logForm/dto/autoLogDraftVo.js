import { operationLogDto } from "./operationLogDto";
import { REFERENCES } from "../utils";

const TIME_STEP = 0.05;
const MINUTES_STEP = 3;

const toMinutes = (value) => {
    if (!/^\d{4}$/.test(value ?? "")) return null;

    const h = Number(value.slice(0, 2));
    const m = Number(value.slice(2, 4));

    if (h > 23 || m > 59) return null;

    return h * 60 + m;
};

const toHHMM = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;

    return `${String(h).padStart(2, "0")}${String(m).padStart(2, "0")}`;
};

export function autoLogDraftVo({
    activities = [],
    employee,
    process,
    structureId,
    time,
    remarks = "",
}) {
    const errors = [];

    const start = toMinutes(time?.start);
    const end = toMinutes(time?.end);

    const validTime =
        time?.date &&
        start !== null &&
        end !== null &&
        end > start;

    const selected = activities.filter(row =>
        row.isSelected !== false &&
        Number(row.activity_count) > 0 &&
        Number(row.id_ref) > 0 &&
        Object.values(REFERENCES).includes(row.entity)
    );

    const totalCount = selected.reduce(
        (sum, row) => sum + Number(row.activity_count), 0
    );

    if (!validTime) errors.push("Podaj poprawny przedział czasu.");
    if (!employee?.id) errors.push("Brak pracownika.");
    if (!process?.id) errors.push("Wybierz proces.");
    if (!structureId) errors.push("Wybierz strukturę.");
    if (!totalCount) errors.push("Brak aktywności do zaraportowania.");

    if (process?.requires_remarks && !remarks.trim()) {
        errors.push("Uzupełnij uwagi.");
    }

    const logs = {
        operationLogs: [],
        machineLogs: [],
        materialLogs: [],
        outputLogs: [],
    };

    const preview = [];

    if (errors.length) {
        return { logs, preview, meta: { valid: false, errors } };
    }

    const totalMinutes = end - start;
    const totalSteps = Math.round(totalMinutes / MINUTES_STEP);

    let cumulativeCount = 0;
    let allocatedSteps = 0;
    let cursor = start;

    selected.forEach(row => {
        const count = Number(row.activity_count);
        const ratio = count / totalCount;

        cumulativeCount += count;

        const cumulativeSteps = Math.round(
            totalSteps * cumulativeCount / totalCount
        );

        const steps = cumulativeSteps - allocatedSteps;
        const minutes = steps * MINUTES_STEP;
        const duration = Number((steps * TIME_STEP).toFixed(2));

        const nextCursor = cursor + minutes;

        const taskTime = {
            date: time.date,
            start: toHHMM(cursor),
            end: toHHMM(nextCursor),
            duration,
        };

        allocatedSteps = cumulativeSteps;
        cursor = nextCursor;

        preview.push({
            ...row,
            ratio,
            minutes,
            ...taskTime,
        });

        if (steps <= 0) return;

        logs.operationLogs.push(operationLogDto({
            reference: row.entity,
            task: {
                id: row.id_ref,
                jiraKey: row.key,
                key: row.key,
            },
            employee,
            process,
            time: taskTime,
            structureId,
            remarks,
            qty: 1,
        }));
    });

    return {
        logs,
        preview,
        meta: {
            valid: true,
            errors: [],
            totalCount,
            totalMinutes: totalSteps * MINUTES_STEP,
        },
    };
}