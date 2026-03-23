import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import API from '../services/api';
import { FiDownload, FiFilter, FiRefreshCw, FiCalendar, FiUser, FiBookOpen } from 'react-icons/fi';

const AttendanceRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', classId: '' });
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, percentage: 0 });

  useEffect(() => {
    loadRecords();
    loadClasses();
  }, []);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.classId) {
        const selectedClass = classes.find(c => c._id === filters.classId);
        if (selectedClass) params.class = selectedClass.name;
      }
      
      const res = await API.get('/attendance', { params });
      setRecords(res.data.data);
      
      // Calculate stats
      const total = res.data.data.length;
      const present = res.data.data.filter(r => r.status === 'present').length;
      const absent = total - present;
      setStats({ total, present, absent, percentage: total ? Math.round((present / total) * 100) : 0 });
    } catch (err) {
      console.error('Error loading records:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadClasses = async () => {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data);
    } catch (err) {
      console.error('Error loading classes:', err);
    }
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Student Name', 'Class', 'Status', 'Time'];
    const csvData = records.map(r => [
      new Date(r.date).toLocaleDateString(),
      r.student?.name || 'Unknown',
      r.class,
      r.status,
      new Date(r.date).toLocaleTimeString()
    ].join(','));
    
    const csv = [headers.join(','), ...csvData].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const styles = {
    container: { padding: '24px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
    title: { fontSize: '28px', fontWeight: 'bold', color: '#111827' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '24px' },
    statCard: { background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    statValue: { fontSize: '28px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' },
    statLabel: { fontSize: '14px', color: '#6b7280' },
    filterBar: { background: 'white', borderRadius: '16px', padding: '20px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' },
    filterInput: { padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', minWidth: '150px' },
    btn: { padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' },
    btnPrimary: { background: '#6366f1', color: 'white', border: 'none' },
    btnSecondary: { background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' },
    btnSuccess: { background: '#10b981', color: 'white', border: 'none' },
    tableContainer: { background: 'white', borderRadius: '16px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    table: { width: '100%', borderCollapse: 'collapse', minWidth: '600px' },
    th: { padding: '16px', textAlign: 'left', borderBottom: '1px solid #e5e7eb', color: '#6b7280', fontWeight: '500' },
    td: { padding: '16px', borderBottom: '1px solid #f3f4f6', color: '#374151' },
    statusBadge: (status) => ({
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      background: status === 'present' ? '#dcfce7' : '#fee2e2',
      color: status === 'present' ? '#16a34a' : '#dc2626',
      display: 'inline-block'
    })
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Attendance Records</h1>
          <button onClick={exportToCSV} style={{ ...styles.btn, ...styles.btnSuccess }}>
            <FiDownload /> Export CSV
          </button>
        </div>
        
        {/* Stats */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Total Records</p>
            <p style={styles.statValue}>{stats.total}</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Present</p>
            <p style={{ ...styles.statValue, color: '#10b981' }}>{stats.present}</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Absent</p>
            <p style={{ ...styles.statValue, color: '#ef4444' }}>{stats.absent}</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Attendance Rate</p>
            <p style={styles.statValue}>{stats.percentage}%</p>
          </div>
        </div>
        
        {/* Filters */}
        <div style={styles.filterBar}>
          <input type="date" value={filters.startDate} onChange={(e) => setFilters({...filters, startDate: e.target.value})} style={styles.filterInput} placeholder="Start Date" />
          <input type="date" value={filters.endDate} onChange={(e) => setFilters({...filters, endDate: e.target.value})} style={styles.filterInput} placeholder="End Date" />
          <select value={filters.classId} onChange={(e) => setFilters({...filters, classId: e.target.value})} style={styles.filterInput}>
            <option value="">All Classes</option>
            {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <button onClick={loadRecords} style={{ ...styles.btn, ...styles.btnPrimary }}><FiFilter /> Apply</button>
          <button onClick={() => { setFilters({ startDate: '', endDate: '', classId: '' }); loadRecords(); }} style={{ ...styles.btn, ...styles.btnSecondary }}><FiRefreshCw /> Reset</button>
        </div>
        
        {/* Table */}
        <div style={styles.tableContainer}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>Loading records...</div>
          ) : records.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>No attendance records found</div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr><th style={styles.th}>Date</th><th style={styles.th}>Student</th><th style={styles.th}>Class</th><th style={styles.th}>Status</th><th style={styles.th}>Time</th></tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr key={record._id}>
                    <td style={styles.td}>{new Date(record.date).toLocaleDateString()}</td>
                    <td style={styles.td}>{record.student?.name || 'Unknown'}</td>
                    <td style={styles.td}>{record.class}</td>
                    <td style={styles.td}><span style={styles.statusBadge(record.status)}>{record.status}</span></td>
                    <td style={styles.td}>{new Date(record.date).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AttendanceRecords;