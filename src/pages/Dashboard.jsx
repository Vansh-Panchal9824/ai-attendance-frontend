import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import API from '../services/api';
import { 
  FiCamera, FiClipboard, FiCalendar, FiClock, 
  FiStar, FiBookOpen, FiCheckCircle, FiTrendingUp,
  FiUsers, FiUserPlus, FiAward, FiBarChart2,
  FiPieChart, FiPercent
} from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  LineChart, Line, Legend
} from 'recharts';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');
  const [overallStats, setOverallStats] = useState({
    attendanceRate: 0,
    totalClasses: 0,
    totalStudents: 0,
    totalPresent: 0,
    totalAbsent: 0
  });
  const [classAttendance, setClassAttendance] = useState([]);
  const [weeklyTrend, setWeeklyTrend] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Get current user
      const userRes = await API.get('/auth/me');
      setUserName(userRes.data.data.name);
      setUserRole(userRes.data.data.role);
      
      // Get classes
      const classesRes = await API.get('/classes');
      const upcoming = (classesRes.data.data || []).slice(0, 4).map(cls => ({
        id: cls._id,
        name: cls.name,
        time: cls.schedule?.startTime || '09:00 AM',
        room: cls.room || 'Online',
        instructor: cls.teacher?.name || 'Staff',
        code: cls.code
      }));
      setUpcomingClasses(upcoming);
      
      // Get attendance stats
      const statsRes = await API.get('/attendance/stats');
      setOverallStats({
        attendanceRate: statsRes.data.data.attendanceRate || 0,
        totalClasses: statsRes.data.data.totalClasses || 0,
        totalStudents: statsRes.data.data.totalStudents || 0,
        totalPresent: statsRes.data.data.totalPresent || 0,
        totalAbsent: statsRes.data.data.totalAbsent || 0
      });
      
      // Get all attendance records for class-wise analysis
      const attendanceRes = await API.get('/attendance');
      const records = attendanceRes.data.data || [];
      
      // Calculate class-wise attendance
      const classMap = new Map();
      records.forEach(record => {
        const className = record.class;
        if (!classMap.has(className)) {
          classMap.set(className, { present: 0, total: 0 });
        }
        const data = classMap.get(className);
        data.total++;
        if (record.status === 'present') data.present++;
        classMap.set(className, data);
      });
      
      const classData = Array.from(classMap.entries()).map(([name, data]) => ({
        name: name.length > 15 ? name.substring(0, 12) + '...' : name,
        fullName: name,
        rate: Math.round((data.present / data.total) * 100),
        present: data.present,
        total: data.total
      })).sort((a, b) => b.rate - a.rate).slice(0, 6);
      setClassAttendance(classData);
      
      // Calculate weekly trend (last 7 days)
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayRecords = records.filter(r => new Date(r.date).toISOString().split('T')[0] === dateStr);
        const present = dayRecords.filter(r => r.status === 'present').length;
        const absent = dayRecords.filter(r => r.status === 'absent').length;
        last7Days.push({
          day: date.toLocaleDateString('en-US', { weekday: 'short' }),
          present,
          absent,
          total: present + absent
        });
      }
      setWeeklyTrend(last7Days);
      
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a'];

  const QuickAction = ({ title, description, icon: Icon, path, color }) => (
    <div
      onClick={() => navigate(path)}
      style={{
        background: 'white',
        borderRadius: '16px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        border: '1px solid #f3f4f6',
        flex: 1,
        minWidth: '160px'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
        <Icon size={24} color={color} />
      </div>
      <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '8px' }}>{title}</h3>
      <p style={{ fontSize: '13px', color: '#6b7280' }}>{description}</p>
    </div>
  );

  const StatCard = ({ title, value, icon: Icon, color, bgColor, suffix = '', trend }) => (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      flex: 1
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color={color} />
        </div>
        {trend && (
          <span style={{ fontSize: '12px', color: trend > 0 ? '#10b981' : '#ef4444', background: '#f3f4f6', padding: '2px 8px', borderRadius: '20px' }}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#111827' }}>{value}{suffix}</p>
      <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>{title}</p>
    </div>
  );

  if (loading) {
    return (
      <Layout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid #f3f4f6', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .quick-actions-grid {
            flex-direction: column !important;
          }
          .charts-row {
            grid-template-columns: 1fr !important;
          }
          .two-column {
            grid-template-columns: 1fr !important;
          }
          .dashboard-title {
            font-size: 24px !important;
          }
        }
        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr !important;
          }
          .welcome-section {
            flex-direction: column !important;
            text-align: center !important;
          }
        }
      `}</style>
      
      {/* Welcome Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #6366f1 0%, #10b981 100%)',
        borderRadius: '24px',
        padding: '32px',
        marginBottom: '32px',
        color: 'white'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }} className="welcome-section">
          <div>
            <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>{getGreeting()}</p>
            <h1 style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: 'bold', marginBottom: '8px' }}>
              {userName}!
            </h1>
            <p style={{ fontSize: '14px', opacity: 0.9 }}>
              {userRole === 'teacher' ? '📚 Track your students\' attendance' : 
               userRole === 'admin' ? '⚙️ Monitor overall institution performance' : 
               '🎓 Keep your attendance record strong'}
            </p>
          </div>
          <div style={{ 
            background: 'rgba(255,255,255,0.2)', 
            borderRadius: '16px', 
            padding: '8px 16px',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            {userRole === 'teacher' ? '👩‍🏫 Teacher' : userRole === 'admin' ? '👑 Admin' : '🎓 Student'}
          </div>
        </div>
      </div>
      
      {/* Stats Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '20px', 
        marginBottom: '32px' 
      }} className="stats-grid">
        <StatCard 
          title="Overall Attendance Rate" 
          value={overallStats.attendanceRate} 
          icon={FiPercent} 
          color="#f59e0b" 
          bgColor="#fef3c7"
          suffix="%"
          trend={5}
        />
        <StatCard 
          title="Total Students" 
          value={overallStats.totalStudents} 
          icon={FiUsers} 
          color="#6366f1" 
          bgColor="#eef2ff"
        />
        <StatCard 
          title="Total Classes" 
          value={overallStats.totalClasses} 
          icon={FiBookOpen} 
          color="#10b981" 
          bgColor="#dcfce7"
        />
        <StatCard 
          title="Present Today" 
          value={overallStats.totalPresent} 
          icon={FiCheckCircle} 
          color="#10b981" 
          bgColor="#dcfce7"
        />
      </div>
      
      {/* Attendance Ratio Charts */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '24px', 
        marginBottom: '32px' 
      }} className="charts-row">
        
        {/* Weekly Trend Chart */}
        <div style={{ 
          background: 'white', 
          borderRadius: '20px', 
          padding: '24px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiTrendingUp size={18} color="#6366f1" /> Weekly Attendance Trend
          </h3>
          {weeklyTrend.length > 0 && weeklyTrend.some(w => w.total > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="present" stroke="#6366f1" strokeWidth={2} name="Present" />
                <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} name="Absent" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
              <FiBarChart2 size={40} style={{ marginBottom: '16px', opacity: 0.5 }} />
              <p>No attendance data available yet</p>
              <p style={{ fontSize: '13px', marginTop: '8px' }}>Take attendance to see trends</p>
            </div>
          )}
        </div>
        
        {/* Overall Ratio Pie Chart */}
        <div style={{ 
          background: 'white', 
          borderRadius: '20px', 
          padding: '24px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiPieChart size={18} color="#10b981" /> Overall Attendance Ratio
          </h3>
          {overallStats.totalPresent + overallStats.totalAbsent > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Present', value: overallStats.totalPresent || 1 },
                      { name: 'Absent', value: overallStats.totalAbsent || 1 }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#6366f1" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#6366f1' }}></div>
                  <span style={{ fontSize: '14px' }}>Present: {overallStats.totalPresent}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#ef4444' }}></div>
                  <span style={{ fontSize: '14px' }}>Absent: {overallStats.totalAbsent}</span>
                </div>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
              <FiPieChart size={40} style={{ marginBottom: '16px', opacity: 0.5 }} />
              <p>No attendance data available</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Class-wise Attendance */}
      <div style={{ 
        background: 'white', 
        borderRadius: '20px', 
        padding: '24px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '32px'
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiBarChart2 size={18} color="#f59e0b" /> Class-wise Attendance Performance
        </h3>
        
        {classAttendance.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
            <FiBarChart2 size={40} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No class attendance data available</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: '500px' }}>
              {classAttendance.map((cls, index) => (
                <div key={index} style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>{cls.fullName}</span>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: cls.rate >= 75 ? '#10b981' : cls.rate >= 50 ? '#f59e0b' : '#ef4444' }}>
                      {cls.rate}%
                    </span>
                  </div>
                  <div style={{ height: '8px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${cls.rate}%`, 
                      height: '100%', 
                      background: cls.rate >= 75 ? '#10b981' : cls.rate >= 50 ? '#f59e0b' : '#ef4444',
                      borderRadius: '4px',
                      transition: 'width 0.5s'
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>{cls.present} present</span>
                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>{cls.total} total</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Quick Actions */}
      <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Quick Actions</h2>
      <div style={{ 
        display: 'flex', 
        flexWrap: 'wrap',
        gap: '20px', 
        marginBottom: '32px' 
      }} className="quick-actions-grid">
        <QuickAction 
          title="Take Attendance" 
          description="Start face recognition session" 
          icon={FiCamera} 
          path="/live-attendance" 
          color="#6366f1" 
        />
        <QuickAction 
          title="View Records" 
          description="Check attendance history" 
          icon={FiClipboard} 
          path="/attendance-records" 
          color="#10b981" 
        />
        {userRole === 'admin' && (
          <QuickAction 
            title="Manage Users" 
            description="Add or edit users" 
            icon={FiUsers} 
            path="/user-management" 
            color="#f59e0b" 
          />
        )}
        <QuickAction 
          title="My Profile" 
          description="View and edit profile" 
          icon={FiUserPlus} 
          path="/profile" 
          color="#8b5cf6" 
        />
      </div>
      
      {/* Upcoming Classes */}
      <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Upcoming Classes</h2>
      <div style={{ 
        background: 'white', 
        borderRadius: '20px', 
        padding: '24px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        {upcomingClasses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
            <FiCalendar size={40} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No classes scheduled yet</p>
            {userRole === 'teacher' && (
              <button 
                onClick={() => navigate('/user-management')}
                style={{ marginTop: '16px', padding: '8px 16px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                Create Class
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {upcomingClasses.map(cls => (
              <div 
                key={cls.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '16px', 
                  padding: '12px', 
                  background: '#f9fafb', 
                  borderRadius: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ width: '40px', height: '40px', background: '#eef2ff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FiCalendar size={18} color="#6366f1" />
                </div>
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <h4 style={{ fontWeight: '600', color: '#111827', marginBottom: '2px' }}>{cls.name}</h4>
                  <p style={{ fontSize: '11px', color: '#6b7280' }}>{cls.time} • {cls.room}</p>
                </div>
                <button 
                  onClick={() => navigate('/live-attendance')}
                  style={{ 
                    padding: '6px 16px', 
                    background: '#6366f1', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '8px', 
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}
                >
                  Take
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Footer */}
      <div style={{ 
        textAlign: 'center', 
        padding: '20px', 
        color: '#9ca3af', 
        fontSize: '13px',
        borderTop: '1px solid #e5e7eb',
        marginTop: '32px'
      }}>
        <p>📊 Stay consistent - Track your attendance daily! 🎯</p>
      </div>
    </Layout>
  );
};

export default Dashboard;