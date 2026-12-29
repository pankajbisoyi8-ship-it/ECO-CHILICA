import React from 'react';
import { Marker, Popup, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { formatRelativeTime } from '../../utils/date';
import Badge from '../ui/Badge';
import { pickLang } from '../../utils/lang';

// Category color palettes (fallback by ID when name is unavailable)
export const CATEGORY_COLORS = {
  1: '#0284c7', // Water pollution - Sky blue
  2: '#f59e0b', // Plastic waste - Amber
  3: '#ef4444', // Fish mortality - Red
  4: '#b91c1c', // Illegal fishing / encroachment - Crimson
  5: '#10b981', // Invasive weeds - Emerald green
  6: '#8b5cf6', // Wildlife sighting - Purple
  7: '#64748b', // Other - Slate
};

// Matches category colors by name so DB ID ordering never swaps marker/legend colors
export const getCategoryColor = (category, fallbackId) => {
  const name = String(category?.nameEn || '').toLowerCase();
  if (name.includes('plastic')) return '#f59e0b';
  if (name.includes('water') || name.includes('pollution')) return '#0284c7';
  if (name.includes('fish') && name.includes('mortality')) return '#ef4444';
  if (name.includes('illegal') || name.includes('encroachment')) return '#b91c1c';
  if (name.includes('weed') || name.includes('invasive')) return '#10b981';
  if (name.includes('wildlife') || name.includes('dolphin') || name.includes('bird')) return '#8b5cf6';
  if (name.includes('other')) return '#64748b';
  const numericId = Number(category?.id ?? fallbackId) || 7;
  return CATEGORY_COLORS[numericId] || '#0f766e';
};

const iconCache = new Map();

const createMarkerIcon = (color, isSelected) => {
  const cacheKey = `${color}-${Boolean(isSelected)}`;
  if (iconCache.has(cacheKey)) {
    return iconCache.get(cacheKey);
  }

  const size = isSelected ? 36 : 28;
  const border = isSelected ? '3px solid #0f172a' : '2px solid #ffffff';
  const ring = isSelected ? '0 0 0 4px rgba(15, 118, 110, 0.28), 0 6px 14px rgba(0,0,0,0.32)' : '0 4px 8px rgba(0,0,0,0.25)';

  const icon = L.divIcon({
    className: 'report-marker-icon',
    html: `<div style="
      background-color: ${color};
      width: ${size}px;
      height: ${size}px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: ${border};
      box-shadow: ${ring};
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s ease;
    ">
      <div style="
        width: ${isSelected ? 10 : 8}px;
        height: ${isSelected ? 10 : 8}px;
        background: white;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });

  iconCache.set(cacheKey, icon);
  return icon;
};

const getPhotoUrl = (photo) => (typeof photo === 'string' ? photo : photo?.url || '');

export const ReportMarkers = ({
  reports = [],
  onSelect,
  onOpenDetails,
  selectedId,
  showPopup = true,
}) => {
  const map = useMap();

  return (
    <>
      {reports.map((report) => {
        const lat = Number(report.latitude);
        const lng = Number(report.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) {
          return null;
        }

        const isSelected = String(selectedId) === String(report.id);
        const color = getCategoryColor(report.category, report.categoryId);
        const icon = createMarkerIcon(color, isSelected);
        const firstPhoto = report.photos?.length ? getPhotoUrl(report.photos[0]) : '';

        return (
          <Marker
            key={report.id}
            position={[lat, lng]}
            icon={icon}
            zIndexOffset={isSelected ? 1000 : 0}
            eventHandlers={{
              click: () => {
                if (onSelect) onSelect(report);
              },
            }}
          >
            <Tooltip direction="top" offset={[0, -28]} opacity={0.95}>
              <div className="text-xs leading-snug max-w-[180px]">
                <div className="font-bold text-slate-900 truncate">
                  {pickLang(report.category, 'name') || 'Incident Report'}
                </div>
                {report.locationName && (
                  <div className="text-[11px] text-slate-600 truncate">
                    {report.locationName}
                  </div>
                )}
              </div>
            </Tooltip>

            {showPopup && (
              <Popup
                className="custom-report-popup"
                autoPan={true}
                autoPanPaddingTopLeft={
                  typeof window !== 'undefined' && window.innerWidth >= 1024 ? [28, 76] : [20, 76]
                }
                autoPanPaddingBottomRight={
                  typeof window !== 'undefined' && window.innerWidth >= 1024 ? [400, 28] : [20, 28]
                }
              >
                <div className="p-1 max-w-[230px]">
                  {firstPhoto && (
                    <img
                      src={firstPhoto}
                      alt={report.locationName || 'Incident photo'}
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                  )}
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <Badge
                      tone={
                        report.status === 'resolved'
                          ? 'teal'
                          : report.status === 'in_progress'
                          ? 'blue'
                          : 'green'
                      }
                      size="sm"
                    >
                      {String(report.status || '').replace('_', ' ')}
                    </Badge>
                    <span className="text-[10px] text-slate-500">
                      {formatRelativeTime(report.createdAt)}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                    {pickLang(report.category, 'name')}
                  </h4>
                  <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">
                    {report.description}
                  </p>
                  {report.locationName && (
                    <p className="text-[10px] text-slate-400 mt-1">📍 {report.locationName}</p>
                  )}
                  {(onOpenDetails || onSelect) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        map.closePopup();
                        if (onOpenDetails) {
                          onOpenDetails(report);
                        } else if (onSelect) {
                          onSelect(report);
                        }
                      }}
                      className="mt-2 w-full text-center py-1.5 text-xs font-semibold text-lagoon-700 bg-lagoon-50 hover:bg-lagoon-100 rounded-lg transition"
                    >
                      View Details
                    </button>
                  )}
                </div>
              </Popup>
            )}
          </Marker>
        );
      })}
    </>
  );
};

export default ReportMarkers;
