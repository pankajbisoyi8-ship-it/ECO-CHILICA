import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { pickLang } from '../../utils/lang';

const placeIcon = L.divIcon({
  className: 'place-marker-icon',
  html: `<div style="
    background-color: #0f766e;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 14px;
  ">📍</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -15],
});

export const PlaceMarkers = ({ places = [], onSelect }) => {
  return (
    <>
      {places.map((place) => {
        if (!place.latitude || !place.longitude) return null;
        return (
          <Marker
            key={place.id}
            position={[place.latitude, place.longitude]}
            icon={placeIcon}
            eventHandlers={{
              click: () => onSelect && onSelect(place),
            }}
          >
            <Popup>
              <div className="p-1 max-w-[200px]">
                {place.imageUrl && (
                  <img
                    src={place.imageUrl}
                    alt=""
                    className="w-full h-20 object-cover rounded-lg mb-2"
                  />
                )}
                <h4 className="font-bold text-xs text-slate-900">{pickLang(place, 'name')}</h4>
                <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">
                  {pickLang(place, 'description')}
                </p>
                {place.waterStatus && (
                  <div className="mt-2 text-[10px] text-slate-500">
                    Water Quality: <span className="font-semibold capitalize text-emerald-600">{place.waterStatus}</span>
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};

export default PlaceMarkers;
