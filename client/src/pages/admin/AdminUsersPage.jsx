import React, { useState, useEffect } from 'react';
import { UserPlus, Shield, UserCheck, UserX, Edit2 } from 'lucide-react';
import { getUsers, createUser, updateUser } from '../../api/users';
import { formatDate } from '../../utils/date';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';

export const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Add form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('verifier');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      setUsers(res.data || res || []);
    } catch (err) {
      toast.error('Failed to load user accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async () => {
    setFormLoading(true);
    try {
      await createUser({ name, email, password, role });
      toast.success('Officer account created successfully');
      setAddModalOpen(false);
      setName('');
      setEmail('');
      setPassword('');
      setRole('verifier');
      await fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to create user');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditUser = async () => {
    if (!editingUser) return;
    setFormLoading(true);
    try {
      await updateUser(editingUser.id, {
        name: editingUser.name,
        role: editingUser.role,
        isActive: editingUser.isActive,
      });
      toast.success('User details updated');
      setEditModalOpen(false);
      setEditingUser(null);
      await fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to update user');
    } finally {
      setFormLoading(false);
    }
  };

  const openEdit = (userItem) => {
    setEditingUser({ ...userItem });
    setEditModalOpen(true);
  };

  const columns = [
    {
      header: 'Officer Name',
      accessor: 'name',
      render: (u) => (
        <div>
          <div className="font-semibold text-slate-900 text-xs sm:text-sm">{u.name}</div>
          <div className="text-[11px] text-slate-400">{u.email}</div>
        </div>
      ),
    },
    {
      header: 'Assigned Role',
      render: (u) => (
        <Badge tone={u.role === 'admin' ? 'amber' : 'blue'} size="sm">
          {u.role === 'admin' ? 'Chief Warden / Admin' : 'Field Verifier'}
        </Badge>
      ),
    },
    {
      header: 'Status',
      render: (u) => (
        <Badge tone={u.isActive ? 'green' : 'red'} size="sm">
          {u.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      header: 'Enrolled On',
      render: (u) => (
        <span className="text-slate-500 font-mono text-xs">{formatDate(u.createdAt)}</span>
      ),
    },
    {
      header: 'Actions',
      render: (u) => {
        const isSelf = currentUser && currentUser.email === u.email;
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              openEdit(u);
            }}
            className="text-xs"
          >
            <Edit2 className="w-3.5 h-3.5 mr-1" />
            Edit
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & Verifier Accounts"
        subtitle="Manage field verifier credentials, permissions, and administrative oversight access."
        action={
          <Button onClick={() => setAddModalOpen(true)} size="sm">
            <UserPlus className="w-4 h-4 mr-2" />
            Add Staff Member
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        searchPlaceholder="Search officers by name or email..."
      />

      {/* Add User Modal */}
      <FormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Staff or Verifier Account"
        onSubmit={handleAddUser}
        loading={formLoading}
        submitText="Create Account"
      >
        <Input
          label="Full Name"
          placeholder="e.g. S. Das (Field Verifier)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="officer@chilika.gov.in"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Temporary Password (Min 8 characters)"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Select
          label="System Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="verifier">Field Verifier (Can verify & act on reports)</option>
          <option value="admin">System Administrator (Full Control Desk access)</option>
        </Select>
      </FormModal>

      {/* Edit User Modal */}
      {editingUser && (
        <FormModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Account: ${editingUser.name}`}
          onSubmit={handleEditUser}
          loading={formLoading}
          submitText="Save Changes"
        >
          <Input
            label="Full Name"
            value={editingUser.name}
            onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
            required
          />

          <Select
            label="System Role"
            value={editingUser.role}
            disabled={currentUser?.email === editingUser.email}
            onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
            hint={currentUser?.email === editingUser.email ? 'You cannot alter your own role.' : ''}
          >
            <option value="verifier">Field Verifier</option>
            <option value="admin">System Administrator</option>
          </Select>

          <div className="pt-2">
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Account Status
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editingUser.isActive}
                disabled={currentUser?.email === editingUser.email}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, isActive: e.target.checked })
                }
                className="w-4 h-4 rounded text-lagoon-600 focus:ring-lagoon-500"
              />
              <span className="text-sm text-slate-700">Account is Active & Allowed to Log In</span>
            </label>
            {currentUser?.email === editingUser.email && (
              <p className="text-xs text-slate-400 mt-1">You cannot deactivate yourself.</p>
            )}
          </div>
        </FormModal>
      )}
    </div>
  );
};

export default AdminUsersPage;
