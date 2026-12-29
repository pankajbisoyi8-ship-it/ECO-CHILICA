import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MapPin, Calendar, Shield, ExternalLink, BookOpen, AlertCircle } from 'lucide-react';
import { getSpeciesById } from '../../api/content';
import { pickLang } from '../../utils/lang';
import Container from '../../components/ui/Container';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';

export const SpeciesDetailPage = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const [species, setSpecies] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSp = async () => {
      setLoading(true);
      try {
        const res = await getSpeciesById(id);
        setSpecies(res);
      } catch (err) {
        console.error('Failed to load species', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSp();
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
        <p className="text-sm text-slate-500">Loading species profile...</p>
      </div>
    );
  }

  if (!species) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-slate-500">Species not found.</p>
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
            to="/explore?tab=wildlife"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Wildlife Catalog</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden">
          {/* Hero Image with Photo Credit */}
          <div className="relative h-72 sm:h-96 w-full bg-slate-100">
            <img
              src={species.imageUrl}
              alt={species.nameEn}
              style={species.imagePosition ? { objectPosition: species.imagePosition } : undefined}
              className="w-full h-full object-cover"
            />
            {species.imageCredit && (
              <div className="absolute bottom-3 right-3 bg-slate-900/70 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] text-white">
                {species.imageCredit}
              </div>
            )}
          </div>

          {/* Details Content */}
          <div className="p-4 sm:p-10 space-y-8">
            <div className="border-b border-slate-100 pb-6 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue" size="sm">
                  {species.category.toUpperCase()}
                </Badge>
                <Badge
                  tone={
                    species.conservationStatus.includes('Endangered')
                      ? 'red'
                      : species.conservationStatus.includes('Near Threatened')
                      ? 'amber'
                      : 'green'
                  }
                  size="sm"
                >
                  {species.conservationStatus}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.15]">
                {pickLang(species, 'name')}
              </h1>

              {species.nameOr && (
                <div className="text-lg text-lagoon-700 font-odia font-semibold">
                  {species.nameOr}
                </div>
              )}

              <p className="text-sm font-serif italic text-slate-500">
                {species.scientificName}
              </p>
            </div>

            {/* Natural History Description */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Natural History & Behavior
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {pickLang(species, 'description')}
              </p>
            </div>

            {/* Quick Sighting Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase">
                  <Calendar className="w-4 h-4 text-lagoon-600" />
                  <span>Optimal Observation Season</span>
                </div>
                <div className="text-sm font-bold text-slate-800">
                  {species.season}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Conservation Status</span>
                </div>
                <div className="text-sm font-bold text-slate-800">
                  {species.conservationStatus}
                </div>
              </div>
            </div>

            {/* Where to Observe in Chilika */}
            {species.locations && species.locations.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  Primary Sighting Locations
                </h3>
                <div className="flex flex-wrap gap-2">
                  {species.locations.map((loc) => (
                    <Link
                      key={loc.id}
                      to={`/explore/places/${loc.id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-lagoon-50 border border-slate-200 text-xs font-semibold text-slate-800 hover:text-lagoon-700 transition"
                    >
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{pickLang(loc, 'name')}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Responsible Tourist Note */}
            <div className="bg-ocean-50/70 border border-ocean-200/80 rounded-2xl p-5 flex items-start gap-3 text-xs sm:text-sm text-ocean-950">
              <BookOpen className="w-5 h-5 text-ocean-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-1">Observation Protocol:</span>
                Never chase or shout around this species. Always maintain at least 50 meters distance and follow local boatman safety instructions.
                <div className="mt-2">
                  <Link to="/guidelines" className="text-lagoon-700 font-semibold underline">
                    Read the Full Responsible Tourism Guidelines →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default SpeciesDetailPage;
