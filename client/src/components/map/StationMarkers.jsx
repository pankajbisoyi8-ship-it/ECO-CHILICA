import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import Badge from '../ui/Badge';

const createStationIcon = (quality) => {
  const color = quality === 'good' ? '#10b981' : quality === 'moderate' ? '#f59e0b' : '#ef4444';
  return L.divIcon({
    className: 'station-marker-icon',
    html: `<div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 15px;
    ">💧</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

export const StationMarkers = ({ stations = [], onSelect, selectedId }) => {
  return (
    <>
      {stations.map((station) => {
        if (!station.latitude || !station.longitude) return null;
        const quality = station.latestReading?.quality || 'good';
        const icon = createStationIcon(quality);

        return (
          <Marker
            key={station.id}
            position={[station.latitude, station.longitude]}
            icon={icon}
            eventHandlers={{
              click: () => onSelect && onSelect(station),
            }}
          >
            <Popup>
              <div className="p-1 min-w-[180px]">
                <h4 className="font-bold text-xs text-slate-900 mb-1">{station.name}</h4>
                {station.latestReading ? (
                  <div className="space-y-1 text-[11px] text-slate-600">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge tone={quality === 'good' ? 'green' : quality === 'moderate' ? 'amber' : 'red'} size="sm">
                        {quality.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>pH:</span>
                      <span className="font-mono font-bold text-slate-900">{station.latestReading.ph}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>DO:</span>
                      <span className="font-mono font-bold text-slate-900">{station.latestReading.dissolvedOxygenMgl} mg/L</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">No readings logged yet.</p>
                )}
                {onSelect && (
                  <button
                    onClick={() => onSelect(station)}
                    className="mt-2 w-full text-center py-1 text-xs font-semibold text-lagoon-700 bg-lagoon-50 hover:bg-lagoon-100 rounded-lg transition"
                  >
                    View Observatory Readings
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};

export default StationMarkers;
