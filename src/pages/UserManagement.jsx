import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import API from '../services/api';
import { 
  FiUsers, FiEdit2, FiTrash2, FiSearch, FiUserPlus, 
  FiCheckCircle, FiXCircle, FiUser, FiMail, FiPhone, 
  FiCalendar, FiAward, FiRefreshCw, FiFilter
} from 'react-icons/fi';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    students: 0,
    teachers: 0,
    admins: 0,
    active: 0
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    phone: '',
    location: ''
  });

  useEffect(() => {
    loadUsers();
    loadStats();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get('/users');
      setUsers(res.data.data);
    } catch (err) {
      console.error('Error loading users:', err);
      if (err.response?.status === 403) {
        alert('Admin access required');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await API.get('/users/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const handleAddUser = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      alert('Please fill all required fields');
      return;
    }
    
    setLoading(true);
    try {
      await API.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      setShowAddModal(false);
      setFormData({ name: '', email: '', password: '', role: 'student', phone: '', location: '' });
      loadUsers();
      loadStats();
      alert('User added successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add user');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async () => {
    setLoading(true);
    try {
      await API.put(`/users/${selectedUser._id}`, {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        phone: formData.phone,
        location: formData.location
      });
      
      setShowEditModal(false);
      loadUsers();
      alert('User updated successfully!');
    } catch (err) {
      alert('Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    setLoading(true);
    try {
      await API.delete(`/users/${userId}`);
      setShowDeleteConfirm(null);
      loadUsers();
      loadStats();
      alert('User deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await API.put(`/users/${user._id}`, {
        isActive: !user.isActive
      });
      loadUsers();
    } catch (err) {
      alert('Failed to update user status');
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      location: user.location || ''
    });
    setShowEditModal(true);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    const matchesStatus = selectedStatus === 'all' || 
                          (selectedStatus === 'active' ? user.isActive !== false : user.isActive === false);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const styles = {
    container: { padding: '24px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
    title: { fontSize: '28px', fontWeight: 'bold', color: '#111827' },
    addBtn: { 
      padding: '12px 24px', 
      background: '#6366f1', 
      color: 'white', 
      border: 'none', 
      borderRadius: '12px', 
      cursor: 'pointer', 
      display: 'flex', 
      alignItems: 'center', 
      gap: '8px', 
      fontWeight: '500',
      transition: 'transform 0.2s'
    },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', marginBottom: '24px' },
    statCard: { background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    statValue: { fontSize: '28px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' },
    statLabel: { fontSize: '14px', color: '#6b7280' },
    filterBar: { 
      background: 'white', 
      borderRadius: '16px', 
      padding: '20px', 
      marginBottom: '24px', 
      display: 'flex', 
      gap: '12px', 
      flexWrap: 'wrap', 
      alignItems: 'center' 
    },
    searchInput: { 
      flex: 1, 
      padding: '10px 16px', 
      border: '1px solid #e5e7eb', 
      borderRadius: '8px', 
      fontSize: '14px', 
      minWidth: '200px',
      outline: 'none',
      '&:focus': { borderColor: '#6366f1' }
    },
    select: { 
      padding: '10px 16px', 
      border: '1px solid #e5e7eb', 
      borderRadius: '8px', 
      fontSize: '14px', 
      background: 'white',
      cursor: 'pointer'
    },
    tableContainer: { 
      background: 'white', 
      borderRadius: '16px', 
      overflow: 'auto', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
    },
    table: { width: '100%', borderCollapse: 'collapse', minWidth: '700px' },
    th: { padding: '16px', textAlign: 'left', borderBottom: '1px solid #e5e7eb', color: '#6b7280', fontWeight: '500' },
    td: { padding: '16px', borderBottom: '1px solid #f3f4f6', color: '#374151' },
    avatar: { 
      width: '40px', 
      height: '40px', 
      borderRadius: '10px', 
      background: 'linear-gradient(135deg, #6366f1, #10b981)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      color: 'white', 
      fontWeight: 'bold',
      fontSize: '16px'
    },
    roleBadge: (role) => ({
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      background: role === 'admin' ? '#fee2e2' : role === 'teacher' ? '#e0f2fe' : '#dcfce7',
      color: role === 'admin' ? '#dc2626' : role === 'teacher' ? '#0284c7' : '#16a34a',
      display: 'inline-block'
    }),
    statusBadge: (isActive) => ({
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      background: isActive !== false ? '#dcfce7' : '#fee2e2',
      color: isActive !== false ? '#16a34a' : '#dc2626',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    }),
    actionBtn: { 
      padding: '8px', 
      background: 'none', 
      border: 'none', 
      cursor: 'pointer', 
      color: '#6b7280', 
      borderRadius: '6px',
      transition: 'background 0.2s',
      '&:hover': { background: '#f3f4f6' }
    },
    modalOverlay: { 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      right: 0, 
      bottom: 0, 
      background: 'rgba(0,0,0,0.5)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      zIndex: 1000 
    },
    modal: { 
      background: 'white', 
      borderRadius: '20px', 
      padding: '32px', 
      width: '100%', 
      maxWidth: '450px',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    modalTitle: { fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' },
    input: { 
      width: '100%', 
      padding: '12px', 
      border: '1px solid #e5e7eb', 
      borderRadius: '8px', 
      fontSize: '14px', 
      marginBottom: '16px', 
      boxSizing: 'border-box',
      outline: 'none',
      '&:focus': { borderColor: '#6366f1' }
    },
    modalBtn: { 
      padding: '12px', 
      background: '#6366f1', 
      color: 'white', 
      border: 'none', 
      borderRadius: '8px', 
      cursor: 'pointer', 
      width: '100%', 
      fontWeight: '500',
      marginTop: '8px'
    },
    modalBtnDanger: {
      padding: '12px',
      background: '#ef4444',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      width: '100%',
      fontWeight: '500',
      marginTop: '8px'
    },
    modalBtnSecondary: {
      padding: '12px',
      background: '#f3f4f6',
      color: '#374151',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      width: '100%',
      fontWeight: '500',
      marginTop: '8px'
    },
    modalActions: {
      display: 'flex',
      gap: '12px',
      marginTop: '20px'
    },
    emptyState: {
      textAlign: 'center',
      padding: '60px',
      color: '#9ca3af'
    },
    refreshBtn: {
      padding: '8px 16px',
      background: '#f3f4f6',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '14px'
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>User Management</h1>
          <button 
            onClick={() => setShowAddModal(true)} 
            style={styles.addBtn}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <FiUserPlus /> Add User
          </button>
        </div>

        {/* Stats Cards */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}><p style={styles.statValue}>{stats.total}</p><p style={styles.statLabel}>Total Users</p></div>
          <div style={styles.statCard}><p style={styles.statValue}>{stats.students}</p><p style={styles.statLabel}>Students</p></div>
          <div style={styles.statCard}><p style={styles.statValue}>{stats.teachers}</p><p style={styles.statLabel}>Teachers</p></div>
          <div style={styles.statCard}><p style={styles.statValue}>{stats.admins}</p><p style={styles.statLabel}>Admins</p></div>
          <div style={styles.statCard}><p style={styles.statValue}>{stats.active}</p><p style={styles.statLabel}>Active</p></div>
        </div>

        {/* Filters */}
        <div style={styles.filterBar}>
          <FiSearch style={{ color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} style={styles.select}>
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="admin">Admins</option>
          </select>
          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} style={styles.select}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <button onClick={loadUsers} style={styles.refreshBtn}>
            <FiRefreshCw /> Refresh
          </button>
        </div>

        {/* Users Table */}
        <div style={styles.tableContainer}>
          {loading ? (
            <div style={styles.emptyState}>Loading users...</div>
          ) : filteredUsers.length === 0 ? (
            <div style={styles.emptyState}>No users found</div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>User</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Contact</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Joined</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user._id}>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={styles.avatar}>{user.name?.charAt(0).toUpperCase()}</div>
                        <div>
                          <div><strong>{user.name}</strong></div>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.roleBadge(user.role)}>{user.role}</span>
                    </td>
                    <td style={styles.td}>
                      {user.phone ? (
                        <div style={{ fontSize: '13px' }}>{user.phone}</div>
                      ) : (
                        <span style={{ color: '#9ca3af', fontSize: '12px' }}>No phone</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <span style={styles.statusBadge(user.isActive !== false)}>
                        {user.isActive !== false ? <FiCheckCircle size={12} /> : <FiXCircle size={12} />}
                        {user.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => openEditModal(user)} style={styles.actionBtn} title="Edit">
                        <FiEdit2 size={18} />
                      </button>
                      <button onClick={() => handleToggleStatus(user)} style={styles.actionBtn} title={user.isActive !== false ? 'Deactivate' : 'Activate'}>
                        {user.isActive !== false ? <FiXCircle size={18} color="#f59e0b" /> : <FiCheckCircle size={18} color="#10b981" />}
                      </button>
                      <button onClick={() => setShowDeleteConfirm(user)} style={styles.actionBtn} title="Delete">
                        <FiTrash2 size={18} color="#ef4444" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div style={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Add New User</h3>
            <input
              type="text"
              placeholder="Full Name *"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              style={styles.input}
            />
            <input
              type="email"
              placeholder="Email *"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              style={styles.input}
            />
            <input
              type="password"
              placeholder="Password *"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              style={styles.input}
            />
            <select
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              style={styles.input}
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
            <input
              type="text"
              placeholder="Phone (optional)"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Location (optional)"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              style={styles.input}
            />
            <button onClick={handleAddUser} style={styles.modalBtn}>
              Add User
            </button>
            <button onClick={() => setShowAddModal(false)} style={styles.modalBtnSecondary}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div style={styles.modalOverlay} onClick={() => setShowEditModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Edit User</h3>
            <input
              type="text"
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              style={styles.input}
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              style={styles.input}
            />
            <select
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              style={styles.input}
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
            <input
              type="text"
              placeholder="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Location"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              style={styles.input}
            />
            <div style={styles.modalActions}>
              <button onClick={handleUpdateUser} style={styles.modalBtn}>Save Changes</button>
              <button onClick={() => setShowEditModal(false)} style={styles.modalBtnSecondary}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div style={styles.modalOverlay} onClick={() => setShowDeleteConfirm(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Delete User</h3>
            <p>Are you sure you want to delete <strong>{showDeleteConfirm.name}</strong>?</p>
            <p style={{ fontSize: '14px', color: '#ef4444', marginTop: '8px' }}>This action cannot be undone.</p>
            <div style={styles.modalActions}>
              <button onClick={() => handleDeleteUser(showDeleteConfirm._id)} style={styles.modalBtnDanger}>Delete</button>
              <button onClick={() => setShowDeleteConfirm(null)} style={styles.modalBtnSecondary}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default UserManagement;