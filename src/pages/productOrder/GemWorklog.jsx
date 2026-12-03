import React, { useState, useEffect } from "react";

import http from '../../http';
import PowerTable from "../../components/powerTable/powerTable";

import {Box} from "@mui/material";

const TKW = {
    1 : 125.04,
    3 : 60.10,
    6 : 79.19,
    5 : 75.24,
    'default' : 86.85,

};

const processData = (rows = [], TKW = {}) => {
    return rows.map(row => {
        const rate = Number(TKW[row.id_dzial] ?? TKW.default ?? 0);
        const time = Number(row.czas ?? 0);

        return {
            ...row,
            TKW: time * rate,
        };
    });
};

const GemWorklogPricing = ({ id, row, entity, rwd, dashboard }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    let cancelled = false;
    const fetchData = async () => {
        setLoading(true);

        try {
            const response = await http.get(`gem_worklog/get.php?productOrderId=${id}`);

            if (!cancelled) {
                const processedData = processData(response.data, TKW);
                setData(processedData ?? []);
            }
        } catch (error) {
            if (!cancelled) {
                setError(error.message || 'Błąd pobierania danych GEM.');
            }
        } finally {
            if (!cancelled) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {

        setData([]);
        setError(null);

        if (!id) {
            setLoading(false);
            return;
        }


        fetchData();

        return () => {
            cancelled = true;
        };
    }, [id]);

    return <Box sx={{height: '100%'}}>
        <PowerTable 
            entityName="ProductOrderGemWorklog"
            data={data}
            loading={loading}
            onRefresh={fetchData}
            height={rwd.height - 180}
        />
    </Box>
};

export default GemWorklogPricing;