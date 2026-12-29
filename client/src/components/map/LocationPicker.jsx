import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, AlertCircle, CheckCircle2 } from 'lucide-react';
import { CHILIKA_MAP_DEFAULTS, isInChilikaBounds } from '../../utils/geo';
import Button from '../ui/Button';

// Custom pin icon
const pinIcon = L.divIcon({
  className: 'custom-pin-icon',
  html: `<div style="
    background: #ef4444;
    width: 32px;
    height: 32px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid white;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    display: flex;
    align-items: center;
    justify-content: center;
  "><div style="
    width: 10px;
    height: 10px;
    background: white;
    border-radius: 50%;
    transform: rotate(45deg);
  "></div></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// Click handler component
const MapClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick({ lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) });
    },
  });
  return null;
};

// Map recentering + responsive size invalidation component
const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    const handleInvalidate = () => map.invalidateSize({ animate: false });
    const t = setTimeout(handleInvalidate, 100);
    window.addEventListener('resize', handleInvalidate);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', handleInvalidate);
    };
  }, [map]);

  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.setView([center.lat, center.lng], Math.max(map.getZoom(), 12));
    }
  }, [center, map]);
  return null;
};

export const LocationPicker = ({
  value,
  onChange,
  height = '320px',
  showGpsButton = true,
  className = '',
}) => {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const markerRef = useRef(null);

  const markerPos = value && value.lat && value.lng ? [value.lat, value.lng] : null;
  const isOutOfBounds = value && value.lat && value.lng && !isInChilikaBounds(value.lat, value.lng);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser');
      return;
    }
    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        onChange({ lat, lng });
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) {
          setGpsError('Location access was denied. Please tap directly on the map to pin.');
        } else if (err.code === 2) {
          setGpsError('Location unavailable. Please tap directly on the map.');
        } else {
          setGpsError('GPS request timed out. Please tap directly on the map.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleMarkerDragEnd = () => {
    const marker = markerRef.current;
    if (marker != null) {
      const latlng = marker.getLatLng();
      onChange({ lat: Number(latlng.lat.toFixed(6)), lng: Number(latlng.lng.toFixed(6)) });
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-500">
          Tap on the lagoon map to position the pin, or drag it.
        </span>
        {showGpsButton && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUseGps}
            loading={gpsLoading}
            className="text-xs"
          >
            <Navigation className="w-3.5 h-3.5 mr-1.5 text-lagoon-600" />
            Use My GPS
          </Button>
        )}
      </div>

      {gpsError && (
        <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Map display */}
      <div
        style={{ height, width: '100%' }}
        className="relative z-0 isolate rounded-2xl overflow-hidden border border-slate-300 shadow-sm"
      >
        <MapContainer
          center={markerPos || CHILIKA_MAP_DEFAULTS.center}
          zoom={markerPos ? 12 : CHILIKA_MAP_DEFAULTS.zoom}
          minZoom={CHILIKA_MAP_DEFAULTS.minZoom}
          maxZoom={CHILIKA_MAP_DEFAULTS.maxZoom}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onPick={onChange} />
          <MapRecenter center={markerPos ? value : null} />
          {markerPos && (
            <Marker
              ref={markerRef}
              position={markerPos}
              icon={pinIcon}
              draggable={true}
              eventHandlers={{ dragend: handleMarkerDragEnd }}
            />
          )}
        </MapContainer>
      </div>

      {/* Coordinate feedback and warning */}
      {markerPos && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
          <div className="text-slate-600 font-mono">
            Lat: <span className="font-semibold text-slate-900">{value.lat}</span>, Lng:{' '}
            <span className="font-semibold text-slate-900">{value.lng}</span>
          </div>

          {isOutOfBounds ? (
            <span className="text-rose-600 font-semibold flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Outside Chilika Region
            </span>
          ) : (
            <span className="text-emerald-600 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Within Chilika Boundary
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default LocationPicker;
