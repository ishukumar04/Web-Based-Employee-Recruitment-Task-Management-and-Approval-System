import React, { useState, useEffect } from "react";
import "../ManagerDashboard.css";

function Status() {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem("user")) || {};

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/projects/my", {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                setProjects(data);
            } catch (error) {
                console.error("Failed to fetch projects:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    if (loading) return <div className="status-container">Loading...</div>;

    return (
        <div className="status-container">
            <h1>Project Status</h1>
            <table className="status-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Sent To</th>
                        <th>Status</th>
                        <th>Comment</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.length === 0 ? (
                        <tr>
                            <td colSpan="6" style={{ textAlign: 'center', color: '#aaa' }}>
                                No projects sent yet
                            </td>
                        </tr>
                    ) : (
                        projects.map((project, index) => (
                            <tr key={project._id || index}>
                                <td>{new Date(project.createdAt).toLocaleDateString('en-IN')}</td>
                                <td>{project.title}</td>
                                <td>{project.description}</td>
                                <td>{project.sendTo?.Name} ({project.sendTo?.Role})</td>
                                <td>
                                    <div className="status-cell">
                                        <span className={`status-badge ${project.status}`}>
                                            {project.status}
                                        </span>
                                        {project.status === "rejected" && (
                                            <div className="reupload-wrapper">
                                                <input
                                                    type="file"
                                                    id={`reupload-${index}`}
                                                    accept=".zip"
                                                    style={{ display: 'none' }}
                                                />
                                                <label htmlFor={`reupload-${index}`} className="re-upload-btn">
                                                    Re-upload
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td>{project.comment || "—"}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Status;