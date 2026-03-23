import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import API from '../services/api';
import { 
  FiFile, FiVideo, FiDownload, FiEye, FiCalendar, 
  FiBookOpen, FiLink, FiSearch, FiFilter,
  FiPlus, FiX, FiUpload, FiTrash2, FiEdit2
} from 'react-icons/fi';

const ClassMaterial = () => {
  const [materials, setMaterials] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'pdf',
    link: '',
    classId: ''
  });

  // Mock data for materials
  const mockMaterials = [
    { id: 1, title: 'Introduction to Mathematics', description: 'Basic concepts and fundamentals', type: 'pdf', class: 'Mathematics 101', date: '2026-03-20', size: '2.5 MB', downloads: 45 },
    { id: 2, title: 'Algebra Lecture Video', description: 'Complete algebra tutorial', type: 'video', class: 'Mathematics 101', date: '2026-03-18', duration: '45:30', views: 128 },
    { id: 3, title: 'Physics Lab Manual', description: 'Lab experiments guide', type: 'pdf', class: 'Physics 202', date: '2026-03-15', size: '3.2 MB', downloads: 32 },
    { id: 4, title: 'Newton\'s Laws Explained', description: 'Video explanation with examples', type: 'video', class: 'Physics 202', date: '2026-03-12', duration: '32:15', views: 89 },
    { id: 5, title: 'Programming Basics', description: 'Introduction to coding', type: 'pdf', class: 'Computer Science', date: '2026-03-10', size: '4.1 MB', downloads: 67 },
    { id: 6, title: 'JavaScript Tutorial', description: 'Learn JavaScript from scratch', type: 'video', class: 'Computer Science', date: '2026-03-08', duration: '52:20', views: 156 },
  ];

  useEffect(() => {
    loadData();
    const role = localStorage.getItem('userRole');
    setUserRole(role);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const classesRes = await API.get('/classes');
      setClasses(classesRes.data.data || []);
      setMaterials(mockMaterials);
    } catch (err) {
      console.error('Error loading data:', err);
      setClasses([]);
      setMaterials(mockMaterials);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMaterial = () => {
    if (!formData.title || !formData.classId) {
      alert('Please fill required fields');
      return;
    }
    const newMaterial = {
      id: materials.length + 1,
      title: formData.title,
      description: formData.description,
      type: formData.type,
      class: classes.find(c => c._id === formData.classId)?.name || 'Unknown',
      date: new Date().toISOString().split('T')[0],
      ...(formData.type === 'pdf' ? { size: '1.2 MB', downloads: 0 } : { duration: '15:00', views: 0 })
    };
    setMaterials([newMaterial, ...materials]);
    setShowAddModal(false);
    setFormData({ title: '', description: '', type: 'pdf', link: '', classId: '' });
    alert('Material added successfully!');
  };

  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = !selectedClass || m.class === selectedClass;
    return matchesSearch && matchesClass;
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
      fontWeight: '500'
    },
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
      outline: 'none'
    },
    select: { 
      padding: '10px 16px', 
      border: '1px solid #e5e7eb', 
      borderRadius: '8px', 
      fontSize: '14px', 
      background: 'white',
      cursor: 'pointer'
    },
    materialsGrid: { 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', 
      gap: '20px' 
    },
    materialCard: { 
      background: 'white', 
      borderRadius: '16px', 
      padding: '20px', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      transition: 'transform 0.2s',
      cursor: 'pointer'
    },
    materialType: (type) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      background: type === 'pdf' ? '#fee2e2' : '#e0f2fe',
      color: type === 'pdf' ? '#dc2626' : '#0284c7',
      marginBottom: '12px'
    }),
    materialTitle: { fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '8px' },
    materialDesc: { fontSize: '14px', color: '#6b7280', marginBottom: '12px', lineHeight: '1.5' },
    materialMeta: { display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#9ca3af', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f3f4f6' },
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
      maxWidth: '500px',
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
      outline: 'none'
    },
    textarea: { 
      width: '100%', 
      padding: '12px', 
      border: '1px solid #e5e7eb', 
      borderRadius: '8px', 
      fontSize: '14px', 
      marginBottom: '16px', 
      boxSizing: 'border-box',
      resize: 'vertical',
      fontFamily: 'inherit'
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
    emptyState: {
      textAlign: 'center',
      padding: '60px',
      color: '#9ca3af'
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Class Material</h1>
          {userRole !== 'student' && (
            <button onClick={() => setShowAddModal(true)} style={styles.addBtn}>
              <FiPlus /> Upload Material
            </button>
          )}
        </div>

        {/* Filters */}
        <div style={styles.filterBar}>
          <FiSearch style={{ color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search materials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            style={styles.select}
          >
            <option value="">All Classes</option>
            {classes.map(cls => (
              <option key={cls._id} value={cls.name}>{cls.name}</option>
            ))}
          </select>
        </div>

        {/* Materials Grid */}
        {loading ? (
          <div style={styles.emptyState}>Loading materials...</div>
        ) : filteredMaterials.length === 0 ? (
          <div style={styles.emptyState}>
            <FiBookOpen size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No materials found</p>
            {userRole !== 'student' && (
              <button onClick={() => setShowAddModal(true)} style={{ marginTop: '16px', padding: '8px 16px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                Upload First Material
              </button>
            )}
          </div>
        ) : (
          <div style={styles.materialsGrid}>
            {filteredMaterials.map(material => (
              <div key={material.id} style={styles.materialCard}>
                <div style={styles.materialType(material.type)}>
                  {material.type === 'pdf' ? <FiFile size={12} /> : <FiVideo size={12} />}
                  {material.type === 'pdf' ? 'PDF Document' : 'Video Lecture'}
                </div>
                <h3 style={styles.materialTitle}>{material.title}</h3>
                <p style={styles.materialDesc}>{material.description}</p>
                <div style={styles.materialMeta}>
                  <span><FiCalendar size={12} /> {material.date}</span>
                  {material.type === 'pdf' ? (
                    <span><FiDownload size={12} /> {material.downloads} downloads</span>
                  ) : (
                    <span><FiEye size={12} /> {material.views} views</span>
                  )}
                  <span>{material.class}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Material Modal */}
      {showAddModal && (
        <div style={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Upload New Material</h3>
            <input
              type="text"
              placeholder="Title *"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              style={styles.input}
            />
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              style={styles.textarea}
              rows="3"
            />
            <select
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
              style={styles.input}
            >
              <option value="pdf">PDF Document</option>
              <option value="video">Video Lecture</option>
            </select>
            <select
              value={formData.classId}
              onChange={(e) => setFormData({...formData, classId: e.target.value})}
              style={styles.input}
            >
              <option value="">Select Class *</option>
              {classes.map(cls => (
                <option key={cls._id} value={cls._id}>{cls.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="File Link or URL"
              value={formData.link}
              onChange={(e) => setFormData({...formData, link: e.target.value})}
              style={styles.input}
            />
            <button onClick={handleAddMaterial} style={styles.modalBtn}>Upload Material</button>
            <button onClick={() => setShowAddModal(false)} style={styles.modalBtnSecondary}>Cancel</button>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ClassMaterial;