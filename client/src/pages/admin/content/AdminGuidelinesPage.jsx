import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { getGuidelines, createGuideline, updateGuideline, deleteGuideline } from '../../../api/content';
import { useToast } from '../../../context/ToastContext';
import PageHeader from '../../../components/ui/PageHeader';
import Button from '../../../components/ui/Button';
import DataTable from '../../../components/admin/DataTable';
import FormModal from '../../../components/admin/FormModal';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import Select from '../../../components/ui/Select';

export const AdminGuidelinesPage = () => {
  const toast = useToast();
  const [guidelines, setGuidelines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [editingItem, setEditingItem] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form
  const [formData, setFormData] = useState({
    titleEn: '',
    titleOr: '',
    contentEn: '',
    contentOr: '',
    sortOrder: 1,
    icon: 'ShieldCheck',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getGuidelines();
      setGuidelines(data);
    } catch {
      toast.error('Failed to load guidelines');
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
      titleEn: '',
      titleOr: '',
      contentEn: '',
      contentOr: '',
      sortOrder: guidelines.length + 1,
      icon: 'ShieldCheck',
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({
      titleEn: item.titleEn || '',
      titleOr: item.titleOr || '',
      contentEn: item.contentEn || '',
      contentOr: item.contentOr || '',
      sortOrder: item.sortOrder || 1,
      icon: item.icon || 'ShieldCheck',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormLoading(true);
    try {
      if (editingItem) {
        await updateGuideline(editingItem.id, formData);
        toast.success('Guideline updated');
      } else {
        await createGuideline(formData);
        toast.success('Guideline added');
      }
      setModalOpen(false);
      await fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    setFormLoading(true);
    try {
      await deleteGuideline(deleteModal.id);
      toast.success('Guideline deleted');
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
      header: 'Order',
      accessor: 'sortOrder',
      render: (g) => <span className="font-mono font-bold text-lagoon-700">{g.sortOrder}</span>,
    },
    {
      header: 'Guideline Title',
      render: (g) => (
        <div>
          <div className="font-bold text-slate-900 text-xs sm:text-sm">{g.titleEn}</div>
          {g.titleOr && <div className="text-xs font-odia text-slate-500">{g.titleOr}</div>}
        </div>
      ),
    },
    {
      header: 'Content Preview',
      render: (g) => (
        <span className="text-xs text-slate-600 line-clamp-1 max-w-sm block">
          {g.contentEn}
        </span>
      ),
    },
    {
      header: 'Icon',
      accessor: 'icon',
      render: (g) => <span className="font-mono text-xs text-slate-500">{g.icon}</span>,
    },
    {
      header: 'Actions',
      render: (g) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => openEdit(g)}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteModal({ open: true, id: g.id })}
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
        title="Responsible Tourism Guidelines"
        subtitle="Manage the ethical code of conduct displayed to visitors and boat tour passengers."
        action={
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add Guideline
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={guidelines}
        loading={loading}
        searchPlaceholder="Search guidelines..."
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Guideline' : 'Add Guideline'}
        onSubmit={handleSave}
        loading={formLoading}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Title (English)"
            value={formData.titleEn}
            onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
            required
          />
          <Input
            label="Title (Odia)"
            value={formData.titleOr}
            onChange={(e) => setFormData({ ...formData, titleOr: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Display Sort Order"
            type="number"
            value={formData.sortOrder}
            onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
            required
          />
          <Select
            label="Icon Theme"
            value={formData.icon}
            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
          >
            <option value="ShieldCheck">Shield (Conservation)</option>
            <option value="VolumeX">Volume Muted (No Noise / Sanctuary)</option>
            <option value="Trash">Trash (Plastic Waste Policy)</option>
            <option value="LifeBuoy">Life Buoy (Boating Safety)</option>
            <option value="Users">Users (Local Fisher Support)</option>
            <option value="AlertOctagon">Alert (Reporting & Vigilance)</option>
          </Select>
        </div>

        <Textarea
          label="Guideline Instruction (English)"
          rows={3}
          value={formData.contentEn}
          onChange={(e) => setFormData({ ...formData, contentEn: e.target.value })}
          required
        />

        <Textarea
          label="Guideline Instruction (Odia)"
          rows={3}
          value={formData.contentOr}
          onChange={(e) => setFormData({ ...formData, contentOr: e.target.value })}
        />
      </FormModal>

      {/* Delete Modal */}
      <Modal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        title="Confirm Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to remove this guideline?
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
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminGuidelinesPage;
