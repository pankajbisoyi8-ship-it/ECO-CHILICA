import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Camera, Landmark, Waves, PlusCircle, CheckCircle2 } from 'lucide-react';
import Container from '../../components/ui/Container';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import PhotoGallerySection from '../../components/gallery/PhotoGallerySection';
import { createGalleryPhoto } from '../../api/content';

export const GalleryPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const initialCategory =
    categoryParam === 'lake' || categoryParam === 'temple' ? categoryParam : 'all';
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Form state for citizen photo submission
  const [formData, setFormData] = useState({
    category: 'temple',
    titleEn: '',
    titleOr: '',
    locationEn: '',
    locationOr: '',
    descriptionEn: '',
    imageUrl: '',
    imageCredit: '',
    bestTimeToVisit: '',
    tags: '',
  });

  const handleSubmitPhoto = async (e) => {
    e.preventDefault();
    if (!formData.titleEn || !formData.imageUrl || !formData.locationEn) {
      alert('Please fill in required fields (Title, Photo URL, Location)');
      return;
    }

    setSubmitting(true);
    try {
      const tagsArray = formData.tags
        ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [formData.category === 'temple' ? 'Temple' : 'Lake', 'Chilika'];

      await createGalleryPhoto({
        ...formData,
        tags: tagsArray,
        featured: false,
      });

      setSubmittedSuccess(true);
      setRefreshKey((prev) => prev + 1);
      setTimeout(() => {
        setSubmittedSuccess(false);
        setModalOpen(false);
        setFormData({
          category: 'temple',
          titleEn: '',
          titleOr: '',
          locationEn: '',
          locationOr: '',
          descriptionEn: '',
          imageUrl: '',
          imageCredit: '',
          bestTimeToVisit: '',
          tags: '',
        });
      }, 1500);
    } catch (err) {
      console.error('Failed to submit photo', err);
      alert('Could not submit photo. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Redesigned Premium Gallery Heading Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-lagoon-50/35 to-white border-b border-slate-200/75 py-10 sm:py-14">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.10),transparent_55%)]" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_bottom_right,rgba(2,132,199,0.07),transparent_50%)]" />

        <Container className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8">
            <div className="max-w-2xl space-y-3.5">
              {/* Modern Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lagoon-50/90 backdrop-blur-sm border border-lagoon-200/80 shadow-xs text-xs font-semibold text-lagoon-800 tracking-wide animate-[heroFadeUp_0.5s_ease-out_0.05s_both]">
                <span className="w-2 h-2 rounded-full bg-lagoon-500 animate-pulse" aria-hidden="true" />
                <Camera className="w-3.5 h-3.5 text-lagoon-600" />
                <span>Chilika Birds, Lakes &amp; Destinations</span>
              </div>

              {/* Stylish Teal Heading */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.15] animate-[heroFadeUp_0.65s_ease-out_0.16s_both]">
                {t('gallery.title')}
              </h1>

              {/* Clean Subtitle */}
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl animate-[heroFadeUp_0.65s_ease-out_0.28s_both]">
                {t('gallery.subtitle')}
              </p>
            </div>

            {/* Attractive Add New Photo Button */}
            <div className="shrink-0 animate-[heroFadeUp_0.65s_ease-out_0.38s_both]">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="group inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-lagoon-600 to-teal-600 hover:from-lagoon-700 hover:to-teal-700 text-white text-sm font-semibold shadow-lg shadow-lagoon-600/20 hover:shadow-xl hover:shadow-lagoon-600/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-lagoon-500 focus:ring-offset-2 min-h-[46px]"
              >
                <PlusCircle className="w-4 h-4 text-lagoon-100 transition-transform duration-300 group-hover:rotate-90" />
                <span>Add New Photo</span>
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* Full-width Masonry Gallery Section */}
      <PhotoGallerySection
        key={refreshKey}
        initialCategory={initialCategory}
        showControls={true}
        showViewAllLink={false}
        simpleImages={true}
      />

      {/* Submit Photo Modal */}
      <Container>
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Contribute Temple or Lake Photo"
          maxWidth="max-w-xl"
        >
          {submittedSuccess ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">Photo Added to Gallery!</h3>
              <p className="text-xs text-slate-500">
                Thank you for contributing to the Chilika ecological and temple catalog.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitPhoto} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Category *"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  options={[
                    { value: 'temple', label: '🛕 Temple / Sacred Shrine' },
                    { value: 'lake', label: '🌊 Lake / Lagoon Spot' },
                  ]}
                />

                <Input
                  label="Location Name (English) *"
                  placeholder="e.g. Kalijai Island, Chilika"
                  value={formData.locationEn}
                  onChange={(e) => setFormData({ ...formData, locationEn: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Photo Title (English) *"
                  placeholder="e.g. Maa Kalijai Temple"
                  value={formData.titleEn}
                  onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                  required
                />
                <Input
                  label="Title (Odia / ଓଡ଼ିଆ - Optional)"
                  placeholder="e.g. ମା' କାଳୀଜାଈ ମନ୍ଦିର"
                  value={formData.titleOr}
                  onChange={(e) => setFormData({ ...formData, titleOr: e.target.value })}
                />
              </div>

              <Input
                label="Image URL (Unsplash or direct image link) *"
                placeholder="https://images.unsplash.com/..."
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Photo Attribution / Credit"
                  placeholder="e.g. Photo by Citizen Volunteer"
                  value={formData.imageCredit}
                  onChange={(e) => setFormData({ ...formData, imageCredit: e.target.value })}
                />
                <Input
                  label="Best Time to Visit"
                  placeholder="e.g. October to February"
                  value={formData.bestTimeToVisit}
                  onChange={(e) => setFormData({ ...formData, bestTimeToVisit: e.target.value })}
                />
              </div>

              <Textarea
                label="Description"
                placeholder="Briefly describe the historical, spiritual, or ecological significance..."
                rows={3}
                value={formData.descriptionEn}
                onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
              />

              <Input
                label="Tags (Comma-separated)"
                placeholder="Temple, Island, Sunrise, Scenic"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={submitting}
                  className="bg-lagoon-600 hover:bg-lagoon-700 text-white"
                >
                  Save Photo
                </Button>
              </div>
            </form>
          )}
        </Modal>
      </Container>
    </div>
  );
};

export default GalleryPage;
