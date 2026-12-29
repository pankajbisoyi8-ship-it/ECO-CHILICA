import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, CheckCircle2, Phone } from 'lucide-react';
import { getListings, createListing, updateListing, deleteListing, getLocations } from '../../../api/content';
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

export const AdminListingsPage = () => {
  const toast = useToast();
  const [listings, setListings] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [editingItem, setEditingItem] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form
  const [formData, setFormData] = useState({
    name: '',
    type: 'homestay',
    description: '',
    locationId: '',
    address: '',
    phone: '',
    priceInfo: 'Rs 1,000 - 2,000',
    isVerified: true,
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [listData, locData] = await Promise.all([getListings(), getLocations()]);
      setListings(listData);
      setLocations(locData);
    } catch {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      type: 'homestay',
      description: '',
      locationId: locations[0]?.id || '',
      address: '',
      phone: '',
      priceInfo: 'Rs 1,000 - 2,000',
      isVerified: true,
      imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      type: item.type || 'homestay',
      description: item.description || '',
      locationId: item.locationId || '',
      address: item.address || '',
      phone: item.phone || '',
      priceInfo: item.priceInfo || '',
      isVerified: item.isVerified ?? true,
      imageUrl: item.imageUrl || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormLoading(true);
    try {
      const payload = {
        ...formData,
        locationId: Number(formData.locationId),
      };
      if (editingItem) {
        await updateListing(editingItem.id, payload);
        toast.success('Listing updated successfully');
      } else {
        await createListing(payload);
        toast.success('Listing created successfully');
      }
      setModalOpen(false);
      await fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to save listing');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    setFormLoading(true);
    try {
      await deleteListing(deleteModal.id);
      toast.success('Listing deleted');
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
      header: 'Business / Operator Name',
      render: (i) => (
        <div>
          <div className="font-bold text-slate-900 text-xs sm:text-sm">{i.name}</div>
          <div className="text-[11px] text-slate-400">{i.phone || 'No direct phone'}</div>
        </div>
      ),
    },
    {
      header: 'Service Type',
      render: (i) => (
        <Badge tone="blue" size="sm">
          {i.type.toUpperCase()}
        </Badge>
      ),
    },
    {
      header: 'Price Range',
      accessor: 'priceInfo',
      render: (i) => <span className="text-xs font-semibold text-slate-700">{i.priceInfo}</span>,
    },
    {
      header: 'Verification Status',
      render: (i) => (
        <Badge tone={i.isVerified ? 'green' : 'gray'} size="sm">
          {i.isVerified ? 'Verified Provider' : 'Unverified'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      render: (i) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => openEdit(i)}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteModal({ open: true, id: i.id })}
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
        title="Manage Tourism Directory"
        subtitle="Maintain authentic local homestays, licensed boat operators, guides, and seafood kitchens."
        action={
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Operator
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={listings}
        loading={loading}
        searchPlaceholder="Search operators by name, phone or type..."
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${editingItem.name}` : 'Add Tourism Operator'}
        onSubmit={handleSave}
        loading={formLoading}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Provider Name"
            placeholder="e.g. Satapada Dolphin Boat Union"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Select
            label="Service Category"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          >
            <option value="homestay">Eco Homestay</option>
            <option value="boat">Regulated Boat Operator</option>
            <option value="guide">Naturalist Bird Guide</option>
            <option value="restaurant">Local Seafood Restaurant / Dhaba</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Linked Lagoon Area"
            value={formData.locationId}
            onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
            required
          >
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nameEn}
              </option>
            ))}
          </Select>

          <Input
            label="Phone Number"
            placeholder="+91 94371 XXXXX"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Price Information"
            placeholder="e.g. Rs 1,500 per boat"
            value={formData.priceInfo}
            onChange={(e) => setFormData({ ...formData, priceInfo: e.target.value })}
          />
          <Input
            label="Physical Address"
            placeholder="e.g. Main Jetty, Satapada"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>

        <Textarea
          label="Short Description"
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />

        <Input
          label="Photo URL"
          value={formData.imageUrl}
          onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
        />

        <div className="pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isVerified}
              onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
              className="w-4 h-4 rounded text-lagoon-600 focus:ring-lagoon-500"
            />
            <span className="text-sm font-semibold text-slate-800">
              Verified by Chilika Field Staff (Display verified green badge)
            </span>
          </label>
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
            Are you sure you want to remove this operator from the directory?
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
              Delete Operator
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminListingsPage;
