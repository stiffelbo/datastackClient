import React, { useMemo } from 'react';

const QCTypeDetails = ({ id, row, rows, entity, rwd, dashboard }) => {
  const onCancel = () => {
    dashboard.setCurrentId(null);
    dashboard.setTab(null);
  };

  return <p>Type details: {id}</p>

}

export default QCTypeDetails;