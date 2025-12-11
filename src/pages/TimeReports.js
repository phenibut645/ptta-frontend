import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './TimeReports.css';

function TimeReports() {
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    projectId: '',
    activityId: '',
    date: new Date().toISOString().split('T')[0],
    hours: '',
    description: '',
  });
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchReports();
    fetchProjects();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/timereports');
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await axios.get('/projects');
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleProjectChange = (projectId) => {
    setFormData({ ...formData, projectId, activityId: '' });
    const project = projects.find(p => p.id === parseInt(projectId));
    setActivities(project?.activities || []);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/timereports', {
        ...formData,
        projectId: parseInt(formData.projectId),
        activityId: parseInt(formData.activityId),
        hours: parseFloat(formData.hours),
      });
      setShowForm(false);
      setFormData({
        projectId: '',
        activityId: '',
        date: new Date().toISOString().split('T')[0],
        hours: '',
        description: '',
      });
      fetchReports();
      alert('Time report created successfully!');
    } catch (error) {
      console.error('Full error:', error.response?.data);
      const errorMsg = error.response?.data?.error 
        || JSON.stringify(error.response?.data) 
        || error.message;
      alert('Error creating time report: ' + errorMsg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    
    try {
      await axios.delete(`/timereports/${id}`);
      fetchReports();
      alert('Report deleted successfully!');
    } catch (error) {
      alert('Error deleting report: ' + (error.response?.data || error.message));
    }
  };

  const handleApprove = async (id) => {
    try {
      await axios.post(`/timereports/${id}/approve`);
      fetchReports();
      alert('Report approved successfully!');
    } catch (error) {
      alert('Error approving report: ' + (error.response?.data || error.message));
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Time Reports</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Add Time Report'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h2>New Time Report</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Project *</label>
              <select
                value={formData.projectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                required
              >
                <option value="">Select a project</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Activity *</label>
              <select
                value={formData.activityId}
                onChange={(e) => setFormData({ ...formData, activityId: e.target.value })}
                required
                disabled={!formData.projectId}
              >
                <option value="">Select an activity</option>
                {activities.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Hours *</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="24"
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
              />
            </div>
            <button type="submit" className="btn-primary">Create Report</button>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Project</th>
              <th>Activity</th>
              <th>Hours</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center' }}>No time reports found</td>
              </tr>
            ) : (
              reports.map(report => (
                <tr key={report.id}>
                  <td>{new Date(report.date).toLocaleDateString()}</td>
                  <td>{report.project?.name || 'N/A'}</td>
                  <td>{report.activity?.name || 'N/A'}</td>
                  <td>{report.hours}h</td>
                  <td>{report.description || '-'}</td>
                  <td>
                    <span className={`status-badge ${report.approved ? 'approved' : 'pending'}`}>
                      {report.approved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {isAdmin() && !report.approved && (
                        <button onClick={() => handleApprove(report.id)} className="btn-success btn-sm">
                          Approve
                        </button>
                      )}
                      {(!report.approved || isAdmin()) && (
                        <button onClick={() => handleDelete(report.id)} className="btn-danger btn-sm">
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TimeReports;
