import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../utils/api';
import Sidebar from '../components/Sidebar';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const sidebarItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/products', label: 'Products', icon: '📦' },
    { path: '/admin/orders', label: 'Orders', icon: '🛒' },
    { path: '/admin/users', label: 'Users', icon: '👥' },
    { path: '/admin/services', label: 'Services', icon: '🔧' },
    { path: '/admin/complaints', label: 'Complaints', icon: '📝' },
    { path: '/admin/reports', label: 'Reports', icon: '📈' }
  ];

  const [stats, setStats] = useState([
    { label: 'Total Orders', value: '0', change: '+0%', icon: '📦', color: '#4f46e5' },
    { label: 'Total Revenue', value: '₹0', change: '+0%', icon: '💰', color: '#10b981' },
    { label: 'Active Users', value: '0', change: '+0%', icon: '👥', color: '#f59e0b' },
    { label: 'Pending Complaints', value: '0', change: '0%', icon: '📝', color: '#ef4444' }
  ]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [seeding, setSeeding] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo || !userInfo.token) return;
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await api.get('/api/reports/dashboard', config);
      setStats(data.stats);
      setRecentOrders(data.recentOrders);
    } catch (error) {
      console.error('Error fetching dashboard stats', error);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleSeedMockData = async () => {
    setSeeding(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await api.post('/api/seed', {}, config);
      await fetchDashboardData();
      alert(
        `Mock data seeded!\n` +
        `Products: ${data.totals?.products ?? 0} | ` +
        `Orders: ${data.totals?.orders ?? 0} | ` +
        `Services: ${data.totals?.services ?? 0} | ` +
        `Complaints: ${data.totals?.complaints ?? 0}`
      );
    } catch (error) {
      alert(getApiErrorMessage(error, 'Failed to seed mock data'));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="admin-layout">
      <Sidebar items={sidebarItems} />
      
      <div className="admin-content">
        <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, Admin! Here's what's happening today.</p>
          </div>
          <button
            onClick={handleSeedMockData}
            className="btn btn-primary"
            disabled={seeding}
          >
            {seeding ? 'Seeding Mock Data...' : '🌱 Seed Mock Data'}
          </button>
        </div>

        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stat-card card" style={{ borderLeft: `4px solid ${stat.color}` }}>
              <div className="stat-icon" style={{ backgroundColor: `${stat.color}20` }}>
                {stat.icon}
              </div>
              <div className="stat-details">
                <p className="stat-label">{stat.label}</p>
                <h3 className="stat-value">{stat.value}</h3>
                <span className="stat-change" style={{ color: stat.change.startsWith('+') ? '#10b981' : '#ef4444' }}>
                  {stat.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-section card">
            <h2>Recent Orders</h2>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                        No orders yet. Click "Seed Mock Data" above to load sample products, orders, services, and complaints.
                      </td>
                    </tr>
                  ) : recentOrders.map(order => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.customer}</td>
                      <td>{order.amount}</td>
                      <td>
                        <span className={`status-badge ${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dashboard-section card">
            <h2>Quick Actions</h2>
            <div className="quick-actions-grid">
              <button onClick={() => navigate('/admin/products')} className="action-btn">
                <span>➕</span>
                Add Product
              </button>
              <button onClick={() => navigate('/admin/orders')} className="action-btn">
                <span>📦</span>
                View Orders
              </button>
              <button onClick={() => navigate('/admin/users')} className="action-btn">
                <span>👥</span>
                Manage Users
              </button>
              <button onClick={() => navigate('/admin/reports')} className="action-btn">
                <span>📊</span>
                View Reports
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
