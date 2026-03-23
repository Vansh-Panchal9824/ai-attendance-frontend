import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import Webcam from 'react-webcam';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiCamera, FiCheckCircle } from 'react-icons/fi';

const Register = () => {
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [faceImages, setFaceImages] = useState([]);
  const [cameraActive, setCameraActive] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student'
  });

  const startCamera = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      setCameraActive(true);
    } catch (err) {
      setError('Camera access denied. Please allow camera to register face.');
    }
  };

  const captureFace = () => {
    if (faceImages.length >= 5) {
      setError('Maximum 5 face images captured');
      return;
    }
    const imageSrc = webcamRef.current.getScreenshot();
    setFaceImages([...faceImages, imageSrc]);
  };

  const removeImage = (index) => {
    const newImages = faceImages.filter((_, i) => i !== index);
    setFaceImages(newImages);
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.name || !formData.email || !formData.password) {
        setError('Please fill all fields');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      setError('');
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async () => {
    if (faceImages.length < 3) {
      setError('Please capture at least 3 face images');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Step 1: Register user
      const userRes = await API.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      const token = userRes.data.token;
      localStorage.setItem('token', token);
      
      // Step 2: Register faces
      let faceSuccess = true;
      for (let i = 0; i < faceImages.length; i++) {
        try {
          await API.post('/faces/register', { image: faceImages[i] }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (err) {
          faceSuccess = false;
          console.error(`Face ${i + 1} registration failed:`, err);
        }
      }
      
      if (faceSuccess) {
        alert('Registration successful! Face registered.');
      } else {
        alert('Registration successful but some faces failed. You can register face later in Profile.');
      }
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    },
    card: {
      background: 'rgba(255, 255, 255, 0.98)',
      backdropFilter: 'blur(10px)',
      borderRadius: '32px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      padding: '48px',
      width: '100%',
      maxWidth: '550px',
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      color: '#111827',
      textAlign: 'center',
      marginBottom: '8px',
    },
    subtitle: {
      textAlign: 'center',
      color: '#6b7280',
      marginBottom: '32px',
    },
    steps: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '32px',
      gap: '20px',
    },
    step: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '8px',
    },
    stepNumber: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: '#e5e7eb',
      color: '#6b7280',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: '18px',
    },
    stepActive: {
      background: '#6366f1',
      color: 'white',
    },
    stepCompleted: {
      background: '#10b981',
      color: 'white',
    },
    stepLabel: {
      fontSize: '12px',
      color: '#6b7280',
    },
    stepLine: {
      width: '50px',
      height: '2px',
      background: '#e5e7eb',
    },
    stepLineActive: {
      background: '#6366f1',
    },
    inputGroup: {
      marginBottom: '24px',
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '8px',
    },
    inputWrapper: {
      position: 'relative',
    },
    inputIcon: {
      position: 'absolute',
      left: '16px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#9ca3af',
    },
    input: {
      width: '100%',
      padding: '14px 16px 14px 48px',
      border: '2px solid #e5e7eb',
      borderRadius: '16px',
      fontSize: '16px',
      transition: 'all 0.2s',
      outline: 'none',
      boxSizing: 'border-box',
    },
    select: {
      width: '100%',
      padding: '14px 16px',
      border: '2px solid #e5e7eb',
      borderRadius: '16px',
      fontSize: '16px',
      background: 'white',
      cursor: 'pointer',
    },
    eyeButton: {
      position: 'absolute',
      right: '16px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#9ca3af',
    },
    button: {
      width: '100%',
      padding: '14px',
      background: 'linear-gradient(135deg, #6366f1, #10b981)',
      color: 'white',
      border: 'none',
      borderRadius: '16px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'transform 0.2s',
      marginTop: '8px',
    },
    backButton: {
      width: '100%',
      padding: '14px',
      background: '#f3f4f6',
      color: '#374151',
      border: 'none',
      borderRadius: '16px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      marginTop: '24px',
    },
    errorMsg: {
      background: '#fee2e2',
      color: '#dc2626',
      padding: '12px 16px',
      borderRadius: '12px',
      marginBottom: '24px',
      fontSize: '14px',
      textAlign: 'center',
    },
    cameraContainer: {
      background: '#000',
      borderRadius: '16px',
      overflow: 'hidden',
      marginBottom: '20px',
      aspectRatio: '4/3',
    },
    webcam: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    },
    cameraPlaceholder: {
      background: '#1f2937',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      color: 'white',
      cursor: 'pointer',
    },
    captureBtn: {
      width: '100%',
      padding: '12px',
      background: '#6366f1',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      marginBottom: '16px',
    },
    faceGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: '12px',
      marginBottom: '20px',
    },
    faceBox: {
      aspectRatio: '1',
      background: '#f3f4f6',
      borderRadius: '12px',
      border: '2px dashed #d1d5db',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      cursor: 'pointer',
    },
    faceBoxFilled: {
      border: '2px solid #10b981',
      background: '#dcfce7',
    },
    faceImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      borderRadius: '10px',
    },
    removeBtn: {
      position: 'absolute',
      top: '-8px',
      right: '-8px',
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      background: '#ef4444',
      color: 'white',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '12px',
    },
    faceNumber: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#9ca3af',
    },
    loginText: {
      textAlign: 'center',
      marginTop: '24px',
      fontSize: '14px',
      color: '#6b7280',
    },
    link: {
      color: '#6366f1',
      textDecoration: 'none',
      fontWeight: '600',
    },
  };

  // Responsive styles
  const responsiveStyles = `
    @media (max-width: 768px) {
      .register-card {
        padding: 32px 24px !important;
        margin: 16px !important;
      }
      .register-title {
        font-size: 28px !important;
      }
      .register-input {
        font-size: 14px !important;
        padding: 12px 12px 12px 42px !important;
      }
      .register-btn {
        padding: 12px !important;
        font-size: 14px !important;
      }
      .face-grid {
        gap: 8px !important;
      }
      .step-number {
        width: 32px !important;
        height: 32px !important;
        font-size: 14px !important;
      }
      .step-line {
        width: 30px !important;
      }
    }
    @media (max-width: 480px) {
      .register-card {
        padding: 24px 20px !important;
      }
      .register-title {
        font-size: 24px !important;
      }
      .register-input {
        padding: 10px 10px 10px 38px !important;
      }
      .face-grid {
        grid-template-columns: repeat(5, 1fr);
        gap: 6px !important;
      }
      .steps {
        gap: 10px !important;
      }
      .step-label {
        font-size: 10px !important;
      }
    }
  `;

  return (
    <div style={styles.container}>
      <style>{responsiveStyles}</style>
      <div style={{ ...styles.card, className: 'register-card' }}>
        <h1 style={{ ...styles.title, className: 'register-title' }}>Create Account</h1>
        <p style={styles.subtitle}>Join AttendAI today</p>

        {/* Step Indicators */}
        <div style={styles.steps} className="steps">
          <div style={styles.step}>
            <div style={{ ...styles.stepNumber, ...(step >= 1 ? styles.stepActive : {}) }} className="step-number">
              {step > 1 ? <FiCheckCircle size={20} /> : '1'}
            </div>
            <span style={styles.stepLabel} className="step-label">Details</span>
          </div>
          <div style={{ ...styles.stepLine, ...(step >= 2 ? styles.stepLineActive : {}) }} className="step-line"></div>
          <div style={styles.step}>
            <div style={{ ...styles.stepNumber, ...(step >= 2 ? styles.stepActive : {}) }} className="step-number">
              {step > 2 ? <FiCheckCircle size={20} /> : '2'}
            </div>
            <span style={styles.stepLabel} className="step-label">Face</span>
          </div>
        </div>

        {error && <div style={styles.errorMsg}>{error}</div>}

        {/* Step 1: User Details */}
        {step === 1 && (
          <form onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Full Name</label>
              <div style={styles.inputWrapper}>
                <FiUser style={styles.inputIcon} size={20} />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  style={{ ...styles.input, className: 'register-input' }}
                  required
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <div style={styles.inputWrapper}>
                <FiMail style={styles.inputIcon} size={20} />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  style={{ ...styles.input, className: 'register-input' }}
                  required
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrapper}>
                <FiLock style={styles.inputIcon} size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  style={{ ...styles.input, className: 'register-input' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Confirm Password</label>
              <div style={styles.inputWrapper}>
                <FiLock style={styles.inputIcon} size={20} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  style={{ ...styles.input, className: 'register-input' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeButton}
                >
                  {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                style={styles.select}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button
              type="submit"
              style={styles.button}
              className="register-btn"
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              Next Step
            </button>
          </form>
        )}

        {/* Step 2: Face Capture */}
        {step === 2 && (
          <div>
            {!cameraActive ? (
              <div style={styles.cameraPlaceholder} onClick={startCamera}>
                <FiCamera size={48} color="#9ca3af" />
                <p style={{ marginTop: '16px' }}>Click to start camera</p>
                <p style={{ fontSize: '12px', color: '#9ca3af' }}>Allow camera access to register face</p>
              </div>
            ) : (
              <>
                <div style={styles.cameraContainer}>
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{ width: 640, height: 480 }}
                    style={styles.webcam}
                  />
                </div>
                <button onClick={captureFace} style={styles.captureBtn}>
                  <FiCamera /> Capture Face ({faceImages.length}/5)
                </button>
              </>
            )}

            <div style={styles.faceGrid} className="face-grid">
              {[0, 1, 2, 3, 4].map((index) => (
                <div
                  key={index}
                  style={{
                    ...styles.faceBox,
                    ...(faceImages[index] ? styles.faceBoxFilled : {})
                  }}
                  onClick={() => faceImages[index] && removeImage(index)}
                >
                  {faceImages[index] ? (
                    <>
                      <img src={faceImages[index]} alt={`face-${index}`} style={styles.faceImage} />
                      <button
                        onClick={(e) => { e.stopPropagation(); removeImage(index); }}
                        style={styles.removeBtn}
                      >
                        ×
                      </button>
                    </>
                  ) : (
                    <span style={styles.faceNumber}>{index + 1}</span>
                  )}
                </div>
              ))}
            </div>

            <div style={styles.buttonGroup}>
              <button onClick={handleBack} style={styles.backButton}>
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || faceImages.length < 3}
                style={{
                  ...styles.button,
                  opacity: loading || faceImages.length < 3 ? 0.6 : 1,
                  cursor: loading || faceImages.length < 3 ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Registering...' : 'Complete Registration'}
              </button>
            </div>
            {faceImages.length < 3 && (
              <p style={{ fontSize: '12px', color: '#f59e0b', textAlign: 'center', marginTop: '12px' }}>
                Please capture at least 3 face images ({faceImages.length}/3 minimum)
              </p>
            )}
          </div>
        )}

        <p style={styles.loginText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;