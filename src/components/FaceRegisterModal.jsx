import React, { useRef, useState } from 'react';
import Webcam from 'react-webcam';
import API from '../services/api';

const FaceRegisterModal = ({ isOpen, onClose, onSuccess }) => {
  const webcamRef = useRef(null);
  const [capturing, setCapturing] = useState(false);
  const [status, setStatus] = useState('');

  const registerFace = async () => {
    setCapturing(true);
    setStatus('Capturing face...');
    
    const imageSrc = webcamRef.current.getScreenshot();
    
    try {
      setStatus('Registering face...');
      const res = await API.post('/faces/register', { image: imageSrc });
      setStatus('✅ Face registered successfully!');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      setStatus('❌ Failed: ' + (err.response?.data?.error || 'Please make sure your face is clearly visible'));
    } finally {
      setCapturing(false);
    }
  };

  if (!isOpen) return null;

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modal: {
      background: 'white',
      borderRadius: '24px',
      padding: '24px',
      maxWidth: '500px',
      width: '90%'
    },
    title: {
      fontSize: '20px',
      fontWeight: 'bold',
      marginBottom: '16px',
      textAlign: 'center'
    },
    cameraContainer: {
      background: '#000',
      borderRadius: '12px',
      overflow: 'hidden',
      marginBottom: '16px',
      aspectRatio: '4/3'
    },
    webcam: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    status: {
      textAlign: 'center',
      marginBottom: '16px',
      padding: '8px',
      borderRadius: '8px',
      background: '#f3f4f6',
      color: '#374151'
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px'
    },
    btnPrimary: {
      flex: 1,
      padding: '12px',
      background: '#6366f1',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500'
    },
    btnSecondary: {
      flex: 1,
      padding: '12px',
      background: '#f3f4f6',
      color: '#374151',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500'
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h3 style={styles.title}>Register Your Face</h3>
        
        <div style={styles.cameraContainer}>
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            videoConstraints={{ width: 640, height: 480 }}
            style={styles.webcam}
          />
        </div>
        
        {status && <div style={styles.status}>{status}</div>}
        
        <div style={styles.buttonGroup}>
          <button onClick={registerFace} disabled={capturing} style={styles.btnPrimary}>
            {capturing ? 'Registering...' : 'Register Face'}
          </button>
          <button onClick={onClose} style={styles.btnSecondary}>
            Cancel
          </button>
        </div>
        
        <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', marginTop: '16px' }}>
          Make sure your face is clearly visible and well-lit
        </p>
      </div>
    </div>
  );
};

export default FaceRegisterModal;