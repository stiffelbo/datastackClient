const num = (value) => {
    if (value == null || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
};

const json = (value) => {
    if (value == null) return null;
    try {
        return typeof value === 'string' ? JSON.parse(value) : value;
    } catch {
        return null;
    }
};

const values = (value) =>
    value && typeof value === 'object' ? Object.values(value) : null;

const round = (n) => Math.round(n * 100) / 100;
const sum = (a, b) => a != null && b != null ? round(a + b) : null;
const ratio = (a, b) => a != null && b != null && b > 0 ? round(a / b) : null;
const pct = (a, b) => a != null && b != null && b > 0 ? round(a / b * 100) : null;

const distinct = (items, key) =>
    new Set(items.map(key).filter(v => v != null).map(String)).size;

export const pecDto = (data = []) => data.map(row => {
    const details = json(row.calculation_details);
    const remarks = json(row.technical_remarks);

    // Dane bazowe
    const nominal = num(row.hours_nominal);
    const optimal = num(row.hours_optimal);
    const projects = num(row.hours_projects);
    const general = num(row.hours_general);
    const internal = num(row.hours_internal);
    const outsource = num(row.hours_outsource);
    const absence = num(row.hours_absence);

    // Nie liczymy KPI względem nieaktualnych danych RCP.
    const rcpStatus = details?.rcp?.status;
    const rcp = rcpStatus == null || rcpStatus === 'ok'
        ? num(row.hours_rcp)
        : null;

    const reported = sum(projects, general);
    const organizational = sum(internal, outsource);

    // Aktywność na podstawie słownika PEC
    const orders = values(details?.orders);
    const generalProcesses = values(details?.general);
    const structures = values(details?.structures);

    // Product order ma pierwszeństwo przed issue.
    // Nie liczymy dwukrotnie tego samego zlecenia.
    const countOrders = orders == null ? null : distinct(orders, order =>
        order.product_order_id != null ? `order:${order.product_order_id}`
            : order.issue_id != null ? `issue:${order.issue_id}` : null
    );

    const processes = orders != null && generalProcesses != null
        ? [...generalProcesses, ...orders.flatMap(order => values(order.processes) ?? [])]
        : null;

    const days = rcpStatus === 'ok' ? values(details.rcp.days) : null;

    return {
        ...row,

        // Bilans raportowania
        hours_reported: reported,
        hours_unreported: rcp != null && reported != null ? round(Math.max(0, rcp - reported)) : null,
        hours_overreported: rcp != null && reported != null ? round(Math.max(0, reported - rcp)) : null,

        // Obecność i raportowanie
        attendance_pct: pct(rcp, nominal),
        absence_pct: pct(absence, nominal),
        reporting_pct: pct(reported, rcp),
        reporting_nominal_pct: pct(reported, nominal),

        // Wykorzystanie czasu pracy
        project_share_pct: pct(projects, reported),
        project_utilization_pct: pct(projects, rcp),
        optimal_utilization_pct: pct(projects, optimal),
        outsourcing_pct: pct(outsource, organizational),

        // Aktywność pracownika
        projects_count: countOrders,
        processes_count: processes == null ? null : distinct(processes, p => p.process_id),
        structures_count: structures == null ? null : distinct(structures, s => s.structure_id),
        hours_per_project: ratio(projects, countOrders),
        rcp_days_count: days == null ? null : days.filter(h => num(h) > 0).length,

        // Diagnostyka
        technical_remarks_count: !Object.hasOwn(row, 'technical_remarks') ? null
            : row.technical_remarks == null || row.technical_remarks === '' ? 0
            : values(remarks)?.length ?? null,
    };
});


const kpiColumn = (
    field,
    headerName,
    formatterKey = 'number2',
    aggregation = false,
    width = 145
) => ({
    field,
    headerName,
    type: 'number',
    fieldGroup: 'kpi',
    align: 'right',
    editable: false,
    formatterKey,
    aggregation,
    width,
});


export const pecSchema = () => [
    // Bilans raportowania
    kpiColumn('hours_reported', 'Zaraportowane [h]', 'number2', 'sum'),
    kpiColumn('hours_unreported', 'Nieraportowane [h]', 'number2', 'sum'),
    kpiColumn('hours_overreported', 'Ponad RCP [h]', 'number2', 'sum'),

    // Obecność i raportowanie
    kpiColumn('attendance_pct', 'Obecność / norma [%]'),
    kpiColumn('absence_pct', 'Absencja / norma [%]'),
    kpiColumn('reporting_pct', 'Raporty / RCP [%]'),
    kpiColumn('reporting_nominal_pct', 'Raporty / norma [%]'),

    // Wykorzystanie czasu
    kpiColumn('project_share_pct', 'Udział projektów [%]'),
    kpiColumn('project_utilization_pct', 'Projekty / RCP [%]'),
    kpiColumn('optimal_utilization_pct', 'Realizacja optimum [%]'),
    kpiColumn('outsourcing_pct', 'Outsource [%]'),

    // Aktywność
    kpiColumn('projects_count', 'Liczba projektów', 'number'),
    kpiColumn('processes_count', 'Liczba procesów', 'number'),
    kpiColumn('structures_count', 'Liczba działów', 'number'),
    kpiColumn('hours_per_project', 'Śr. godzin / projekt'),
    kpiColumn('rcp_days_count', 'Dni obecności', 'number'),

    // Diagnostyka
    kpiColumn('technical_remarks_count', 'Uwagi techniczne', 'number', 'sum'),
];