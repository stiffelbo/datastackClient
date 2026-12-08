import React from "react";

import useEntity from "../../hooks/useEntity";

import QCManager from "../qc/QCManager/QCManager";
import useQCFiles from "../qc/QCManager/useQCFiles";

const JiraIssueQC = ({ id, row, entity, rwd, dashboard }) => {

    const qcEntity = useEntity({
        entityName: "JiraIssueQC",
        endpoint: "/qc_defects/",
        query: {
            issue_id: id,
        },
        schemaQuery: {
            issue_id: id,
        },
    });

    const filesEntity = useQCFiles();

    const context = {
        id,
        name: row.jira_key,
        isActive: Boolean(Number(row.is_active)),
        type: "jiraIssue",
    };

    return (
        <QCManager
            key={id}
            entity={qcEntity}
            filesEntity={filesEntity}
            context={context}
            initialForm={{ issue_id: id }}
            height={rwd.height - 230}
        />
    );
};

export default JiraIssueQC;