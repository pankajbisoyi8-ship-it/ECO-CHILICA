import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { getSpecies, createSpecies, updateSpecies, deleteSpecies, getLocations } from '../../../api/content';
import { useToast } from '../../../context/ToastContext';
import PageHeader from '../../../components/ui/PageHeader';
import Button from '../../../components/ui/Button';
import DataTable from '../../../components/admin/DataTable';
import FormModal from '../../../components/admin/FormModal';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import Select from '../../../components/ui/Select';
import Badge from '../../../components/ui/Badge';

export const AdminSpeciesPage = () => {
  const toast = useToast();
  const [species, setSpecies] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [editingSp, setEditingSp] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    nameEn: '',
    nameOr: '',
    scientificName: '',
    category: 'bird',
    season: 'November to February',
    conservationStatus: 'Least Concern (IUCN)',
    descriptionEn: '',
    descriptionOr: '',
    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
    imageCredit: 'Photo: CC BY-SA 4.0',
    locationIds: [],
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [spData, locData] = await Promise.all([getSpecies(), getLocations()]);
      setSpecies(spData);
      setLocations(locData);
    } catch {
      toast.error('Failed to load species data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAdd = () => {
    setEditingSp(null);
    setFormData({
      nameEn: '',
      nameOr: '',
      scientificName: '',
      category: 'bird',
      season: 'November to February',
      conservationStatus: 'Least Concern (IUCN)',
      descriptionEn: '',
      descriptionOr: '',
      imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
      imageCredit: 'Photo: CC BY-SA 4.0',
      locationIds: [],
    });
    setModalOpen(true);
  };

  const openEdit = (sp) => {
    setEditingSp(sp);
    setFormData({
      nameEn: sp.nameEn || '',
      nameOr: sp.nameOr || '',
      scientificName: sp.scientificName || '',
      category: sp.category || 'bird',
      season: sp.season || '',
      conservationStatus: sp.conservationStatus || '',
      descriptionEn: sp.descriptionEn || '',
      descriptionOr: sp.descriptionOr || '',
      imageUrl: sp.imageUrl || '',
      imageCredit: sp.imageCredit || '',
      locationIds: sp.locations?.map((l) => l.id) || [],
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormLoading(true);
    try {
      // Build location objects
      const linkedLocs = locations.filter((l) => formData.locationIds.includes(l.id));
      const payload = {
        ...formData,
        locations: linkedLocs.map((l) => ({ id: l.id, nameEn: l.nameEn, nameOr: l.nameOr })),
      };

      if (editingSp) {
        await updateSpecies(editingSp.id, payload);
        toast.success('Species profile updated');
      } else {
        await createSpecies({ ...payload, key: formData.nameEn.toLowerCase().replace(/\s+/g, '-') });
        toast.success('Species added to catalog');
      }
      setModalOpen(false);
      await fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to save species');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    setFormLoading(true);
    try {
      await deleteSpecies(deleteModal.id);
      toast.success('Species profile deleted');
      setDeleteModal({ open: false, id: null });
      await fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    } finally {
      setFormLoading(false);
    }
  };

  const columns = [
    {
      header: 'Species Common & Scientific Name',
      render: (s) => (
        <div>
          <div className="font-bold text-slate-900 text-xs sm:text-sm">{s.nameEn}</div>
          <div className="text-[11px] font-serif italic text-slate-400">{s.scientificName}</div>
          {s.nameOr && <div className="text-xs font-odia text-lagoon-700">{s.nameOr}</div>}
        </div>
      ),
    },
    {
      header: 'Category',
      render: (s) => (
        <Badge tone="blue" size="sm">
          {s.category.toUpperCase()}
        </Badge>
      ),
    },
    {
      header: 'IUCN Status',
      render: (s) => (
        <Badge
          tone={
            s.conservationStatus.includes('Endangered')
              ? 'red'
              : s.conservationStatus.includes('Near')
              ? 'amber'
              : 'green'
          }
          size="sm"
        >
          {s.conservationStatus}
        </Badge>
      ),
    },
    {
      header: 'Season',
      accessor: 'season',
      render: (s) => <span className="text-xs text-slate-600">{s.season}</span>,
    },
    {
      header: 'Actions',
      render: (s) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteModal({ open: true, id: s.id })}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Biodiversity & Species"
        subtitle="Catalog dolphins, migratory waterfowl, commercial fish and crabs of Chilika."
        action={
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Species
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={species}
        loading={loading}
        searchPlaceholder="Search species by common or scientific name..."
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSp ? `Edit ${editingSp.nameEn}` : 'Add Species Profile'}
        onSubmit={handleSave}
        loading={formLoading}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Common Name (English)"
            value={formData.nameEn}
            onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
            required
          />
          <Input
            label="Name (Odia / ଓଡ଼ିଆ)"
            value={formData.nameOr}
            onChange={(e) => setFormData({ ...formData, nameOr: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Scientific Latin Name"
            placeholder="e.g. Orcaella brevirostris"
            value={formData.scientificName}
            onChange={(e) => setFormData({ ...formData, scientificName: e.target.value })}
            required
          />
          <Select
            label="Taxonomic Group"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            <option value="dolphin">Irrawaddy Dolphin</option>
            <option value="bird">Migratory / Resident Bird</option>
            <option value="fish">Fish, Crab or Crustacean</option>
            <option value="other">Other Flora/Fauna</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Best Sighting Season"
            value={formData.season}
            onChange={(e) => setFormData({ ...formData, season: e.target.value })}
          />
          <Input
            label="Conservation Status"
            value={formData.conservationStatus}
            onChange={(e) => setFormData({ ...formData, conservationStatus: e.target.value })}
          />
        </div>

        <Textarea
          label="Species Description (English)"
          rows={3}
          value={formData.descriptionEn}
          onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
          required
        />

        <Textarea
          label="Species Description (Odia)"
          rows={3}
          value={formData.descriptionOr}
          onChange={(e) => setFormData({ ...formData, descriptionOr: e.target.value })}
        />

        {/* Linked Locations Multi-Select Checkboxes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Link Primary Observation Spots
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200 max-h-36 overflow-y-auto">
            {locations.map((loc) => {
              const isChecked = formData.locationIds.includes(loc.id);
              return (
                <label key={loc.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, locationIds: [...formData.locationIds, loc.id] });
                      } else {
                        setFormData({
                          ...formData,
                          locationIds: formData.locationIds.filter((id) => id !== loc.id),
                        });
                      }
                    }}
                    className="w-3.5 h-3.5 rounded text-lagoon-600 focus:ring-lagoon-500"
                  />
                  <span>{loc.nameEn}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Photo URL"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          />
          <Input
            label="Image License Credit"
            value={formData.imageCredit}
            onChange={(e) => setFormData({ ...formData, imageCredit: e.target.value })}
          />
        </div>
      </FormModal>

      {/* Delete Modal */}
      <Modal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        title="Confirm Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to remove this species profile?
          </p>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteModal({ open: false, id: null })}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={formLoading}
              onClick={handleDelete}
            >
              Delete Species
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminSpeciesPage;
