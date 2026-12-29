import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Upload,
  X,
  AlertTriangle,
  Droplets,
  FishOff,
  Leaf,
  Compass,
  HelpCircle,
  Trash2,
  Lock,
  Send,
  Save,
} from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { getCategories, submitReport } from '../../api/reports';
import { isInChilikaBounds } from '../../utils/geo';
import { pickLang } from '../../utils/lang';
import { useToast } from '../../context/ToastContext';
import Container from '../../components/ui/Container';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import LocationPicker from '../../components/map/LocationPicker';

const DRAFT_KEY = 'ecowatch_report_draft';

// Icon map for category cards (supports both PascalCase mock names and kebab-case DB names)
const ICON_MAP = {
  Trash2: Trash2,
  trash: Trash2,
  Droplets: Droplets,
  droplet: Droplets,
  FishOff: FishOff,
  fish: FishOff,
  AlertTriangle: AlertTriangle,
  'shield-alert': AlertTriangle,
  Leaf: Leaf,
  sprout: Leaf,
  Compass: Compass,
  binoculars: Compass,
  HelpCircle: HelpCircle,
  'circle-alert': HelpCircle,
};

export const ReportPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Form State
  const [categoryId, setCategoryId] = useState(null);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState([]); // array of { file, previewUrl }
  const [location, setLocation] = useState(null); // { lat, lng }
  const [locationName, setLocationName] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  // UI & Validation State
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // 1. Fetch categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
        // Load draft if saved
        const savedDraft = localStorage.getItem(DRAFT_KEY);
        if (savedDraft) {
          try {
            const draft = JSON.parse(savedDraft);
            if (draft.categoryId) setCategoryId(draft.categoryId);
            if (draft.description) setDescription(draft.description);
            if (draft.locationName) setLocationName(draft.locationName);
            if (draft.reporterName) setReporterName(draft.reporterName);
            if (draft.reporterContact) setReporterContact(draft.reporterContact);
            if (draft.location) setLocation(draft.location);
          } catch (e) {
            console.error('Failed to parse draft', e);
          }
        }
      } catch (err) {
        toast.error('Failed to load incident categories.');
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCats();
  }, [toast]);

  // 2. Auto-save text draft
  useEffect(() => {
    const draft = {
      categoryId,
      description,
      locationName,
      reporterName,
      reporterContact,
      location,
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [categoryId, description, locationName, reporterName, reporterContact, location]);

  // 3. Handle photo selection & compression
  const handlePhotoSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (photos.length + files.length > 3) {
      toast.error('You can upload a maximum of 3 photos.');
      return;
    }

    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.error(`${file.name} is not a supported image (JPG, PNG, WebP only).`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds the 5MB size limit.`);
        continue;
      }

      try {
        // Compress client-side
        const options = {
          maxSizeMB: 1.5,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
        };
        const compressed = await imageCompression(file, options);
        const previewUrl = URL.createObjectURL(compressed);
        setPhotos((prev) => [...prev, { file: compressed, previewUrl }]);
      } catch (err) {
        // Fallback to original
        const previewUrl = URL.createObjectURL(file);
        setPhotos((prev) => [...prev, { file, previewUrl }]);
      }
    }
  };

  const removePhoto = (idx) => {
    setPhotos((prev) => {
      const copy = [...prev];
      URL.revokeObjectURL(copy[idx].previewUrl);
      copy.splice(idx, 1);
      return copy;
    });
  };

  // 4. Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!categoryId) {
      newErrors.category = t('report.categoryError');
    }

    if (!description.trim() || description.length < 10) {
      newErrors.description = t('report.descError');
    }

    if (!location || !location.lat || !location.lng) {
      newErrors.location = 'Please select a location on the map.';
    } else if (!isInChilikaBounds(location.lat, location.lng)) {
      newErrors.location = t('report.outOfBounds');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('categoryId', categoryId);
      formData.append('description', description);
      formData.append('latitude', location.lat);
      formData.append('longitude', location.lng);
      formData.append('locationName', locationName);
      formData.append('reporterName', reporterName);
      formData.append('reporterContact', reporterContact);
      formData.append('website', websiteHoneypot);

      photos.forEach((p) => {
        formData.append('photos', p.file);
      });

      const res = await submitReport(formData);
      const code = res?.data?.referenceCode || res?.referenceCode || 'CHK-2026-PENDING';

      // Clear draft on success
      localStorage.removeItem(DRAFT_KEY);

      toast.success('Report submitted successfully!');
      navigate(`/report/success?code=${encodeURIComponent(code)}`, { state: { code } });
    } catch (err) {
      toast.error(err.message || 'Submission failed. Please check connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 sm:py-14 bg-slate-50 min-h-screen">
      <Container size="narrow">
        <PageHeader
          badge={
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 font-semibold text-xs border border-rose-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              Citizen Environmental Watch
            </span>
          }
          title={t('report.title')}
          subtitle={t('report.subtitle')}
        />

        <form onSubmit={handleSubmit} className="space-y-8 bg-white p-4 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm">
          {/* Section 1: Category Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              {t('report.categoryLabel')} <span className="text-rose-500">*</span>
            </label>

            {errors.category && (
              <p className="text-xs text-rose-600 font-medium">{errors.category}</p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {categories.map((cat) => {
                const IconComponent = ICON_MAP[cat.icon] || AlertTriangle;
                const isSelected = categoryId === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryId(cat.id);
                      if (errors.category) setErrors((prev) => ({ ...prev, category: null }));
                    }}
                    className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition min-h-[86px] sm:min-h-[90px] ${
                      isSelected
                        ? 'border-lagoon-600 bg-lagoon-50/80 text-lagoon-900 ring-2 ring-lagoon-500 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <IconComponent
                      className={`w-6 h-6 mb-2 ${
                        isSelected ? 'text-lagoon-600' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-xs font-semibold leading-snug">
                      {pickLang(cat, 'name')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Description */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <label htmlFor="description" className="block text-sm font-bold text-slate-900">
                {t('report.descLabel')} <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-xs font-mono ${
                  description.length < 10
                    ? 'text-rose-500'
                    : description.length > 900
                    ? 'text-amber-500'
                    : 'text-slate-400'
                }`}
              >
                {description.length} / 1000 {t('report.descHint')}
              </span>
            </div>

            <Textarea
              id="description"
              rows={4}
              maxLength={1000}
              placeholder={t('report.descPlaceholder')}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: null }));
              }}
              error={errors.description}
            />
          </div>

          {/* Section 3: Photos Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              {t('report.photosLabel')}
            </label>
            <p className="text-xs text-slate-500">{t('report.photosHint')}</p>

            <div className="flex flex-wrap items-center gap-3">
              {photos.map((photo, idx) => (
                <div key={idx} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-slate-200 group">
                  <img
                    src={photo.previewUrl}
                    alt="Upload thumbnail"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/70 text-white hover:bg-rose-600 transition"
                    aria-label="Remove photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {photos.length < 3 && (
                <label className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 hover:border-lagoon-500 bg-slate-50 hover:bg-lagoon-50/50 flex flex-col items-center justify-center cursor-pointer transition text-slate-400 hover:text-lagoon-600">
                  <Upload className="w-6 h-6 mb-1" />
                  <span className="text-[11px] font-medium">Add Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Section 4: Map Location Picker */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              {t('report.locationLabel')} <span className="text-rose-500">*</span>
            </label>

            {errors.location && (
              <p className="text-xs text-rose-600 font-medium bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                {errors.location}
              </p>
            )}

            <LocationPicker
              value={location}
              onChange={(newLoc) => {
                setLocation(newLoc);
                if (errors.location) setErrors((prev) => ({ ...prev, location: null }));
              }}
              height="clamp(260px, 42vh, 360px)"
            />

            <Input
              label={t('report.placeNameLabel')}
              placeholder={t('report.placeNamePlaceholder')}
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              maxLength={120}
            />
          </div>

          {/* Section 5: Reporter Contact & Privacy */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('report.nameLabel')}
                placeholder={t('report.namePlaceholder')}
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                maxLength={80}
              />
              <Input
                label={t('report.contactLabel')}
                placeholder={t('report.contactPlaceholder')}
                value={reporterContact}
                onChange={(e) => setReporterContact(e.target.value)}
                maxLength={80}
              />
            </div>

            <div className="bg-ocean-50/80 border border-ocean-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-ocean-900">
              <Lock className="w-4 h-4 text-ocean-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{t('report.privacyNote')}</p>
            </div>
          </div>

          {/* Off-screen Honeypot input for anti-spam bots */}
          <div className="absolute -left-[9999px] opacity-0" aria-hidden="true">
            <input
              type="text"
              name="website"
              tabIndex="-1"
              autoComplete="off"
              value={websiteHoneypot}
              onChange={(e) => setWebsiteHoneypot(e.target.value)}
            />
          </div>

          {/* Submission Action */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5 text-slate-400" />
              {t('report.draftSaved')}
            </span>

            <Button
              type="submit"
              size="lg"
              loading={submitting}
              className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white min-w-[200px]"
            >
              <Send className="w-4 h-4 mr-2" />
              {submitting ? t('report.submittingButton') : t('report.submitButton')}
            </Button>
          </div>
        </form>
      </Container>
    </div>
  );
};

export default ReportPage;
