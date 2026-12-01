import React from 'react';

//Mui
import { Box, Typography } from '@mui/material';

const JiraIssueProductionTaskTools = ({id, row, entity, rwd, dashboard}) => {

    const onCancel = () => {
        dashboard.setCurrentId(null);
        dashboard.setTab(null);
    }

    return <Box sx={{width: '100%', maxWidth: '100%', height: '100%', maxHeight: '100%'}}>
        
        <p>NArzędzia do zadania</p>
    </Box>
}

export default JiraIssueProductionTaskTools;