import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { CHILIKA_MAP_DEFAULTS } from '../../utils/geo';

// Fix default Leaflet icon paths in Vite builds using bundled assets
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const TILE_PROVIDERS = [
  {
    name: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  {
    name: 'OSM France',
    url: 'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap France | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  {
    name: 'Carto Voyager',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
  },
];

// Ensures Leaflet recalculates dimensions across responsive layout/orientation changes
const MapResizeObserver = () => {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    if (!container) return;

    const handleInvalidate = () => {
      map.invalidateSize({ animate: false });
    };

    const t1 = setTimeout(handleInvalidate, 50);
    const t2 = setTimeout(handleInvalidate, 250);

    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleInvalidate);
      observer.observe(container);
    }
    window.addEventListener('resize', handleInvalidate);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', handleInvalidate);
    };
  }, [map]);

  return null;
};

export const BaseMap = ({
  center = CHILIKA_MAP_DEFAULTS.center,
  zoom = CHILIKA_MAP_DEFAULTS.zoom,
  height = '450px',
  children,
  className = '',
  scrollWheelZoom = true,
  dragging = true,
  zoomControl = true,
  zoomControlPosition = 'topleft',
  maxBounds,
  maxBoundsViscosity = 0.5,
  ...props
}) => {
  const [providerIndex, setProviderIndex] = useState(0);
  const tileErrorCountRef = useRef(0);
  const useCustomZoomControl = zoomControl && zoomControlPosition !== 'topleft';
  const activeProvider = TILE_PROVIDERS[providerIndex] || TILE_PROVIDERS[0];

  const handleTileError = () => {
    tileErrorCountRef.current += 1;
    if (tileErrorCountRef.current >= 4 && providerIndex < TILE_PROVIDERS.length - 1) {
      tileErrorCountRef.current = 0;
      setProviderIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      style={{ height, width: '100%', minHeight: height === '100%' ? '300px' : height }}
      className={`relative z-0 isolate rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100 ${className}`}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        minZoom={CHILIKA_MAP_DEFAULTS.minZoom}
        maxZoom={CHILIKA_MAP_DEFAULTS.maxZoom}
        maxBounds={maxBounds}
        maxBoundsViscosity={maxBounds ? maxBoundsViscosity : undefined}
        scrollWheelZoom={scrollWheelZoom}
        dragging={dragging}
        touchZoom={true}
        doubleClickZoom={true}
        zoomControl={useCustomZoomControl ? false : zoomControl}
        style={{ height: '100%', width: '100%', minHeight: height === '100%' ? '300px' : height }}
        {...props}
      >
        <TileLayer
          key={activeProvider.url}
          attribution={activeProvider.attribution}
          url={activeProvider.url}
          eventHandlers={{
            tileerror: handleTileError,
          }}
        />
        <MapResizeObserver />
        {useCustomZoomControl && <ZoomControl position={zoomControlPosition} />}
        {children}
      </MapContainer>
    </div>
  );
};

export default BaseMap;
