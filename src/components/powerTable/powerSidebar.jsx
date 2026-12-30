// powerSidebar.jsx
import React, { useState, useMemo } from 'react';
import {
  Box, IconButton, Tooltip, Badge, Menu, MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';

// Icons
import TuneIcon from '@mui/icons-material/Tune';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ChecklistIcon from '@mui/icons-material/Checklist';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SaveIcon from '@mui/icons-material/Save';
import ThreeSixtyIcon from '@mui/icons-material/ThreeSixty';
import PanoramaFishEyeIcon from '@mui/icons-material/PanoramaFishEye';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

import TableRowsOutlinedIcon from '@mui/icons-material/TableRowsOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import ViewQuiltOutlinedIcon from '@mui/icons-material/ViewQuiltOutlined';
import CheckIcon from '@mui/icons-material/Check';

import AllFilters from './filter/allFilters';
import { normalizeOverrides, equalOverrides } from './hooks/presetUtils';
import { VIEWMODES } from './hooks/viewConfigUtils';

const PowerSidebar = ({ onOpenSettings, columnsSchema = {}, presets = {}, actionsApi, onExport, onRefresh, onBulkDelete, loading, bulkEdit = false, showAdd = false, showUpload = false, showExport = false, showPresets = false }) => {

  const [anchorEl, setAnchorEl] = useState(null);
  const [viewAnchorEl, setViewAnchorEl] = useState(null);

  const openSearch = (e) => setAnchorEl(e.currentTarget);
  const closeSearch = () => setAnchorEl(null);

  //Presets, columns change indicator
  const {
    dirty,
    save,
    discard,
    stage,
    persistedActive,
  } = presets || {};

  const localDirty = useMemo(() => {
    const current = normalizeOverrides(columnsSchema?.getPresetColumns() || []);
    const persisted = normalizeOverrides(persistedActive?.columns || []);
    return !equalOverrides(current, persisted);
  }, [columnsSchema, persistedActive]);

  const canSave = dirty || localDirty;

  const handleSave = () => {
    const current = normalizeOverrides(columnsSchema?.getPresetColumns() || []);
    stage(current);
    save(current);
  };

  //Filters
  const renderSearchControl = () => {
    const allFilters = columnsSchema.getAllFilters();
    const activeFiltersCount = allFilters.length + (columnsSchema.globalSearch ? 1 : 0);
    const { globalSearch } = columnsSchema;

    const title = globalSearch ? `Fraza: ${globalSearch}` : 'Szukaj...';

    return (
      <>
        <Tooltip title={title}>
          <IconButton
            size="small"
            sx={{ width: 40, height: 40 }}
            onClick={openSearch}
          >
            <Badge
              badgeContent={activeFiltersCount > 0 ? activeFiltersCount : null}
              color="secondary"
            >
              <SearchIcon
                fontSize="small"
                color={activeFiltersCount > 0 ? 'warning' : 'inherit'}
              />
            </Badge>
          </IconButton>
        </Tooltip>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={closeSearch}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >

          <AllFilters
            columnsSchema={columnsSchema}
          />
        </Menu>
      </>
    );
  };

  const renderAdd = () => {
    if (!showAdd) return;
    return <Tooltip title="Dodaj">
      <IconButton size="small" sx={{ width: 40, height: 40 }} color='primary' onClick={() => onOpenSettings('addForm')}>
        <AddCircleOutlineIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  };

  const renderShowSelected = () => {
    if (actionsApi.selectedIds.length) {
      if (!columnsSchema.showSelected) {
        return <Tooltip title={"Filtruj zaznaczone (" + actionsApi.selectedIds.length + ")"}>
          <IconButton size="small" sx={{ width: 40, height: 40 }} color="secondary" onClick={() => columnsSchema.setShowSelected(true)}>
            <CheckCircleIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      } else {
        return <Tooltip title={"Usuń filtr zaznaczone (" + actionsApi.selectedIds.length + ")"}>
          <IconButton size="small" sx={{ width: 40, height: 40 }} color="secondary" onClick={() => columnsSchema.setShowSelected(false)}>
            <PanoramaFishEyeIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      }
    }
  }

  const renderClearSelected = () => {
    if (actionsApi.selectedIds.length) {

      return <Tooltip title={"Wyczyść zaznaczenie (" + actionsApi.selectedIds.length + ")"}>
        <IconButton size="small" sx={{ width: 40, height: 40 }} color="secondary" onClick={() => actionsApi.clearMultiSelect()}>
          <ClearIcon fontSize="small" />
        </IconButton>
      </Tooltip>

    }
  }

  const renderBulkEditControl = () => {
    if (actionsApi.selectedIds.length && bulkEdit) {
      return <Tooltip title="Multi Edycja">
        <IconButton size="small" sx={{ width: 40, height: 40 }} color="secondary" onClick={() => onOpenSettings('bulkForm')}>
          <ChecklistIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    }
  }

  const renderBulkDeleteControl = () => {
    const handle = async () => {
      const confirmed = window.confirm(
        `Usunąć ${actionsApi.selectedIds.length} zaznaczonych rekordów?`
      );

      if (!confirmed) return;

      await onBulkDelete(actionsApi.selectedIds);
      actionsApi.clearMultiSelect();
    };

    if (actionsApi.selectedIds.length) {
      return (
        <Tooltip title="Usuń zaznaczone">
          <IconButton
            size="small"
            sx={{ width: 40, height: 40 }}
            color="error"
            onClick={handle}
          >
            <DeleteForeverIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      );
    }
  };

  const renderPresetControl = () => {
    if (!showPresets) return null;

    const color = canSave ? "warning" : "primary";

    return (
      <Tooltip title="Preset">
        <Badge
          invisible={!canSave}
          overlap="circular"
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
          badgeContent={
            <IconButton
              size="small"
              sx={{
                width: 18,
                height: 18,
                bgcolor: "warning.main",
                color: "warning.contrastText",
                "&:hover": {
                  bgcolor: "warning.dark",
                },
              }}
              onClick={(e) => {
                e.stopPropagation(); // Don't trigger the main button
                handleSave();
              }}
            >
              <SaveIcon sx={{ fontSize: 12 }} />
            </IconButton>
          }
        >
          <IconButton
            size="small"
            sx={{ width: 40, height: 40 }}
            color={color}
            onClick={() => onOpenSettings("presets")}
          >
            <TuneIcon fontSize="small" />
          </IconButton>
        </Badge>
      </Tooltip>
    );
  };

  const renderRefreshControl = () => (
    <Tooltip title="Odśwież dane">
      <IconButton size="small" sx={{ width: 40, height: 40 }} color="primary" onClick={onRefresh} disabled={loading}>
        <RefreshIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );

  let renderViewModeControl = () => {
    const {
      mode = 'Tabela',
      modes = []
    } = presets?.viewConfig || {};

    if (!Array.isArray(modes) || modes.length < 2) return null;

    // Internal routing
    const routes = {
      table: TableRowsOutlinedIcon,
      cards: GridViewOutlinedIcon,
      calendar: CalendarMonthOutlinedIcon,
    };

    const getRoute = (key) => ({
      label: VIEWMODES[key] ?? key,
      icon: routes[key] ?? ViewQuiltOutlinedIcon,
    });

    const currentIndex = modes.indexOf(mode);

    const nextMode = modes[(currentIndex + 1) % modes.length];

    const prevMode = currentIndex < 0
      ? modes[modes.length - 1]
      : modes[(currentIndex - 1 + modes.length) % modes.length];

    const current = getRoute(mode);
    const next = getRoute(nextMode);

    const CurrentIcon = current.icon;

    /* */

    /* */

    const handleChange = (value) => {
      setViewAnchorEl(null);
      console.log(value);

      if (value !== mode) {
        presets.setViewConfig({ ...presets.viewConfig, mode: value });
      }
    };

    const renderViewModeControl = () => {
      const {
        mode = 'table',
        modes = [],
        setMode,
      } = presets?.viewConfig || {};

      if (!Array.isArray(modes) || modes.length < 2) return null;
      if (typeof setMode !== 'function') return null;

      // Internal routing
      const routes = {
        table: {
          label: 'Tabela',
          icon: TableRowsOutlinedIcon,
        },
        cards: {
          label: 'Karty',
          icon: GridViewOutlinedIcon,
        },
        calendar: {
          label: 'Kalendarz',
          icon: CalendarMonthOutlinedIcon,
        },
      };

      const getRoute = (key) => routes[key] ?? {
        label: key,
        icon: ViewQuiltOutlinedIcon,
      };

      const currentIndex = modes.indexOf(mode);

      const nextMode = modes[(currentIndex + 1) % modes.length];

      const prevMode = currentIndex < 0
        ? modes[modes.length - 1]
        : modes[(currentIndex - 1 + modes.length) % modes.length];

      const current = getRoute(mode);
      const next = getRoute(nextMode);

      const CurrentIcon = current.icon;

      const handleChange = (value) => {
        setViewAnchorEl(null);

        if (value !== mode) {
          setMode(value);
        }
      };

      const handleClick = (e) => {
        handleChange(e.shiftKey ? prevMode : nextMode);
      };

      const handleOpenMenu = (e) => {
        e.preventDefault();
        setViewAnchorEl(e.currentTarget);
      };

      const handleCloseMenu = () => {
        setViewAnchorEl(null);
      };

      return (
        <>
          <Tooltip
            placement="left"
            title={
              <Box sx={{ py: 0.5 }}>
                <Box sx={{ fontWeight: 600, mb: 0.5 }}>
                  Widok: {current.label}
                </Box>

                <Box>
                  Kliknij → {next.label}
                </Box>

                <Box sx={{ opacity: 0.7, fontSize: 11, mt: 0.5 }}>
                  Shift + klik → poprzedni
                </Box>

                <Box sx={{ opacity: 0.7, fontSize: 11 }}>
                  Prawy klik → wybierz widok
                </Box>
              </Box>
            }
          >
            <IconButton
              size="small"
              color="primary"
              onClick={handleClick}
              onContextMenu={handleOpenMenu}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  handleOpenMenu(e);
                }
              }}
              aria-label={`Widok: ${current.label}. Przełącz na ${next.label}`}
              aria-haspopup="menu"
              aria-expanded={Boolean(viewAnchorEl)}
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'action.hover',
                transition: 'background-color 160ms, transform 160ms',

                '&:hover': {
                  bgcolor: 'action.selected',
                },

                '&:active': {
                  transform: 'scale(0.90)',
                },
              }}
            >
              <CurrentIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={viewAnchorEl}
            open={Boolean(viewAnchorEl)}
            onClose={handleCloseMenu}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'left',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            slotProps={{
              paper: {
                sx: {
                  minWidth: 190,
                  mr: 1,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                },
              },
              list: {
                sx: { p: 0.75 },
              },
            }}
          >
            {modes.map((key) => {
              const { label, icon: Icon } = getRoute(key);
              const selected = key === mode;

              return (
                <MenuItem
                  key={key}
                  selected={selected}
                  onClick={() => handleChange(key)}
                  sx={{
                    borderRadius: 2,
                    minHeight: 40,
                    px: 1.5,
                    gap: 1,
                  }}
                >
                  <ListItemIcon sx={{ minWidth: '28px !important' }}>
                    <Icon
                      fontSize="small"
                      color={selected ? 'primary' : 'inherit'}
                    />
                  </ListItemIcon>

                  <ListItemText
                    primary={label}
                    slotProps={{
                      primary: {
                        fontSize: 14,
                        fontWeight: selected ? 600 : 400,
                      },
                    }}
                  />

                  {selected && (
                    <CheckIcon
                      color="primary"
                      sx={{ fontSize: 17 }}
                    />
                  )}
                </MenuItem>
              );
            })}
          </Menu>
        </>
      );
    };

    const handleClick = (e) => {
      handleChange(e.shiftKey ? prevMode : nextMode);
    };

    const handleOpenMenu = (e) => {
      e.preventDefault();
      setViewAnchorEl(e.currentTarget);
    };

    const handleCloseMenu = () => {
      setViewAnchorEl(null);
    };

    return (
      <>
        <Tooltip
          placement="left"
          title={
            <Box sx={{ py: 0.5 }}>
              <Box sx={{ fontWeight: 600, mb: 0.5 }}>
                Widok: {current.label}
              </Box>

              <Box>
                Kliknij → {next.label}
              </Box>

              <Box sx={{ opacity: 0.7, fontSize: 11, mt: 0.5 }}>
                Shift + klik → poprzedni
              </Box>

              <Box sx={{ opacity: 0.7, fontSize: 11 }}>
                Prawy klik → wybierz widok
              </Box>
            </Box>
          }
        >
          <IconButton
            size="small"
            color="primary"
            onClick={handleClick}
            onContextMenu={handleOpenMenu}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                handleOpenMenu(e);
              }
            }}
            aria-label={`Widok: ${current.label}. Przełącz na ${next.label}`}
            aria-haspopup="menu"
            aria-expanded={Boolean(viewAnchorEl)}
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: 'action.hover',
              transition: 'background-color 160ms, transform 160ms',

              '&:hover': {
                bgcolor: 'action.selected',
              },

              '&:active': {
                transform: 'scale(0.90)',
              },
            }}
          >
            <CurrentIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={viewAnchorEl}
          open={Boolean(viewAnchorEl)}
          onClose={handleCloseMenu}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          slotProps={{
            paper: {
              sx: {
                minWidth: 190,
                mr: 1,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              },
            },
            list: {
              sx: { p: 0.75 },
            },
          }}
        >
          {modes.map((key) => {
            const { label, icon: Icon } = getRoute(key);
            const selected = key === mode;

            return (
              <MenuItem
                key={key}
                selected={selected}
                onClick={() => handleChange(key)}
                sx={{
                  borderRadius: 2,
                  minHeight: 40,
                  px: 1.5,
                  gap: 1,
                }}
              >
                <ListItemIcon sx={{ minWidth: '28px !important' }}>
                  <Icon
                    fontSize="small"
                    color={selected ? 'primary' : 'inherit'}
                  />
                </ListItemIcon>

                <ListItemText
                  primary={label}
                  slotProps={{
                    primary: {
                      fontSize: 14,
                      fontWeight: selected ? 600 : 400,
                    },
                  }}
                />

                {selected && (
                  <CheckIcon
                    color="primary"
                    sx={{ fontSize: 17 }}
                  />
                )}
              </MenuItem>
            );
          })}
        </Menu>
      </>
    );
  };

  const renderExportControl = () => {
    if (!showExport) return;
    return <Tooltip title="Export Data">
      <IconButton size="small" sx={{ width: 40, height: 40 }} color='info' onClick={onExport}>
        <FileDownloadIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  }

  const renderUploadControl = () => {
    if (!showUpload) return;
    return <Tooltip title="Upload XSLSX">
      <IconButton size="small" sx={{ width: 40, height: 40 }} color='info' onClick={() => onOpenSettings('uploadData')}>
        <UploadFileIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  };

  return (
    <Box
      sx={{
        width: '48px',
        backgroundColor: '#ffffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        py: 1,
        borderLeft: '1px solid #ddd',
        gap: 1,
        height: '100%'
      }}
    >
      {renderSearchControl()}
      {renderAdd()}
      {renderRefreshControl()}
      {renderViewModeControl()}
      {renderPresetControl()}
      {renderExportControl()}
      {renderUploadControl()}

      {renderShowSelected()}
      {renderClearSelected()}
      {renderBulkEditControl()}
      {renderBulkDeleteControl()}
    </Box>
  );
};

export default PowerSidebar;
