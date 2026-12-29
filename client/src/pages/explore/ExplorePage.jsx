import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Trees,
  MapPin,
  Home,
  Anchor,
  Utensils,
  Search,
  Filter,
  Phone,
  CheckCircle2,
  ExternalLink,
  Map as MapIcon,
  Camera,
} from 'lucide-react';
import { getSpecies, getLocations, getListings } from '../../api/content';
import { pickLang } from '../../utils/lang';
import Container from '../../components/ui/Container';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import BaseMap from '../../components/map/BaseMap';
import PlaceMarkers from '../../components/map/PlaceMarkers';
import PhotoGallerySection from '../../components/gallery/PhotoGallerySection';

export const ExplorePage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'wildlife';

  const [species, setSpecies] = useState([]);
  const [locations, setLocations] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [speciesCategory, setSpeciesCategory] = useState('all');
  const [selectedArea, setSelectedArea] = useState('all');
  const [showPlacesMap, setShowPlacesMap] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [sp, loc, list] = await Promise.all([
          getSpecies(),
          getLocations(),
          getListings(),
        ]);
        setSpecies(sp);
        setLocations(loc);
        setListings(list);
      } catch (err) {
        console.error('Failed to load explore content', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  // Filtered Wildlife
  const filteredSpecies = species.filter((s) => {
    if (speciesCategory !== 'all' && s.category !== speciesCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        s.nameEn.toLowerCase().includes(q) ||
        (s.nameOr && s.nameOr.includes(q)) ||
        s.scientificName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filtered Places
  const filteredPlaces = locations.filter((l) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        l.nameEn.toLowerCase().includes(q) ||
        (l.nameOr && l.nameOr.includes(q)) ||
        l.type.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filtered Listings
  const filteredListings = listings.filter((l) => {
    if (activeTab === 'stay' && l.type !== 'homestay') return false;
    if (activeTab === 'boats' && l.type !== 'boat' && l.type !== 'guide') return false;
    if (activeTab === 'eat' && l.type !== 'restaurant') return false;
    if (selectedArea !== 'all' && String(l.locationId) !== String(selectedArea)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        l.name.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        (l.address && l.address.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const tabs = [
    { id: 'wildlife', label: t('explore.tabs.wildlife'), icon: Trees },
    { id: 'places', label: t('explore.tabs.places'), icon: MapPin },
    { id: 'photos', label: t('explore.tabs.photos') || 'Temples & Lakes', icon: Camera },
    { id: 'stay', label: t('explore.tabs.stay'), icon: Home },
    { id: 'boats', label: t('explore.tabs.boats'), icon: Anchor },
    { id: 'eat', label: t('explore.tabs.eat'), icon: Utensils },
  ];

  return (
    <div className="py-10 sm:py-16 bg-slate-50 min-h-screen">
      <Container>
        <PageHeader
          badge={
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lagoon-50 text-lagoon-700 font-semibold text-xs border border-lagoon-200">
              <Trees className="w-3.5 h-3.5" />
              Chilika Ecotourism & Biodiversity
            </span>
          }
          title={t('explore.title')}
          subtitle={t('explore.subtitle')}
        />

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar border-b border-slate-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition shrink-0 min-h-[44px] ${
                  isActive
                    ? 'bg-lagoon-600 text-white shadow-md shadow-lagoon-600/20'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Secondary Filter Bar */}
        {activeTab !== 'photos' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 mb-8">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t('explore.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500"
              />
            </div>

            {/* Tab-specific sub-filters */}
            {activeTab === 'wildlife' && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={speciesCategory}
                  onChange={(e) => setSpeciesCategory(e.target.value)}
                  className="w-full sm:w-auto text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                >
                  <option value="all">All Groups</option>
                  <option value="dolphin">Irrawaddy Dolphins</option>
                  <option value="bird">Migratory & Resident Birds</option>
                  <option value="fish">Fish, Crabs & Prawns</option>
                </select>
              </div>
            )}

            {activeTab === 'places' && (
              <Button
                size="sm"
                variant={showPlacesMap ? 'primary' : 'outline'}
                onClick={() => setShowPlacesMap(!showPlacesMap)}
                className="w-full sm:w-auto text-xs"
              >
                <MapIcon className="w-3.5 h-3.5 mr-1.5" />
                {showPlacesMap ? 'Hide Map View' : 'Show on Chilika Map'}
              </Button>
            )}

            {['stay', 'boats', 'eat'].includes(activeTab) && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full sm:w-auto text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                >
                  <option value="all">All Lagoon Areas</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {pickLang(loc, 'name')}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Directory Notice for Tourist Safety */}
        {['stay', 'boats', 'eat'].includes(activeTab) && (
          <div className="mb-6 bg-sand-100/70 border border-sand-300/80 p-3.5 rounded-2xl text-xs text-sand-800">
            {t('explore.directoryNotice')}
          </div>
        )}

        {/* Content Body */}
        {loading ? (
          <div className="py-24 text-center">
            <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
            <p className="text-sm text-slate-500">Loading catalog...</p>
          </div>
        ) : (
          <>
            {/* 1. WILDLIFE TAB */}
            {activeTab === 'wildlife' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSpecies.map((sp) => (
                  <Link key={sp.id} to={`/explore/species/${sp.id}`} className="group">
                    <Card
                      image={sp.imageUrl}
                      imagePosition={sp.imagePosition}
                      title={pickLang(sp, 'name')}
                      subtitle={sp.scientificName}
                      imageClassName="h-52"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Badge tone="blue" size="sm">
                          {sp.category.toUpperCase()}
                        </Badge>
                        <Badge
                          tone={
                            sp.conservationStatus.includes('Endangered')
                              ? 'red'
                              : sp.conservationStatus.includes('Near Threatened')
                              ? 'amber'
                              : 'green'
                          }
                          size="sm"
                        >
                          {sp.conservationStatus}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-3">
                        {pickLang(sp, 'description')}
                      </p>
                      <div className="text-[11px] text-slate-400">
                        🗓️ {sp.season}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            {/* 2. PLACES TAB */}
            {activeTab === 'places' && (
              <div className="space-y-6">
                {showPlacesMap && (
                  <div className="h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-md">
                    <BaseMap height="100%">
                      <PlaceMarkers places={filteredPlaces} />
                    </BaseMap>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPlaces.map((place) => (
                    <Link key={place.id} to={`/explore/places/${place.id}`}>
                      <Card
                        image={place.imageUrl}
                        title={pickLang(place, 'name')}
                        subtitle={place.type.replace('_', ' ').toUpperCase()}
                        imageClassName="h-48"
                        footer={
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>Best: {place.bestSeason}</span>
                            {place.waterStatus && (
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
                                Water: {place.waterStatus}
                              </Badge>
                            )}
                          </div>
                        }
                      >
                        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                          {pickLang(place, 'description')}
                        </p>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 3. TEMPLES & LAKES PHOTO GALLERY TAB */}
            {activeTab === 'photos' && (
              <div className="space-y-6">
                <PhotoGallerySection
                  showControls={true}
                  showViewAllLink={false}
                />
              </div>
            )}

            {/* 4. STAY / BOATS / EAT DIRECTORY TABS */}
            {['stay', 'boats', 'eat'].includes(activeTab) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((item) => {
                  const linkedLocation = locations.find((l) => l.id === item.locationId);
                  return (
                    <Card
                      key={item.id}
                      image={item.imageUrl}
                      title={item.name}
                      subtitle={linkedLocation ? pickLang(linkedLocation, 'name') : 'Chilika Lake'}
                      imageClassName="h-48"
                      footer={
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold text-slate-800">
                            {item.priceInfo}
                          </span>
                          {item.phone && (
                            <a
                              href={`tel:${item.phone}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-lagoon-600 hover:bg-lagoon-700 text-white text-xs font-semibold shadow-xs transition"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>{t('common.call')}</span>
                            </a>
                          )}
                        </div>
                      }
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Badge tone="gray" size="sm">
                          {item.type.toUpperCase()}
                        </Badge>
                        {item.isVerified && (
                          <Badge tone="green" size="sm">
                            <CheckCircle2 className="w-3 h-3 mr-1 inline" />
                            Verified Provider
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-3">
                        {item.description}
                      </p>
                      {item.address && (
                        <p className="text-[11px] text-slate-400 line-clamp-1">
                          📍 {item.address}
                        </p>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}
      </Container>
    </div>
  );
};

export default ExplorePage;
