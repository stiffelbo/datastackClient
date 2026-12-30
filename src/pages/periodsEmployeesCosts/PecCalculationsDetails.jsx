import React, { useEffect } from "react";

import {
    Alert, Box, Chip, Divider, Paper, Stack, Typography,
    LinearProgress, Table, TableHead, TableBody, TableRow, TableCell,
} from "@mui/material";

import DistributionBar from "../jiraIssue/Bilans/DistributionBar";
import DistributionTable from "../jiraIssue/Bilans/DistributionTable";
import SummaryValue from "../jiraIssue/Bilans/SummaryValue";

import { createPecCalculationDetailsDto, formatHours } from "./pecCalculationDetailsDto";

const SectionTitle = ({ children }) => (
    <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>
        {children}
    </Typography>
);

const PecTimeBalance = ({ dto }) => (
    <Box>
        <SectionTitle>Bilans czasu pracy</SectionTitle>

        <Table size="small" sx={{
            "& .MuiTableCell-root": { fontSize: 12, py: 0.75, px: 1.5 },
            "& .MuiTableCell-head": { fontWeight: 700, bgcolor: "action.hover" },
        }}>
            <TableHead>
                <TableRow>
                    <TableCell>Metryka</TableCell>
                    <TableCell align="right">RCP</TableCell>
                    <TableCell align="right">Nominal</TableCell>
                    <TableCell align="right">Optimal</TableCell>
                    <TableCell align="right">Zaraportowane</TableCell>
                </TableRow>
            </TableHead>

            <TableBody>
                {dto.metrics.map((metric, index) => (
                    <TableRow key={metric.label} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{metric.label}</TableCell>

                        {metric.values.map((value, i) => (
                            <TableCell key={i} align="right" sx={{
                                fontWeight: index === 0 ? 700 : 500,
                                fontVariantNumeric: "tabular-nums",
                            }}>
                                {value}
                            </TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </Table>

        {dto.rcpWarning && <Alert severity="warning" sx={{ mt: 1, py: 0 }}>{dto.rcpWarning}</Alert>}

        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 1, my: 2 }}>
            {dto.summary.map(({ key, ...item }) => (
                <SummaryValue key={key} {...item} formatter={formatHours} />
            ))}
        </Box>

        <DistributionBar title="Struktura raportowanego czasu" items={dto.workDistribution} valueFormatter={formatHours} />
    </Box>
);

const PecStructures = ({ dto }) => (
    <Box>
        <SectionTitle>Alokacja międzydziałowa</SectionTitle>

        <DistributionBar items={dto.structures} valueFormatter={formatHours} />

        <Stack direction="row" alignItems="center" justifyContent="space-between"
            sx={{ px: 1.5, py: 1, bgcolor: "action.hover", borderRadius: 1 }}>
            <Typography variant="caption" fontWeight={600}>
                Outsourcing wewnętrzny
            </Typography>

            <Typography variant="body2" fontWeight={700}>
                {dto.outsourcing.value} · {dto.outsourcing.share}
            </Typography>
        </Stack>
    </Box>
);

const PecProjects = ({ dto }) => (
    <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                Dystrybucja projektowa
            </Typography>

            <Chip size="small" variant="outlined" label={`${dto.ordersCount} projektów`} />
        </Stack>

        <DistributionBar title="Udział projektów w czasie projektowym"
            items={dto.orders} valueFormatter={formatHours} height={18} />

        <Stack spacing={1}>
            {dto.orders.map(order => (
                <Paper key={order.key} variant="outlined" sx={{ p: 1.5, borderRadius: 1 }}>
                    <Stack direction="row" spacing={2} alignItems="center" mb={1}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "primary.main" }}>
                                {order.id} - {order.number}
                            </Typography>

                            <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                                {order.name}
                            </Typography>
                        </Box>

                        <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                            <Typography sx={{ fontSize: 16, fontWeight: 700 }}>
                                {formatHours(order.value)}
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                                {order.share} czasu projektowego
                            </Typography>
                        </Box>
                    </Stack>

                    <DistributionBar title="Procesy" items={order.processes}
                        valueFormatter={formatHours} height={8} />
                </Paper>
            ))}
        </Stack>
    </Box>
);

const PecCalculationDetails = ({ id, row, dashboard, entity }) => {
    useEffect(() => {
        entity.getOne(id);
    }, [id]);

    if (entity.loading) return <LinearProgress />;

    const dto = createPecCalculationDetailsDto(row);

    if (!dto) {
        return <Alert severity="info">Brak danych kalkulacji PEC.</Alert>;
    }

    return (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 1.5 }}>
            <Stack spacing={2} divider={<Divider />}>
                <Box>
                    <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
                        {dto.heading.name}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                        {dto.heading.subtitle}
                    </Typography>
                </Box>

                <PecTimeBalance dto={dto} />

                <PecStructures dto={dto} />

                <PecProjects dto={dto} />

                <Box>
                    <SectionTitle>Procesy ogólne</SectionTitle>
                    <DistributionTable items={dto.general} valueFormatter={formatHours} />
                </Box>
            </Stack>
        </Paper>
    );
};

export default PecCalculationDetails;