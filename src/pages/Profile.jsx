import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import API from '../services/api';
import Webcam from 'react-webcam';
import { 
  FiUser, FiMail, FiPhone, FiMapPin, FiEdit2, FiSave, 
  FiCamera, FiLock, FiCheckCircle, FiXCircle, FiClock 
} from 'react-icons/fi';

const Profile = () => {
  const webcamRef = useRef(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [showFaceModal, setShowFaceModal] = useState(false);
  const [faceStatus, setFaceStatus] = useState({ registered: false, message: '' });
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    loadProfile();
    checkFaceRegistration();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await API.get('/auth/me');
      setUser(res.data.data);
      setFormData(res.data.data);
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkFaceRegistration = async () => {
    try {
      const res = await API.get('/faces');
      const userFaces = res.data.data?.filter(f => f.userId === user?._id);
      if (userFaces && userFaces.length > 0) {
        setFaceStatus({ registered: true, message: 'Face registered' });
      } else {
        setFaceStatus({ registered: false, message: 'Face not registered' });
      }
    } catch (err) {
      console.error('Error checking face:', err);
    }
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const res = await API.put(`/users/${user._id}`, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || '',
        location: formData.location || '',
        bio: formData.bio || ''
      });
      
      setUser(res.data.data);
      setFormData(res.data.data);
      setEditMode(false);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Update error:', err);
      alert('Failed to update profile: ' + (err.response?.data?.error || 'Server error'));
    } finally {
      setLoading(false);
    }
  };

  const registerFace = async () => {
    if (!webcamRef.current) return;
    
    setCapturing(true);
    const imageSrc = webcamRef.current.getScreenshot();
    
    try {
      const res = await API.post('/faces/register', { image: imageSrc });
      if (res.data.success) {
        setFaceStatus({ registered: true, message: 'Face registered successfully!' });
        alert('Face registered successfully!');
        setShowFaceModal(false);
      }
    } catch (err) {
      console.error('Face registration error:', err);
      alert('Failed to register face: ' + (err.response?.data?.error || 'Please ensure face is clearly visible'));
    } finally {
      setCapturing(false);
    }
  };

  const styles = {
    container: { maxWidth: '1000px', margin: '0 auto', padding: '24px' },
    profileCard: { background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', overflow: 'hidden', marginBottom: '24px' },
    cover: { height: '120px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    avatarSection: { display: 'flex', alignItems: 'flex-end', gap: '24px', padding: '0 32px 32px', marginTop: '-50px', flexWrap: 'wrap' },
    avatar: { 
      width: '100px', 
      height: '100px', 
      borderRadius: '50%', 
      background: 'linear-gradient(135deg, #6366f1, #10b981)', 
      border: '4px solid white', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      fontSize: '40px', 
      fontWeight: 'bold', 
      color: 'white',
      boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
    },
    info: { flex: 1, paddingBottom: '10px' },
    name: { fontSize: '24px', fontWeight: 'bold', color: '#111827', marginBottom: '5px' },
    role: { display: 'inline-block', padding: '4px 12px', background: '#eef2ff', color: '#6366f1', borderRadius: '20px', fontSize: '12px', fontWeight: '500', marginRight: '10px' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', padding: '0 32px 32px' },
    statCard: { textAlign: 'center', padding: '20px', background: '#f9fafb', borderRadius: '16px' },
    statValue: { fontSize: '28px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' },
    statLabel: { fontSize: '13px', color: '#6b7280' },
    detailsCard: { background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' },
    sectionTitle: { fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid #e5e7eb' },
    infoRow: { display: 'flex', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' },
    label: { width: '120px', fontWeight: '500', color: '#374151' },
    value: { flex: 1, color: '#6b7280' },
    input: { flex: 1, padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', '&:focus': { borderColor: '#6366f1' } },
    textarea: { flex: 1, padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical' },
    buttonGroup: { display: 'flex', gap: '12px', marginTop: '24px' },
    editBtn: { padding: '10px 24px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
    saveBtn: { padding: '10px 24px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
    cancelBtn: { padding: '10px 24px', background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer' },
    faceCard: { background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    faceSection: { display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' },
    faceIcon: { width: '80px', height: '80px', background: faceStatus.registered ? '#dcfce7' : '#f3f4f6', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    faceBtn: { padding: '10px 20px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { background: 'white', borderRadius: '24px', padding: '24px', maxWidth: '500px', width: '90%' },
    modalTitle: { fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', textAlign: 'center' },
    cameraContainer: { background: '#000', borderRadius: '12px', overflow: 'hidden', marginBottom: '16px', aspectRatio: '4/3' },
    webcam: { width: '100%', height: '100%', objectFit: 'cover' },
    modalBtn: { width: '100%', padding: '12px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', marginTop: '16px' }
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '50px' }}>Loading profile...</div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '50px' }}>Error loading profile</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.container}>
        {/* Profile Card */}
        <div style={styles.profileCard}>
          <div style={styles.cover}></div>
          <div style={styles.avatarSection}>
            <div style={styles.avatar}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div style={styles.info}>
              <h1 style={styles.name}>{user.name}</h1>
              <div>
                <span style={styles.role}>{user.role}</span>
                <span style={{ color: '#6b7280', fontSize: '14px', marginLeft: '10px' }}>
                  ID: {user.studentId || 'N/A'}
                </span>
              </div>
            </div>
          </div>
          
          {/* Stats */}
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <p style={styles.statValue}>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
              <p style={styles.statLabel}>Joined</p>
            </div>
            <div style={styles.statCard}>
              <p style={styles.statValue}>{user.phone || 'Not set'}</p>
              <p style={styles.statLabel}>Phone</p>
            </div>
            <div style={styles.statCard}>
              <p style={styles.statValue}>{user.location || 'Not set'}</p>
              <p style={styles.statLabel}>Location</p>
            </div>
          </div>
        </div>
        
        {/* Personal Information */}
        <div style={styles.detailsCard}>
          <h2 style={styles.sectionTitle}>Personal Information</h2>
          
          <div style={styles.infoRow}>
            <div style={styles.label}><FiUser style={{ marginRight: '8px' }} /> Full Name</div>
            {editMode ? (
              <input type="text" value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} style={styles.input} />
            ) : (
              <div style={styles.value}>{user.name}</div>
            )}
          </div>
          
          <div style={styles.infoRow}>
            <div style={styles.label}><FiMail style={{ marginRight: '8px' }} /> Email</div>
            {editMode ? (
              <input type="email" value={formData.email || ''} onChange={(e) => setFormData({...formData, email: e.target.value})} style={styles.input} />
            ) : (
              <div style={styles.value}>{user.email}</div>
            )}
          </div>
          
          <div style={styles.infoRow}>
            <div style={styles.label}><FiPhone style={{ marginRight: '8px' }} /> Phone</div>
            {editMode ? (
              <input type="tel" value={formData.phone || ''} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={styles.input} placeholder="+1 234 567 8900" />
            ) : (
              <div style={styles.value}>{user.phone || 'Not provided'}</div>
            )}
          </div>
          
          <div style={styles.infoRow}>
            <div style={styles.label}><FiMapPin style={{ marginRight: '8px' }} /> Location</div>
            {editMode ? (
              <input type="text" value={formData.location || ''} onChange={(e) => setFormData({...formData, location: e.target.value})} style={styles.input} placeholder="City, Country" />
            ) : (
              <div style={styles.value}>{user.location || 'Not provided'}</div>
            )}
          </div>
          
          <div style={styles.infoRow}>
            <div style={styles.label}><FiClock style={{ marginRight: '8px' }} /> Bio</div>
            {editMode ? (
              <textarea value={formData.bio || ''} onChange={(e) => setFormData({...formData, bio: e.target.value})} style={styles.textarea} rows="3" placeholder="Tell us about yourself" />
            ) : (
              <div style={styles.value}>{user.bio || 'No bio yet'}</div>
            )}
          </div>
          
          <div style={styles.buttonGroup}>
            {editMode ? (
              <>
                <button onClick={handleUpdate} style={styles.saveBtn}><FiSave /> Save Changes</button>
                <button onClick={() => setEditMode(false)} style={styles.cancelBtn}>Cancel</button>
              </>
            ) : (
              <button onClick={() => setEditMode(true)} style={styles.editBtn}><FiEdit2 /> Edit Profile</button>
            )}
          </div>
        </div>
        
        {/* Face Registration Section */}
        <div style={styles.faceCard}>
          <h2 style={styles.sectionTitle}>Face Registration</h2>
          <div style={styles.faceSection}>
            <div style={styles.faceIcon}>
              {faceStatus.registered ? <FiCheckCircle size={40} color="#10b981" /> : <FiCamera size={40} color="#9ca3af" />}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ marginBottom: '8px', fontWeight: '500' }}>
                {faceStatus.registered ? '✓ Face Registered' : '⚠ Face Not Registered'}
              </p>
              <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
                {faceStatus.registered 
                  ? 'Your face is registered! You can use face recognition for attendance.'
                  : 'Register your face to use the attendance system. Your face will be stored permanently.'}
              </p>
              <button onClick={() => setShowFaceModal(true)} style={styles.faceBtn}>
                <FiCamera /> {faceStatus.registered ? 'Re-register Face' : 'Register Face'}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Face Registration Modal */}
      {showFaceModal && (
        <div style={styles.modalOverlay} onClick={() => setShowFaceModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Register Your Face</h3>
            <div style={styles.cameraContainer}>
              <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                videoConstraints={{ width: 640, height: 480 }}
                style={styles.webcam}
              />
            </div>
            <button onClick={registerFace} disabled={capturing} style={styles.modalBtn}>
              {capturing ? 'Registering...' : 'Register Face'}
            </button>
            <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', marginTop: '12px' }}>
              Make sure your face is clearly visible and well-lit
            </p>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Profile;