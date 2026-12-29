import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Droplet,
  ExternalLink,
  Trees,
  Phone,
  Store,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { getLocationById, getSpecies, getListings } from '../../api/content';
import { pickLang } from '../../utils/lang';
import Container from '../../components/ui/Container';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import BaseMap from '../../components/map/BaseMap';
import { Marker } from 'react-leaflet';
import L from 'leaflet';

const placePin = L.divIcon({
  className: 'place-detail-pin',
  html: `<div style="
    background-color: #0f766e;
    width: 32px;
    height: 32px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid white;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

export const PlaceDetailPage = () => {
  const { id } = useParams();
  const { t } = useTranslation();

  const [place, setPlace] = useState(null);
  const [speciesList, setSpeciesList] = useState([]);
  const [nearbyListings, setNearbyListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlaceData = async () => {
      setLoading(true);
      try {
        const [loc, allSpecies, allListings] = await Promise.all([
          getLocationById(id),
          getSpecies(),
          getListings({ locationId: id }),
        ]);
        setPlace(loc);
        // Find species linked to this location
        const linkedSpecies = allSpecies.filter((s) =>
          s.locations?.some((l) => String(l.id) === String(id) || l.key === loc.key)
        );
        setSpeciesList(linkedSpecies);
        setNearbyListings(allListings);
      } catch (err) {
        console.error('Failed to load place details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaceData();
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
        <p className="text-sm text-slate-500">Loading destination details...</p>
      </div>
    );
  }

  if (!place) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-slate-500">Destination not found.</p>
        <Link to="/explore">
          <Button variant="outline" size="sm">
            Back to Explore
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-16 bg-slate-50 min-h-screen">
      <Container size="narrow">
        <div className="mb-6">
          <Link
            to="/explore?tab=places"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Destinations</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden space-y-8 pb-10">
          {/* Hero Banner */}
          <div className="relative h-72 sm:h-96 w-full bg-slate-100">
            <img
              src={place.imageUrl}
              alt={place.nameEn}
              className="w-full h-full object-cover"
            />
            {place.imageCredit && (
              <div className="absolute bottom-3 right-3 bg-slate-900/70 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] text-white">
                {place.imageCredit}
              </div>
            )}
          </div>

          <div className="px-4 sm:px-10 space-y-8">
            {/* Header info */}
            <div className="border-b border-slate-100 pb-6 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue" size="sm">
                  {place.type.replace('_', ' ').toUpperCase()}
                </Badge>
                {place.waterStatus && (
                  <Link to="/water">
                    <Badge
                      tone={
                        place.waterStatus === 'good'
                          ? 'green'
                          : place.waterStatus === 'moderate'
                          ? 'amber'
                          : 'red'
                      }
                      size="sm"
                    >
                      <Droplet className="w-3 h-3 mr-1 inline" />
                      Water Quality: {place.waterStatus}
                    </Badge>
                  </Link>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.15]">
                {pickLang(place, 'name')}
              </h1>

              {place.nameOr && (
                <div className="text-lg text-lagoon-700 font-odia font-semibold">
                  {place.nameOr}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                About this Destination
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {pickLang(place, 'description')}
              </p>
            </div>

            {/* Season & Coordinates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase">
                  <Calendar className="w-4 h-4 text-lagoon-600" />
                  <span>Best Visiting Months</span>
                </div>
                <div className="text-sm font-bold text-slate-800">{place.bestSeason}</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  <span>Geographical Position</span>
                </div>
                <div className="text-sm font-bold text-slate-800 font-mono">
                  {place.latitude}, {place.longitude}
                </div>
              </div>
            </div>

            {/* Map view */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Location Map
              </h3>
              <div className="h-64 rounded-2xl overflow-hidden border border-slate-200">
                <BaseMap center={[place.latitude, place.longitude]} zoom={13} height="100%">
                  <Marker position={[place.latitude, place.longitude]} icon={placePin} />
                </BaseMap>
              </div>
            </div>

            {/* Wildlife spotted here */}
            {speciesList.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Trees className="w-4 h-4 text-lagoon-600" />
                  Wildlife Commonly Observed Here
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {speciesList.map((sp) => (
                    <Link
                      key={sp.id}
                      to={`/explore/species/${sp.id}`}
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-3 transition"
                    >
                      <img
                        src={sp.imageUrl}
                        alt=""
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {pickLang(sp, 'name')}
                        </div>
                        <div className="text-[11px] text-slate-400 italic">
                          {sp.scientificName}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Nearby verified listings */}
            {nearbyListings.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Store className="w-4 h-4 text-ocean-600" />
                  Local Stays, Boats & Seafood
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {nearbyListings.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-slate-400 uppercase">
                            {item.type}
                          </span>
                          <span className="font-bold text-lagoon-700">{item.priceInfo}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                      {item.phone && (
                        <div className="mt-3 pt-3 border-t border-slate-100">
                          <a
                            href={`tel:${item.phone}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-lagoon-700 hover:text-lagoon-800"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            Call: {item.phone}
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default PlaceDetailPage;
