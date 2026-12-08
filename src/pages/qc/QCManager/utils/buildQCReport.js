const escapeHtml = (value) => String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const resolveDefectName = (row, defectTypes, language = "pl") => {
    const option = defectTypes.find(
        item => Number(item.value) === Number(row.defect_type_id)
    );

    const namePl = option?.params?.name_pl || option?.label;
    const nameEn = option?.params?.name_en;

    return language === "en"
        ? nameEn || namePl || `#${row.defect_type_id}`
        : namePl || nameEn || `#${row.defect_type_id}`;
};

export const getQCReportTitle = (context, language = "en") => {
    const en = language === "en";
    const name = context?.name ?? "";

    const titles = en
        ? {
            po: "Quality control report for order",
            issue: "Quality control report for project",
        }
        : {
            po: "Raport kontroli jakości dla zamówienia",
            issue: "Raport kontroli jakości dla projektu",
        };

    const title = titles[context?.type]
        ?? (en ? "Quality control report" : "Raport kontroli jakości");

    return name ? `${title}: ${name}` : title;
};

export const buildQCReport = ({
    rows = [],
    context = null,
    language = "en",
    includeNotes = false,
    includeDecisions = false,
    title = null,
    defectTypes = [],
}) => {
    const en = language === "en";

    const reportTitle = title?.trim() || getQCReportTitle(context, language);

    const headers = [
        "ID",
        en ? "Defect" : "Rodzaj wady",
        en ? "Quantity" : "Ilość",
    ];

    if (includeNotes) {
        headers.push(en ? "Remarks" : "Uwagi");
    }

    if (includeDecisions) {
        headers.push(
            en ? "Decision" : "Decyzja",
            en ? "Accepted quantity" : "Ilość zaakceptowana"
        );
    }

    const statusLabels = en
        ? {
            pending: "Pending",
            approved: "Approved",
            partially_approved: "Partially approved",
            rejected: "Rejected",
        }
        : {
            pending: "Oczekuje",
            approved: "Zaakceptowana",
            partially_approved: "Częściowo zaakceptowana",
            rejected: "Odrzucona",
        };

    const data = rows.map(row => {
        const cells = [
            row.id,
            resolveDefectName(row, defectTypes, language),
            row.qty,
        ];

        if (includeNotes) {
            cells.push(row.notes ?? "");
        }

        if (includeDecisions) {
            cells.push(
                statusLabels[row.approval_status] ?? "",
                row.reviewed_qty ?? ""
            );
        }

        return cells;
    });

    const cellStyle = [
        "border:1px solid #cccccc",
        "padding:7px 10px",
        "font-family:Arial,sans-serif",
        "font-size:12px",
    ].join(";");

    const html = `
        <div style="font-family:Arial,sans-serif">
            <h3>${escapeHtml(reportTitle)}</h3>

            <table style="border-collapse:collapse">
                <thead>
                    <tr>
                        ${headers.map(header => `
                            <th style="${cellStyle};background:#eeeeee;text-align:left">
                                ${escapeHtml(header)}
                            </th>
                        `).join("")}
                    </tr>
                </thead>

                <tbody>
                    ${data.map(cells => `
                        <tr>
                            ${cells.map(cell => `
                                <td style="${cellStyle}">
                                    ${escapeHtml(cell)}
                                </td>
                            `).join("")}
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    const text = [
        reportTitle,
        "",
        headers.join("\t"),
        ...data.map(cells => cells.join("\t")),
    ].join("\n");

    return {
        title: reportTitle,
        html,
        text,
    };
};