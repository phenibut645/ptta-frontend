import React from 'react';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.firstName} {user?.lastName}!</h1>
        <p className="dashboard-subtitle">Time Tracking Application</p>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Time Reports</h3>
          <p>View and manage your time reports</p>
          <a href="/time-reports" className="card-link">Go to Time Reports →</a>
        </div>

        <div className="dashboard-card">
          <h3>Projects</h3>
          <p>View your assigned projects and activities</p>
          <a href="/projects" className="card-link">Go to Projects →</a>
        </div>

        {user?.role === 'Admin' && (
          <>
            <div className="dashboard-card">
              <h3>Users</h3>
              <p>Manage system users</p>
              <a href="/users" className="card-link">Manage Users →</a>
            </div>

            <div className="dashboard-card">
              <h3>All Reports</h3>
              <p>View and approve all time reports</p>
              <a href="/reports" className="card-link">View All Reports →</a>
            </div>
          </>
        )}
      </div>

      <div className="info-section">
        <h2>System Information</h2>
        <div className="info-grid">
          <div className="info-item">
            <strong>Role:</strong>
            <span className={`role-badge ${user?.role?.toLowerCase()}`}>
              {user?.role}
            </span>
          </div>
          <div className="info-item">
            <strong>Email:</strong>
            <span>{user?.email}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
