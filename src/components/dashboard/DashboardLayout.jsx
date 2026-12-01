import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Box } from '@mui/material';

import Manual from '../Manual';
import EntityQueryButton from './entityPresets/EntityQueryButton';

/**
 * DashboardLayout
 *
 * Props:
 * - left: ReactNode – widok listy
 * - right: ReactNode – widok szczegółów
 * - showRight: bool – czy w trybie "dashboard" pokazać prawy panel
 * - initialLeftRatio: number (0–1)
 * - minLeftRatio: number (0–1)
 * - maxLeftRatio: number (0–1)
 * - onResizeEnd?: (leftRatio: number) => void
 * - mode: 'dashboard' | 'listonly' | 'singlepage'
 */
const DashboardLayout = ({
  left,
  right,
  showRight,
  initialLeftRatio = 0.4,
  minLeftRatio = 0.2,
  maxLeftRatio = 0.8,
  onResizeEnd,
  mode = 'dashboard',
  manual = null,
  entity
}) => {
  const containerRef = useRef(null);
  const [leftRatio, setLeftRatio] = useState(initialLeftRatio);
  const [isDragging, setIsDragging] = useState(false);

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  const isDashboard = mode === 'dashboard';
  const isListOnly = mode === 'listonly' || mode === 'list-only';
  const isSinglePage = mode === 'singlepage' || mode === 'single-page';

  const showLeftPanel = isDashboard || isListOnly;
  const showRightPanel = isDashboard ? !!showRight : isSinglePage;

  const handleMouseDown = (e) => {
    if (!isDashboard || !showRightPanel) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDragging || !containerRef.current || !isDashboard || !showRightPanel) {
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const ratio = x / rect.width;

      setLeftRatio(clamp(ratio, minLeftRatio, maxLeftRatio));
    },
    [isDragging, isDashboard, showRightPanel, minLeftRatio, maxLeftRatio]
  );

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;

    setIsDragging(false);

    if (onResizeEnd && isDashboard && showRightPanel) {
      onResizeEnd(leftRatio);
    }
  }, [isDragging, onResizeEnd, leftRatio, isDashboard, showRightPanel]);

  useEffect(() => {
    if (!isDragging) return;

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const effectiveLeftRatio =
    isDashboard
      ? (showRightPanel ? leftRatio : 1)
      : isListOnly
        ? 1
        : 0;

  const renderManual = () => {
    if (!manual || typeof manual !== 'object') return null;

    const {
      name = '',
      label = 'Pomoc',
      endpoint = '/documentation/get.php',
      buttonVariant = 'outlined',
      buttonSize = 'small',
      iconOnly = true,
      sx = {},
    } = manual;

    return (
      <Box
        sx={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          zIndex: 20,
          ...sx,
        }}
      >
        <Manual
          name={name}
          label={label}
          endpoint={endpoint}
          buttonVariant={buttonVariant}
          buttonSize={buttonSize}
          iconOnly={iconOnly}
          sx={sx}
        />
      </Box>
    );
  };

  const renderEntityFilters = () => {
    if (!isDashboard) return;
    return (
      <Box
        sx={{
          position: 'absolute',
          left: 16,
          bottom: 48,
          zIndex: 20,
        }}
      >
        <EntityQueryButton
          entity={entity}
        />
      </Box>
    );
  }


  return (
    <Box
      ref={containerRef}
      sx={{
        display: 'flex',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        position: 'relative',
        userSelect: isDragging ? 'none' : 'auto',
        cursor: isDragging ? 'col-resize' : 'default',
      }}
    >
      {showLeftPanel && (
        <Box
          sx={{
            flex: '0 0 auto',
            width: `${effectiveLeftRatio * 100}%`,
            maxWidth: `${effectiveLeftRatio * 100}%`,
            minWidth: 0,
            height: '100%',
            overflow: 'hidden',
            transition: isDragging
              ? 'none'
              : 'max-width 0.2s ease-in-out, width 0.2s ease-in-out',
          }}
        >
          {left}
        </Box>
      )}

      {isDashboard && showRightPanel && (
        <Box
          onMouseDown={handleMouseDown}
          sx={{
            flex: '0 0 auto',
            width: '4px',
            cursor: 'col-resize',
            position: 'relative',
            zIndex: 10,
            backgroundColor: isDragging ? 'rgba(0,0,0,0.12)' : 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(0,0,0,0.08)',
            },
          }}
        />
      )}

      {showRightPanel && (
        <Box
          sx={{
            flex: '1 1 auto',
            minWidth: 0,
            height: '100%',
            overflow: 'hidden',
            borderLeft: isDashboard ? '1px solid #ddd' : 'none',
          }}
        >
          {right}
        </Box>
      )}
      {renderEntityFilters()}
      {renderManual()}
    </Box>
  );
};

export default DashboardLayout;