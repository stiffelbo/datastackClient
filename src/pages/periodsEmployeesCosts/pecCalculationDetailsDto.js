const toNumber = value => {
    if (value == null || value === "") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
};

const formatNumber = value => new Intl.NumberFormat("pl-PL", {
    maximumFractionDigits: 2,
}).format(value);

export const formatHours = value => value == null ? "—" : `${formatNumber(value)} h`;

const formatPercent = (value, base) =>
    value == null || base == null || base <= 0
        ? "—"
        : `${formatNumber(value / base * 100)}%`;

const parseDetails = value => {
    try {
        while (typeof value === "string") {
            value = JSON.parse(value);
        }

        return value && typeof value === "object" ? value : null;
    } catch {
        return null;
    }
};

const sortByHours = items => items.sort((a, b) => b.value - a.value);

const createDistribution = items => sortByHours(
    Object.entries(items ?? {}).map(([key, item]) => ({
        key,
        label: item.name ?? key,
        value: toNumber(item.hours),
    })).filter(item => item.value != null && item.value > 0)
);

export const createPecCalculationDetailsDto = row => {
    const details = parseDetails(row?.calculation_details);
    if (!details) return null;

    const { employee = {}, period = {}, configuration = {}, rcp = {} } = details;

    const nominal = toNumber(row.hours_nominal);
    const optimal = toNumber(row.hours_optimal);
    const presence = toNumber(row.hours_rcp);
    const projects = toNumber(row.hours_projects);
    const general = toNumber(row.hours_general);
    const reported = projects != null && general != null ? projects + general : null;

    const rcpValid = !rcp.status || rcp.status === "ok";
    const bases = [presence, nominal, optimal, reported];

    const metrics = [
        { label: "Godziny", values: bases.map(formatHours) },
        { label: "Udział w nominale", values: bases.map(v => formatPercent(v, nominal)) },
        { label: "Zaraportowane", values: bases.map(v => formatPercent(reported, v)) },
        { label: "Projektowe", values: bases.map(v => formatPercent(projects, v)) },
        { label: "Ogólne", values: bases.map(v => formatPercent(general, v)) },
    ];

    const summary = [
        { key: "reported", label: "Zaraportowane", value: reported, emphasize: true },
        { key: "projects", label: "Godziny projektowe", value: projects },
        { key: "general", label: "Godziny ogólne", value: general },
    ];

    const workDistribution = [
        { key: "projects", label: "Projektowe", value: projects, color: "#4680ce" },
        { key: "general", label: "Ogólne", value: general, color: "#94a3b8" },
    ].filter(item => item.value != null && item.value > 0);

    const homeId = row.structure_id ?? configuration.structure_id ?? null;

    const structures = sortByHours(
        Object.entries(details.structures ?? {}).map(([key, item]) => {
            const isKnown = homeId != null && item.structure_id != null;
            const isHome = isKnown && String(item.structure_id) === String(homeId);

            return {
                key,
                label: `${item.name ?? "Nieznany dział"}${!isKnown ? "" : isHome ? " (macierzysty)" : " (outsourcing)"}`,
                value: toNumber(item.hours),
                color: !isKnown ? "#94a3b8" : isHome ? "#568a72" : "#d6a253",
            };
        }).filter(item => item.value != null && item.value > 0)
    );

    const outsourcing = toNumber(row.hours_outsource);
    console.log(details.orders);
    const orders = sortByHours(
        Object.entries(details.orders ?? {}).map(([key, order]) => ({
            key,
            number: order.number ?? "—",
            label: `${order.number ?? ""} · ${order.name ?? "Projekt"}`,
            name: order.name ?? "Projekt",
            issueId: order.issue_id,
            productOrderId: order.product_order_id,
            value: toNumber(order.hours),
            share: formatPercent(toNumber(order.hours), projects),
            processes: createDistribution(order.processes),
        }))
    );

    return {
        heading: {
            name: employee.name ?? row.name,
            subtitle: [
                employee.structure_name,
                period.description,
                `Etat: ${row.fte ?? employee.fte ?? "—"}`,
            ].filter(Boolean).join(" · "),
        },
        metrics,
        summary,
        workDistribution,
        structures,
        outsourcing: {
            value: formatHours(outsourcing),
            share: formatPercent(outsourcing, reported),
        },
        orders,
        ordersCount: orders.length,
        general: createDistribution(details.general),
        rcpWarning: !rcpValid
            ? "Dane RCP mogą być nieaktualne. Wskaźniki bazują na ostatniej zapisanej wartości."
            : null,
    };
};