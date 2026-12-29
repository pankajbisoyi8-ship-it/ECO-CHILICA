import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MapPin } from 'lucide-react';
import { getLocations, createLocation, updateLocation, deleteLocation } from '../../../api/content';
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

export const AdminLocationsPage = () => {
  const toast = useToast();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [editingLoc, setEditingLoc] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    nameEn: '',
    nameOr: '',
    type: 'dolphin_spot',
    descriptionEn: '',
    descriptionOr: '',
    latitude: 19.67,
    longitude: 85.43,
    bestSeason: 'November to February',
    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
    imageCredit: 'Photo: Chilika EcoWatch',
    waterStatus: 'good',
  });

  const fetchLocs = async () => {
    setLoading(true);
    try {
      const data = await getLocations();
      setLocations(data);
    } catch {
      toast.error('Failed to load locations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocs();
  }, []);

  const openAdd = () => {
    setEditingLoc(null);
    setFormData({
      nameEn: '',
      nameOr: '',
      type: 'dolphin_spot',
      descriptionEn: '',
      descriptionOr: '',
      latitude: 19.67,
      longitude: 85.43,
      bestSeason: 'November to February',
      imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
      imageCredit: 'Photo: Chilika EcoWatch',
      waterStatus: 'good',
    });
    setModalOpen(true);
  };

  const openEdit = (loc) => {
    setEditingLoc(loc);
    setFormData({
      nameEn: loc.nameEn || '',
      nameOr: loc.nameOr || '',
      type: loc.type || 'dolphin_spot',
      descriptionEn: loc.descriptionEn || '',
      descriptionOr: loc.descriptionOr || '',
      latitude: loc.latitude || 19.67,
      longitude: loc.longitude || 85.43,
      bestSeason: loc.bestSeason || '',
      imageUrl: loc.imageUrl || '',
      imageCredit: loc.imageCredit || '',
      waterStatus: loc.waterStatus || 'good',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormLoading(true);
    try {
      if (editingLoc) {
        await updateLocation(editingLoc.id, formData);
        toast.success('Destination updated successfully');
      } else {
        await createLocation({ ...formData, key: formData.nameEn.toLowerCase().replace(/\s+/g, '-') });
        toast.success('Destination created successfully');
      }
      setModalOpen(false);
      await fetchLocs();
    } catch (err) {
      toast.error(err.message || 'Failed to save location');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    setFormLoading(true);
    try {
      await deleteLocation(deleteModal.id);
      toast.success('Destination removed');
      setDeleteModal({ open: false, id: null });
      await fetchLocs();
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    } finally {
      setFormLoading(false);
    }
  };

  const columns = [
    {
      header: 'Destination Name',
      render: (l) => (
        <div>
          <div className="font-bold text-slate-900 text-xs sm:text-sm">{l.nameEn}</div>
          {l.nameOr && <div className="text-xs font-odia text-lagoon-700">{l.nameOr}</div>}
        </div>
      ),
    },
    {
      header: 'Type',
      render: (l) => (
        <Badge tone="blue" size="sm">
          {l.type.replace('_', ' ').toUpperCase()}
        </Badge>
      ),
    },
    {
      header: 'Best Season',
      accessor: 'bestSeason',
      render: (l) => <span className="text-xs text-slate-600">{l.bestSeason}</span>,
    },
    {
      header: 'Water Status',
      render: (l) => (
        <Badge tone={l.waterStatus === 'good' ? 'green' : 'amber'} size="sm">
          {l.waterStatus || 'None'}
        </Badge>
      ),
    },
    {
      header: 'Coordinates',
      render: (l) => (
        <span className="font-mono text-xs text-slate-500">
          {l.latitude}, {l.longitude}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (l) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => openEdit(l)}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteModal({ open: true, id: l.id })}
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
        title="Manage Destinations & Spots"
        subtitle="Maintain key tourist points, coordinates, season recommendations and water statuses."
        action={
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Destination
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={locations}
        loading={loading}
        searchPlaceholder="Search destinations..."
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLoc ? `Edit ${editingLoc.nameEn}` : 'Add Destination'}
        onSubmit={handleSave}
        loading={formLoading}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Name (English)"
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
          <Select
            label="Spot Category"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          >
            <option value="dolphin_spot">Dolphin Spotting Point</option>
            <option value="bird_spot">Birding Sanctuary / Marsh</option>
            <option value="island">Lagoon Island</option>
            <option value="viewpoint">Scenic Sunset Viewpoint</option>
            <option value="village">Coastal Fishing Village</option>
          </Select>

          <Input
            label="Best Season to Visit"
            value={formData.bestSeason}
            onChange={(e) => setFormData({ ...formData, bestSeason: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Latitude"
            type="number"
            step="0.0001"
            value={formData.latitude}
            onChange={(e) => setFormData({ ...formData, latitude: Number(e.target.value) })}
          />
          <Input
            label="Longitude"
            type="number"
            step="0.0001"
            value={formData.longitude}
            onChange={(e) => setFormData({ ...formData, longitude: Number(e.target.value) })}
          />
        </div>

        <Textarea
          label="Description (English)"
          rows={3}
          value={formData.descriptionEn}
          onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
          required
        />

        <Textarea
          label="Description (Odia)"
          rows={3}
          value={formData.descriptionOr}
          onChange={(e) => setFormData({ ...formData, descriptionOr: e.target.value })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Cover Image URL"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          />
          <Input
            label="Photo Attribution / Credit"
            value={formData.imageCredit}
            onChange={(e) => setFormData({ ...formData, imageCredit: e.target.value })}
          />
        </div>
      </FormModal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        title="Confirm Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete this destination from the database?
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
              Delete Destination
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminLocationsPage;
