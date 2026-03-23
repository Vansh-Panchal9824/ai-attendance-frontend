import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import API from '../services/api';
import { 
  FiVideo, FiCalendar, FiEye, FiClock, FiPlay, 
  FiSearch, FiFilter, FiBookOpen, FiThumbsUp,
  FiShare2, FiDownload, FiStar
} from 'react-icons/fi';

const PreviousVideos = () => {
  const [videos, setVideos] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Mock videos data
  const mockVideos = [
    { 
      id: 1, 
      title: 'Introduction to Calculus', 
      description: 'Learn the fundamentals of calculus including limits and derivatives',
      class: 'Mathematics 101',
      date: '2026-03-20',
      duration: '45:30',
      views: 234,
      likes: 45,
      thumbnail: 'https://via.placeholder.com/300x170/6366f1/white?text=Calculus',
      videoUrl: '#'
    },
    { 
      id: 2, 
      title: 'Algebra Complete Tutorial', 
      description: 'Master algebra with step-by-step explanations',
      class: 'Mathematics 101',
      date: '2026-03-18',
      duration: '52:15',
      views: 189,
      likes: 32,
      thumbnail: 'https://via.placeholder.com/300x170/10b981/white?text=Algebra',
      videoUrl: '#'
    },
    { 
      id: 3, 
      title: 'Newton\'s Laws of Motion', 
      description: 'Understanding the three laws of motion with real-life examples',
      class: 'Physics 202',
      date: '2026-03-15',
      duration: '38:45',
      views: 156,
      likes: 28,
      thumbnail: 'https://via.placeholder.com/300x170/ef4444/white?text=Newton',
      videoUrl: '#'
    },
    { 
      id: 4, 
      title: 'Thermodynamics Basics', 
      description: 'Introduction to heat, work, and energy',
      class: 'Physics 202',
      date: '2026-03-12',
      duration: '42:20',
      views: 98,
      likes: 15,
      thumbnail: 'https://via.placeholder.com/300x170/f59e0b/white?text=Thermo',
      videoUrl: '#'
    },
    { 
      id: 5, 
      title: 'JavaScript Fundamentals', 
      description: 'Learn JavaScript from scratch with practical examples',
      class: 'Computer Science',
      date: '2026-03-10',
      duration: '55:00',
      views: 278,
      likes: 52,
      thumbnail: 'https://via.placeholder.com/300x170/8b5cf6/white?text=JavaScript',
      videoUrl: '#'
    },
    { 
      id: 6, 
      title: 'React JS Tutorial', 
      description: 'Build modern web applications with React',
      class: 'Computer Science',
      date: '2026-03-08',
      duration: '48:30',
      views: 198,
      likes: 41,
      thumbnail: 'https://via.placeholder.com/300x170/ec489a/white?text=React',
      videoUrl: '#'
    },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const classesRes = await API.get('/classes');
      setClasses(classesRes.data.data || []);
      setVideos(mockVideos);
    } catch (err) {
      console.error('Error loading data:', err);
      setClasses([]);
      setVideos(mockVideos);
    } finally {
      setLoading(false);
    }
  };

  const filteredVideos = videos.filter(v => {
    const matchesSearch = v.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          v.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = !selectedClass || v.class === selectedClass;
    return matchesSearch && matchesClass;
  });

  const styles = {
    container: { padding: '24px' },
    header: { marginBottom: '24px' },
    title: { fontSize: '28px', fontWeight: 'bold', color: '#111827', marginBottom: '8px' },
    subtitle: { color: '#6b7280', fontSize: '14px' },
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
    videosGrid: { 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
      gap: '24px' 
    },
    videoCard: { 
      background: 'white', 
      borderRadius: '16px', 
      overflow: 'hidden', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      transition: 'transform 0.2s, boxShadow 0.2s',
      cursor: 'pointer'
    },
    thumbnail: { 
      width: '100%', 
      height: '180px', 
      background: '#6366f1',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative'
    },
    playIcon: {
      position: 'absolute',
      width: '50px',
      height: '50px',
      background: 'rgba(0,0,0,0.7)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      transition: 'transform 0.2s'
    },
    videoInfo: { padding: '16px' },
    videoTitle: { fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '8px' },
    videoDesc: { fontSize: '13px', color: '#6b7280', marginBottom: '12px', lineHeight: '1.4' },
    videoMeta: { display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#9ca3af', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f3f4f6' },
    stats: { display: 'flex', alignItems: 'center', gap: '8px' },
    modalOverlay: { 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      right: 0, 
      bottom: 0, 
      background: 'rgba(0,0,0,0.9)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      zIndex: 1000 
    },
    modal: { 
      background: 'white', 
      borderRadius: '20px', 
      width: '90%', 
      maxWidth: '800px',
      overflow: 'hidden'
    },
    modalVideo: {
      background: '#000',
      height: '400px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white'
    },
    modalInfo: { padding: '24px' },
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
          <h1 style={styles.title}>Previous Videos</h1>
          <p style={styles.subtitle}>Watch recorded lectures and class sessions</p>
        </div>

        {/* Filters */}
        <div style={styles.filterBar}>
          <FiSearch style={{ color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search videos..."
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

        {/* Videos Grid */}
        {loading ? (
          <div style={styles.emptyState}>Loading videos...</div>
        ) : filteredVideos.length === 0 ? (
          <div style={styles.emptyState}>
            <FiVideo size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No videos found</p>
          </div>
        ) : (
          <div style={styles.videosGrid}>
            {filteredVideos.map(video => (
              <div 
                key={video.id} 
                style={styles.videoCard}
                onClick={() => setSelectedVideo(video)}
              >
                <div style={styles.thumbnail}>
                  <div style={styles.playIcon}>
                    <FiPlay size={24} />
                  </div>
                  <span style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(0,0,0,0.7)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>
                    {video.duration}
                  </span>
                </div>
                <div style={styles.videoInfo}>
                  <h3 style={styles.videoTitle}>{video.title}</h3>
                  <p style={styles.videoDesc}>{video.description}</p>
                  <div style={styles.videoMeta}>
                    <span><FiCalendar size={12} /> {video.date}</span>
                    <span><FiEye size={12} /> {video.views} views</span>
                    <span><FiThumbsUp size={12} /> {video.likes}</span>
                    <span>{video.class}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Video Modal */}
      {selectedVideo && (
        <div style={styles.modalOverlay} onClick={() => setSelectedVideo(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalVideo}>
              <FiVideo size={48} />
              <p style={{ marginTop: '16px' }}>Video Player Placeholder</p>
              <p style={{ fontSize: '12px', marginTop: '8px' }}>{selectedVideo.title}</p>
            </div>
            <div style={styles.modalInfo}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px' }}>{selectedVideo.title}</h2>
              <p style={{ color: '#6b7280', marginBottom: '16px' }}>{selectedVideo.description}</p>
              <div style={{ display: 'flex', gap: '24px', marginBottom: '16px' }}>
                <span><FiCalendar /> {selectedVideo.date}</span>
                <span><FiClock /> {selectedVideo.duration}</span>
                <span><FiEye /> {selectedVideo.views} views</span>
                <span><FiThumbsUp /> {selectedVideo.likes} likes</span>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button style={{ padding: '8px 20px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Watch Now</button>
                <button style={{ padding: '8px 20px', background: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}><FiDownload /> Download</button>
                <button style={{ padding: '8px 20px', background: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}><FiShare2 /> Share</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default PreviousVideos;