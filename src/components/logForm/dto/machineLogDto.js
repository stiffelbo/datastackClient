import {
    REFERENCES,
    buildDateTimeFromTimeValue,
    toStringOrNull,
    toIntOrNull,
    toBool01,
} from "../utils";

export function machineLogDto({
    reference = REFERENCES.JIRA,
    task,
    employee,
    process,
    machine,
    time,
    structureId,
    periodId,
    productionTaskId = null,
    usageKind = null,
    isSetup = false,
    isRepair = false,
    remarks = null,
}) {
    const timeFields = buildDateTimeFromTimeValue(time);

    const isJira = reference === REFERENCES.JIRA;
    const isProductOrder = reference === REFERENCES.PRODUCT_ORDER;

    return {
        work_date: timeFields.work_date,
        task: toStringOrNull(isProductOrder ? task?.key : task?.jiraKey),
        employee_id: toIntOrNull(employee?.id),
        process_id: toIntOrNull(process?.id),
        structure_id: toIntOrNull(structureId),
        machine_id: toIntOrNull(machine?.id),
        duration_decimal: timeFields.duration_decimal ?? 0,
        start_time: timeFields.start_time,
        end_time: timeFields.end_time,
        usage_kind: toStringOrNull(usageKind),
        is_setup: toBool01(isSetup),
        is_repair: toBool01(isRepair),
        remarks: toStringOrNull(remarks),

        production_task_id: toIntOrNull(productionTaskId),
        issue_id: isJira ? toIntOrNull(task?.id) : null,
        product_order_id: isProductOrder ? toIntOrNull(task?.id) : null,
    };
}