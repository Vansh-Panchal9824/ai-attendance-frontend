import React, { useRef, useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Webcam from 'react-webcam';
import API from '../services/api';
import { FiCamera, FiVideo, FiVideoOff, FiUser, FiCheckCircle, FiXCircle, FiAlertCircle, FiRefreshCw, FiClock } from 'react-icons/fi';

const LiveAttendance = () => {
  const webcamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedClass, setSelectedClass] = useState('');
  const [classes, setClasses] = useState([]);
  const [status, setStatus] = useState({ type: 'info', message: 'Ready to take attendance' });
  const [loading, setLoading] = useState(false);
  const [lastAttendance, setLastAttendance] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [confidence, setConfidence] = useState(0);

  // Load classes on component mount
  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data);
    } catch (err) {
      console.error('Error loading classes:', err);
    }
  };

  // Start camera
  const startCamera = async () => {
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setCameraActive(true);
      setStatus({ type: 'success', message: 'Camera ready! Position your face in the frame.' });
    } catch (error) {
      setStatus({ type: 'error', message: 'Camera access denied. Please allow camera permission.' });
    } finally {
      setLoading(false);
    }
  };

  // Stop camera
  const stopCamera = () => {
    setCameraActive(false);
    setFaceDetected(false);
    setStatus({ type: 'info', message: 'Camera stopped. Click "Start Camera" to begin.' });
  };

  // Take attendance with face recognition
  const takeAttendance = async () => {
    if (!selectedClass) {
      setStatus({ type: 'warning', message: 'Please select a class first!' });
      return;
    }

    if (!cameraActive) {
      setStatus({ type: 'warning', message: 'Please start camera first!' });
      return;
    }

    setLoading(true);
    setStatus({ type: 'info', message: 'Capturing face... Please look at the camera.' });

    // Capture image from webcam
    const imageSrc = webcamRef.current.getScreenshot();

    try {
      // Step 1: Recognize face
      setStatus({ type: 'info', message: 'Analyzing face...' });
      const recognizeRes = await API.post('/faces/recognize', { image: imageSrc });

      if (recognizeRes.data.success) {
        const user = recognizeRes.data.data;
        setConfidence(user.confidence);
        setFaceDetected(true);

        // Step 2: Mark attendance
        setStatus({ type: 'info', message: `Recognized: ${user.name}! Marking attendance...` });
        const attendanceRes = await API.post('/attendance', {
          studentId: user.userId,
          class: selectedClass,
          status: 'present',
          confidence: user.confidence,
          notes: `Face recognition confidence: ${user.confidence}%`
        });

        setLastAttendance({
          name: user.name,
          confidence: user.confidence,
          time: new Date().toLocaleTimeString(),
          class: selectedClass
        });

        setStatus({
          type: 'success',
          message: `✅ Attendance marked for ${user.name}! (Confidence: ${user.confidence}%)`
        });

        // Play success sound (optional)
        // new Audio('/success.mp3').play();

      } else {
        setFaceDetected(false);
        setStatus({
          type: 'error',
          message: '❌ Face not recognized! Please make sure your face is registered.'
        });
      }
    } catch (err) {
      console.error('Attendance error:', err);
      setStatus({
        type: 'error',
        message: err.response?.data?.error || 'Failed to mark attendance. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: { padding: '24px', maxWidth: '1400px', margin: '0 auto' },
    header: { marginBottom: '32px' },
    title: { fontSize: '32px', fontWeight: 'bold', color: '#111827', marginBottom: '8px' },
    subtitle: { color: '#6b7280', fontSize: '16px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px' },
    cameraCard: { background: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    classSelector: { width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: '12px', fontSize: '16px', marginBottom: '20px', outline: 'none' },
    cameraContainer: { position: 'relative', backgroundColor: '#000', borderRadius: '16px', overflow: 'hidden', aspectRatio: '16/9', marginBottom: '20px' },
    webcam: { width: '100%', height: '100%', objectFit: 'cover' },
    cameraPlaceholder: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1f2937', color: 'white' },
    controls: { display: 'flex', gap: '12px' },
    btn: { flex: 1, padding: '14px', borderRadius: '12px', fontSize: '16px', fontWeight: '600', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' },
    btnPrimary: { background: '#6366f1', color: 'white' },
    btnDanger: { background: '#ef4444', color: 'white' },
    btnSuccess: { background: '#10b981', color: 'white' },
    btnSecondary: { background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' },
    infoCard: { background: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    infoTitle: { fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '20px' },
    infoRow: { display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f3f4f6' },
    statusBadge: (type) => ({
      padding: '8px 16px',
      borderRadius: '12px',
      fontSize: '14px',
      fontWeight: '500',
      background: type === 'success' ? '#dcfce7' : type === 'error' ? '#fee2e2' : type === 'warning' ? '#fef3c7' : '#e0f2fe',
      color: type === 'success' ? '#16a34a' : type === 'error' ? '#dc2626' : type === 'warning' ? '#d97706' : '#0284c7',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }),
    lastAttendanceCard: { background: '#f9fafb', borderRadius: '12px', padding: '16px', marginTop: '16px' },
    confidenceBar: { height: '6px', background: '#e5e7eb', borderRadius: '3px', overflow: 'hidden', marginTop: '8px' },
    confidenceFill: (confidence) => ({ width: `${confidence}%`, height: '100%', background: '#10b981', borderRadius: '3px' })
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Live Attendance</h1>
          <p style={styles.subtitle}>Real-time face recognition for automatic attendance marking</p>
        </div>

        <div style={styles.grid}>
          {/* Left Column - Camera */}
          <div style={styles.cameraCard}>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              style={styles.classSelector}
            >
              <option value="">Select a Class</option>
              {classes.map(cls => (
                <option key={cls._id} value={cls.name}>{cls.name}</option>
              ))}
            </select>

            <div style={styles.cameraContainer}>
              {cameraActive ? (
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ width: 1280, height: 720 }}
                  style={styles.webcam}
                />
              ) : (
                <div style={styles.cameraPlaceholder}>
                  <FiVideoOff size={48} color="#6b7280" />
                  <p style={{ marginTop: '16px' }}>Camera is off</p>
                  <p style={{ fontSize: '14px', color: '#9ca3af' }}>Click "Start Camera" to begin</p>
                </div>
              )}
              
              {faceDetected && cameraActive && (
                <div style={{ position: 'absolute', top: '16px', right: '16px', background: '#10b981', color: 'white', padding: '8px 16px', borderRadius: '20px', fontSize: '14px', fontWeight: '500' }}>
                  ✅ Face Detected
                </div>
              )}
            </div>

            <div style={styles.controls}>
              {!cameraActive ? (
                <button onClick={startCamera} disabled={loading} style={{ ...styles.btn, ...styles.btnPrimary }}>
                  <FiVideo /> Start Camera
                </button>
              ) : (
                <button onClick={stopCamera} disabled={loading} style={{ ...styles.btn, ...styles.btnDanger }}>
                  <FiVideoOff /> Stop Camera
                </button>
              )}
              
              <button
                onClick={takeAttendance}
                disabled={loading || !selectedClass || !cameraActive}
                style={{
                  ...styles.btn,
                  ...styles.btnSuccess,
                  opacity: loading || !selectedClass || !cameraActive ? 0.6 : 1,
                  cursor: loading || !selectedClass || !cameraActive ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Processing...' : <><FiCamera /> Take Attendance</>}
              </button>
            </div>
          </div>

          {/* Right Column - Info */}
          <div style={styles.infoCard}>
            <h2 style={styles.infoTitle}>Session Info</h2>
            
            <div style={styles.infoRow}>
              <span>Selected Class:</span>
              <strong>{selectedClass || 'Not selected'}</strong>
            </div>
            <div style={styles.infoRow}>
              <span>Camera Status:</span>
              <strong style={{ color: cameraActive ? '#10b981' : '#ef4444' }}>
                {cameraActive ? 'Active' : 'Inactive'}
              </strong>
            </div>
            <div style={styles.infoRow}>
              <span>Face Detection:</span>
              <strong style={{ color: faceDetected ? '#10b981' : '#f59e0b' }}>
                {faceDetected ? 'Detected' : 'Waiting'}
              </strong>
            </div>
            
            <div style={{ marginTop: '20px' }}>
              <div style={styles.statusBadge(status.type)}>
                {status.type === 'success' && <FiCheckCircle />}
                {status.type === 'error' && <FiXCircle />}
                {status.type === 'warning' && <FiAlertCircle />}
                {status.type === 'info' && <FiAlertCircle />}
                <span>{status.message}</span>
              </div>
            </div>

            {lastAttendance && (
              <div style={styles.lastAttendanceCard}>
                <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Last Attendance</h3>
                <p><strong>{lastAttendance.name}</strong></p>
                <p style={{ fontSize: '13px', color: '#6b7280' }}>{lastAttendance.class} • {lastAttendance.time}</p>
                <div style={styles.confidenceBar}>
                  <div style={styles.confidenceFill(lastAttendance.confidence)} />
                </div>
                <p style={{ fontSize: '12px', color: '#10b981', marginTop: '4px' }}>Confidence: {lastAttendance.confidence}%</p>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div style={{ marginTop: '24px', background: '#f9fafb', borderRadius: '16px', padding: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>📖 How to Take Attendance</h3>
          <ol style={{ margin: 0, paddingLeft: '20px', color: '#6b7280', fontSize: '14px', lineHeight: '1.8' }}>
            <li>Select a class from the dropdown</li>
            <li>Click "Start Camera" and allow camera access</li>
            <li>Position your face clearly in the frame</li>
            <li>Click "Take Attendance" to capture and recognize face</li>
            <li>If face is recognized, attendance will be marked automatically</li>
            <li>If face is not recognized, register your face first in Profile page</li>
          </ol>
        </div>
      </div>
    </Layout>
  );
};

export default LiveAttendance;