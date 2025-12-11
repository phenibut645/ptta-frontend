import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import '../pages/TimeReports.css';

function AllReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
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
        <h1>All Time Reports</h1>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>User</th>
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
                <td colSpan="8" style={{ textAlign: 'center' }}>No time reports found</td>
              </tr>
            ) : (
              reports.map(report => (
                <tr key={report.id}>
                  <td>{report.user?.email || 'N/A'}</td>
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
                      {!report.approved && (
                        <button onClick={() => handleApprove(report.id)} className="btn-success btn-sm">
                          Approve
                        </button>
                      )}
                      <button onClick={() => handleDelete(report.id)} className="btn-danger btn-sm">
                        Delete
                      </button>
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

export default AllReports;
