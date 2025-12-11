import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';
import '../pages/TimeReports.css';

function Projects() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [activityName, setActivityName] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchProjects();
    if (isAdmin()) {
      fetchUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get('/projects');
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/projects', { name: projectName });
      setProjectName('');
      setShowProjectForm(false);
      fetchProjects();
      alert('Project created successfully!');
    } catch (error) {
      alert('Error creating project: ' + (error.response?.data || error.message));
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await axios.delete(`/projects/${id}`);
      fetchProjects();
      alert('Project deleted successfully!');
    } catch (error) {
      alert('Error deleting project: ' + (error.response?.data || error.message));
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/projects/${selectedProject.id}/activities`, { name: activityName });
      setActivityName('');
      setShowActivityForm(false);
      setSelectedProject(null);
      fetchProjects();
      alert('Activity added successfully!');
    } catch (error) {
      alert('Error adding activity: ' + (error.response?.data || error.message));
    }
  };

  const handleDeleteActivity = async (projectId, activityId) => {
    if (!window.confirm('Are you sure you want to delete this activity?')) return;
    try {
      await axios.delete(`/projects/${projectId}/activities/${activityId}`);
      fetchProjects();
      alert('Activity deleted successfully!');
    } catch (error) {
      alert('Error deleting activity: ' + (error.response?.data || error.message));
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/projects/${selectedProject.id}/users`, { userId: selectedUserId });
      setSelectedUserId('');
      setShowUserForm(false);
      setSelectedProject(null);
      fetchProjects();
      alert('User added to project successfully!');
    } catch (error) {
      alert('Error adding user: ' + (error.response?.data || error.message));
    }
  };

  const handleRemoveUser = async (projectId, userId) => {
    if (!window.confirm('Are you sure you want to remove this user from the project?')) return;
    try {
      await axios.delete(`/projects/${projectId}/users/${userId}`);
      fetchProjects();
      alert('User removed successfully!');
    } catch (error) {
      alert('Error removing user: ' + (error.response?.data || error.message));
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Projects</h1>
        {isAdmin() && (
          <button onClick={() => setShowProjectForm(!showProjectForm)} className="btn-primary">
            {showProjectForm ? 'Cancel' : 'Add Project'}
          </button>
        )}
      </div>

      {showProjectForm && (
        <div className="form-card">
          <h2>New Project</h2>
          <form onSubmit={handleCreateProject}>
            <div className="form-group">
              <label>Project Name *</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                required
                placeholder="Enter project name"
              />
            </div>
            <button type="submit" className="btn-primary">Create Project</button>
          </form>
        </div>
      )}

      {showActivityForm && selectedProject && (
        <div className="form-card">
          <h2>Add Activity to {selectedProject.name}</h2>
          <form onSubmit={handleAddActivity}>
            <div className="form-group">
              <label>Activity Name *</label>
              <input
                type="text"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                required
                placeholder="Enter activity name"
              />
            </div>
            <button type="submit" className="btn-primary">Add Activity</button>
          </form>
        </div>
      )}

      {showUserForm && selectedProject && (
        <div className="form-card">
          <h2>Add User to {selectedProject.name}</h2>
          <form onSubmit={handleAddUser}>
            <div className="form-group">
              <label>User *</label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                <option value="">Select a user</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.email}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary">Add User</button>
          </form>
        </div>
      )}

      <div className="projects-grid">
        {projects.length === 0 ? (
          <p>No projects found</p>
        ) : (
          projects.map(project => (
            <div key={project.id} className="project-card">
              <div className="project-header">
                <h3>{project.name}</h3>
                {isAdmin() && (
                  <button onClick={() => handleDeleteProject(project.id)} className="btn-danger btn-sm">
                    Delete
                  </button>
                )}
              </div>

              <div className="project-section">
                <div className="section-header">
                  <h4>Activities</h4>
                  {isAdmin() && (
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setShowActivityForm(true);
                        setShowUserForm(false);
                      }}
                      className="btn-success btn-sm"
                    >
                      Add Activity
                    </button>
                  )}
                </div>
                {project.activities?.length === 0 ? (
                  <p className="empty-message">No activities</p>
                ) : (
                  <ul className="item-list">
                    {project.activities?.map(activity => (
                      <li key={activity.id}>
                        <span>{activity.name}</span>
                        {isAdmin() && (
                          <button
                            onClick={() => handleDeleteActivity(project.id, activity.id)}
                            className="btn-danger btn-xs"
                          >
                            Remove
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {isAdmin() && (
                <div className="project-section">
                  <div className="section-header">
                    <h4>Users</h4>
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setShowUserForm(true);
                        setShowActivityForm(false);
                      }}
                      className="btn-success btn-sm"
                    >
                      Add User
                    </button>
                  </div>
                  {project.projectUsers?.length === 0 ? (
                    <p className="empty-message">No users assigned</p>
                  ) : (
                    <ul className="item-list">
                      {project.projectUsers?.map(pu => (
                        <li key={pu.userId}>
                          <span>{pu.user?.email || pu.userId}</span>
                          <button
                            onClick={() => handleRemoveUser(project.id, pu.userId)}
                            className="btn-danger btn-xs"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Projects;
