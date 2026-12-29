import React from "react";
import { Box, Tooltip } from "@mui/material";
import { alpha } from "@mui/material/styles";

const format = (value) => Number(value).toLocaleString("pl-PL", {
    maximumFractionDigits: 2,
});

const PecHoursCell = ({ row }) => {

    const nominal = Number(row.hours_nominal ?? 0);
    const optimal = Number(row.hours_optimal ?? 0);
    const projects = Number(row.hours_projects ?? 0);
    const general = Number(row.hours_general ?? 0);
    const rcp = Number(row.hours_rcp ?? 0);
    console.log(nominal);
    if (nominal <= 0) return "—";

    const pct = (value, base) => base > 0 
        ? `${format(value / base * 100)}%` 
        : "—";

    const width = (value) =>
        `${Math.min(100, Math.max(0, value / nominal * 100))}%`;

    const tooltip = (label, value, description) => (
        <Box>
            <Box fontWeight={600}>{label}</Box>
            {value != null ? (
                <>
                    <Box fontSize={16} fontWeight={600} my={0.5}>
                        {format(value)} h
                    </Box>
                    <Box>
                        {pct(value, nominal)} nominalnych / {pct(value, optimal)} optymalnych
                    </Box>
                </>
            ) : (
                <Box>Brak danych</Box>
            )}
            <Box mt={0.5} sx={{ opacity: 0.75 }}>
                {description}
            </Box>
        </Box>
    );

    const segment = (label, value, description, color, offset = 0) => (
        <Tooltip arrow title={tooltip(label, value, description)}>
            <Box sx={{
                position: "absolute",
                left: width(offset),
                width: width(Number(value ?? 0)),
                height: "100%",
                bgcolor: color,
            }} />
        </Tooltip>
    );

    return (
        <Box sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            width: "100%",
        }}>
            <Box sx={{ position: "relative", width: "100%", maxWidth: 160, py: "3px" }}>

                {/* Godziny raportowane względem normy */}
                <Box sx={{
                    position: "relative",
                    height: 12,
                    borderRadius: "3px",
                    overflow: "hidden",
                    bgcolor: theme => alpha(theme.palette.text.primary, 0.1),
                }}>
                    <Tooltip arrow title={tooltip("Norma", nominal, "Nominalny wymiar czasu pracy.")}>
                        <Box sx={{ position: "absolute", inset: 0 }} />
                    </Tooltip>

                    {segment("Projektowe", row.hours_projects, "Czas pracy na projektach i zleceniach.", "#4680ce")}
                    {segment("Ogólne", row.hours_general, "Czas pracy poza projektami.", "#94a3b8", projects)}
                </Box>

                {/* Obecność RCP */}
                <Tooltip arrow title={tooltip("RCP", row.hours_rcp, "Czas obecności według systemu RCP.")}>
                    <Box sx={{
                        mt: "2px",
                        height: 5,
                        borderRadius: "2px",
                        overflow: "hidden",
                        bgcolor: theme => alpha(theme.palette.text.primary, 0.1),
                    }}>
                        <Box sx={{ width: width(rcp), height: "100%", bgcolor: "#41956b" }} />
                    </Box>
                </Tooltip>

                {/* Próg optymalnego obłożenia */}
                {optimal > 0 && (
                    <Tooltip arrow title={tooltip("Optimum", optimal, "Docelowe obłożenie projektowe.")}>
                        <Box sx={{
                            position: "absolute",
                            left: width(optimal),
                            top: 0,
                            bottom: 0,
                            width: 6,
                            transform: "translateX(-50%)",
                            zIndex: 2,
                            cursor: "help",
                            "&::after": {
                                content: '""',
                                position: "absolute",
                                left: 2,
                                top: 0,
                                bottom: 0,
                                width: 2,
                                bgcolor: "text.primary",
                            },
                        }} />
                    </Tooltip>
                )}
            </Box>
        </Box>
    );
};

export default PecHoursCell;