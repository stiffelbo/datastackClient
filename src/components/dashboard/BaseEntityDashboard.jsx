import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

import { Alert, Box, Typography } from '@mui/material';

import { useRwd } from '../../context/RwdContext';
import { useDashboard } from '../../context/DashboardContext';

import PowerTable from '../../components/powerTable/powerTable';
import DashboardLayout from './DashboardLayout';

// modes: dashboard, list-only, single-page

const BaseEntityDashboard = ({
  entityName,
  entity,
  renderPage,
  basePath,
  listProps = {},
  refreshId = false,
  mode = 'dashboard',
  manual = null
}) => {
  const { width, height } = useRwd();
  const dashboard = useDashboard(entityName);
  const { currentId, setCurrentId, tab, setTab, fullscreen } = dashboard;

  const rows = useMemo(() => entity?.rows || [], [entity?.rows]);
  const schema = entity?.schema || {};

  const [filtered, setFiltered] = useState(rows);
  const filteredIdsRef = useRef('');

  useEffect(() => {
    setFiltered(rows);
    filteredIdsRef.current = rows.map(r => r.id).join(',');
  }, [rows]);

  const handleFilter = useCallback((nextRows) => {
    const safeRows = Array.isArray(nextRows) ? nextRows : [];
    const nextIds = safeRows.map(r => r.id).join(',');

    if (filteredIdsRef.current === nextIds) {
      return;
    }

    filteredIdsRef.current = nextIds;
    setFiltered(safeRows);
  }, []);

  const selectedRow =
    currentId != null ? rows.find(r => +r.id === +currentId) : null;

  const showRight = !!selectedRow;

  const layoutMode =
    mode === 'dashboard' && fullscreen && showRight
      ? 'single-page'
      : mode;

  // --- URL SYNC ---
  const { id: urlId, tab: urlTab } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (urlId) {
      setCurrentId(Number(urlId));
    }

    if (urlTab) {
      setTab(urlTab);
    }
  }, [urlId, urlTab, setCurrentId, setTab]);

  useEffect(() => {
    if (refreshId && currentId != null) {
      if (typeof entity.getOne === 'function') {
        entity.getOne(currentId);
      }
    }
  }, [currentId]);

  useEffect(() => {
    const base = basePath || `/${entityName.toLowerCase()}`;
    const segments = [base.replace(/\/+$/, '')];

    if (currentId != null) {
      segments.push(String(currentId));

      if (tab) {
        segments.push(tab);
      }
    }

    const newPath = segments.join('/');

    if (location.pathname !== newPath) {
      navigate(newPath, { replace: true });
    }
  }, [basePath, entityName, currentId, tab, location.pathname, navigate]);

  if (!entity.loading && !entity.allowed) {
    return <Alert severity="error">Brak Dostępu</Alert>;
  }

  // --- LISTA ---
  const listNode = (
    <PowerTable
      entityName={entityName}
      width={width}
      height={height - entity.heightSpan}
      rowHeight={45}
      loading={entity.loading}
      data={rows}
      columnSchema={schema.columns}
      schemaVersion={entity.schemaVersion}

      addFormSchema={schema.addForm}
      bulkEditFormSchema={schema.bulkEditForm}
      importSchema={schema.importSchema}

      onRefresh={entity.refresh}
      onPost={entity.create}
      onEdit={entity.updateField}
      onUpload={entity.upload}
      onBulkEdit={entity.updateMany}
      onDelete={entity.remove}
      onBulkDelete={entity.removeMany}

      error={entity.error}
      clearError={entity.clearError}

      selected={renderPage ? currentId : null}
      onSelect={renderPage ? setCurrentId : null}
      onFilter={handleFilter}
      {...listProps}
    />
  );

  // --- STRONA ---
  let pageContent = null;

  if (showRight) {
    if (typeof renderPage === 'function') {
      pageContent = renderPage({
        id: currentId,
        row: selectedRow,
        rows: filtered,
        schema,
        dashboard,
        rwd: { width, height },
        onChangeId: setCurrentId,
      });
    } else {
      pageContent = (
        <Box sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Brak dostępnych zakładek dla encji {entityName}.
          </Typography>
        </Box>
      );
    }
  }

  return (
    <DashboardLayout
      showRight={showRight}
      left={listNode}
      right={pageContent}
      initialLeftRatio={0.4}
      minLeftRatio={0.2}
      maxLeftRatio={0.8}
      onResizeEnd={(ratio) => {}}
      mode={layoutMode}
      manual={manual}
      entity={entity}
    />
  );
};

export default BaseEntityDashboard;