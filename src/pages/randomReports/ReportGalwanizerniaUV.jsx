import React, {useState, useEffect} from "react";

import { Box } from "@mui/material";
import http from '../../http';
import PowerTable from "../../components/powerTable/powerTable";
import { useRwd } from "../../context/RwdContext";

const processData = (data = []) => {
    return data;
}

const ReportGalwanizerniaUV = () => {
     const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    let cancelled = false;
    const rwd = useRwd();
    const fetchData = async () => {
        setLoading(true);

        try {
            const response = await http.get(`gem_worklog/get.php?report2026=true`);

            if (!cancelled) {
                const processedData = processData(response.data);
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

        fetchData();

        return () => {
            cancelled = true;
        };
    }, []);

    return <Box sx={{height: '100%'}}>
        <PowerTable 
            entityName="ReportGalwanizerniaUV"
            data={data}
            loading={loading}
            onRefresh={fetchData}
            height={rwd.height - 80}
        />
    </Box>
};

export default ReportGalwanizerniaUV;
