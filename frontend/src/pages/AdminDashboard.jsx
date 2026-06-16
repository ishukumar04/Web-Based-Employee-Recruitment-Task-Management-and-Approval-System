import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import "../AdminDashboard.css";

function AdminDashboard() {

    const [activePage, setActivePage] = useState("home");
    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState(null);
    const [announcements, setAnnouncements] = useState([]);
    const [announcementForm, setAnnouncementForm] = useState({
        title: "", message: "", targetRole: "All"
    });
    const [editUser, setEditUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);

    const user = JSON.parse(localStorage.getItem("user")) || {};

    useEffect(() => {
        if (activePage === "users") fetchUsers();
        if (activePage === "reports") fetchReports();
        if (activePage === "announcements") fetchAnnouncements();
        if (activePage === "search") fetchUsers();
    }, [activePage]);

    const fetchUsers = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/admin/users", {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users:", error);
        }
    };

    const fetchReports = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/admin/reports", {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            setReports(data);
        } catch (error) {
            console.error("Failed to fetch reports:", error);
        }
    };

    const fetchAnnouncements = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/admin/announcements", {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            setAnnouncements(data);
        } catch (error) {
            console.error("Failed to fetch announcements:", error);
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await fetch(`http://localhost:5000/api/admin/users/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setUsers(prev => prev.filter(u => u._id !== id));
            if (selectedUser?._id === id) setSelectedUser(null);
        } catch (error) {
            console.error("Failed to delete user:", error);
        }
    };

    const updateUser = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify(editUser)
            });
            const data = await res.json();
            setUsers(prev => prev.map(u => u._id === id ? data.user : u));
            setEditUser(null);
        } catch (error) {
            console.error("Failed to update user:", error);
        }
    };

    const sendAnnouncement = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("http://localhost:5000/api/admin/announcements", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify(announcementForm)
            });
            const data = await res.json();
            if (res.ok) {
                setMessage("Announcement sent successfully!");
                setAnnouncementForm({ title: "", message: "", targetRole: "All" });
                fetchAnnouncements();
            } else {
                setMessage(data.message || "Failed to send announcement.");
            }
        } catch (error) {
            setMessage("Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const deleteAnnouncement = async (id) => {
        try {
            await fetch(`http://localhost:5000/api/admin/announcements/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setAnnouncements(prev => prev.filter(a => a._id !== id));
        } catch (error) {
            console.error("Failed to delete announcement:", error);
        }
    };

    const getUserID = (u) => u.EmployeeID || u.ManagerID || u.HRID || u.CEOID || u.AdminID || "N/A";

    const filteredUsers = users.filter(u =>
        u.Name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.EmployeeID?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.ManagerID?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.HRID?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.CEOID?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <h1>Admin Dashboard</h1>
            </header>

            <div className="group">

                {/* Left Sidebar */}
                <div className="links">
                    <h2 onClick={() => setActivePage("home")}>Home</h2>
                    <h2 onClick={() => setActivePage("search")}>Search User</h2>
                    <h2 onClick={() => setActivePage("users")}>All Users</h2>
                    <h2 onClick={() => setActivePage("reports")}>Reports</h2>
                    <h2 onClick={() => setActivePage("announcements")}>Announcements</h2>
                </div>

                {/* Center Content */}
                <div className="profile">

                    {/* HOME */}
                    {activePage === "home" && (
                        <>
                            <h2>Name: {user.Name || "N/A"}</h2>
                            <h2>Role: {user.Role || "N/A"}</h2>
                            <h2>Email: {user.Email || "N/A"}</h2>
                        </>
                    )}

                    {/* SEARCH USER */}
                    {activePage === "search" && (
                        <div className="search-container">
                            <h1>Search User</h1>
                            <input
                                type="text"
                                className="search-input"
                                placeholder="Search by name or ID..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setSelectedUser(null);
                                }}
                            />

                            {searchQuery && !selectedUser && (
                                <div className="search-results">
                                    {filteredUsers.length === 0 ? (
                                        <p style={{ color: '#aaa', padding: '10px' }}>No users found</p>
                                    ) : (
                                        filteredUsers.map((u) => (
                                            <div
                                                key={u._id}
                                                className="search-result-item"
                                                onClick={() => setSelectedUser(u)}
                                            >
                                                <img
                                                    src={`/assets/${getUserID(u)}.png`}
                                                    alt={u.Name}
                                                    onError={(e) => { e.target.src = "/assets/default.png"; }}
                                                />
                                                <div>
                                                    <p className="result-name">{u.Name}</p>
                                                    <p className="result-role">{u.Role} · {getUserID(u)}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {selectedUser && (
                                <div className="user-profile-card">
                                    <button
                                        className="back-btn"
                                        onClick={() => { setSelectedUser(null); setSearchQuery(""); }}
                                    >
                                        ← Back
                                    </button>
                                    <div className="profile-circle-wrapper">
                                        <img
                                            src={`/assets/${getUserID(selectedUser)}.png`}
                                            alt={selectedUser.Name}
                                            className="profile-circle"
                                            onError={(e) => { e.target.src = "/assets/default.png"; }}
                                        />
                                    </div>
                                    <h2 className="profile-name">{selectedUser.Name}</h2>
                                    <span className="profile-role-badge">{selectedUser.Role}</span>
                                    <div className="profile-details">
                                        <div className="detail-row">
                                            <span className="detail-label">ID</span>
                                            <span className="detail-value">{getUserID(selectedUser)}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Email</span>
                                            <span className="detail-value">{selectedUser.Email}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">DOB</span>
                                            <span className="detail-value">
                                                {selectedUser.DOB ? new Date(selectedUser.DOB).toLocaleDateString('en-IN') : "N/A"}
                                            </span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Address</span>
                                            <span className="detail-value">{selectedUser.Address || "N/A"}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Salary</span>
                                            <span className="detail-value">
                                                {selectedUser.Salary ? `₹${selectedUser.Salary.toLocaleString('en-IN')}` : "N/A"}
                                            </span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Join Date</span>
                                            <span className="detail-value">
                                                {selectedUser.JoinDate ? new Date(selectedUser.JoinDate).toLocaleDateString('en-IN') : "N/A"}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        className="delete-user-btn"
                                        onClick={() => deleteUser(selectedUser._id)}
                                    >
                                        Delete User
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ALL USERS */}
                    {activePage === "users" && (
                        <div className="check-leave-container">
                            <h1>All Users</h1>
                            <table className="leave-requests-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>ID</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr key={u._id}>
                                            <td>
                                                {editUser?._id === u._id ? (
                                                    <input
                                                        value={editUser.Name}
                                                        onChange={(e) => setEditUser({ ...editUser, Name: e.target.value })}
                                                    />
                                                ) : u.Name}
                                            </td>
                                            <td>
                                                {editUser?._id === u._id ? (
                                                    <input
                                                        value={editUser.Email}
                                                        onChange={(e) => setEditUser({ ...editUser, Email: e.target.value })}
                                                    />
                                                ) : u.Email}
                                            </td>
                                            <td>{u.Role}</td>
                                            <td>{getUserID(u)}</td>
                                            <td>
                                                {editUser?._id === u._id ? (
                                                    <>
                                                        <button onClick={() => updateUser(u._id)}>Save</button>
                                                        <button onClick={() => setEditUser(null)}>Cancel</button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button onClick={() => setEditUser({ ...u })}>Edit</button>
                                                        <button onClick={() => deleteUser(u._id)}>Delete</button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* REPORTS */}
                    {activePage === "reports" && reports && (
                        <div className="check-leave-container">
                            <h1>Reports</h1>

                            <h2>Users</h2>
                            <div className="charts-grid">
                                <div className="chart-card">
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Employees', value: reports.users.employees },
                                                    { name: 'Managers', value: reports.users.managers },
                                                    { name: 'HR', value: reports.users.hr },
                                                    { name: 'CEO', value: reports.users.ceo },
                                                ]}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                <Cell fill="#e0a0a0" />
                                                <Cell fill="#f0c080" />
                                                <Cell fill="#a0c0e0" />
                                                <Cell fill="#a0e0c0" />
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <p className="chart-total">Total Users: {reports.users.total}</p>
                                </div>
                            </div>

                            <h2>Leave Requests</h2>
                            <div className="charts-grid">
                                <div className="chart-card">
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Pending', value: reports.leaves.pending },
                                                    { name: 'Approved', value: reports.leaves.approved },
                                                    { name: 'Rejected', value: reports.leaves.rejected },
                                                ]}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                <Cell fill="#f0c080" />
                                                <Cell fill="#a0e0a0" />
                                                <Cell fill="#e0a0a0" />
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <p className="chart-total">Total Leaves: {reports.leaves.total}</p>
                                </div>
                            </div>

                            <h2>Projects</h2>
                            <div className="charts-grid">
                                <div className="chart-card">
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Pending', value: reports.projects.pending },
                                                    { name: 'Approved', value: reports.projects.approved },
                                                    { name: 'Rejected', value: reports.projects.rejected },
                                                ]}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                <Cell fill="#f0c080" />
                                                <Cell fill="#a0e0a0" />
                                                <Cell fill="#e0a0a0" />
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <p className="chart-total">Total Projects: {reports.projects.total}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ANNOUNCEMENTS */}
                    {activePage === "announcements" && (
                        <div className="check-leave-container">
                            <h1>Announcements</h1>

                            {message && (
                                <p className={message.includes("successfully") ? "msg-success" : "msg-error"}>
                                    {message}
                                </p>
                            )}

                            <form onSubmit={sendAnnouncement} className="leave-form">
                                <div className="leave-grid">
                                    <label>Title</label>
                                    <input
                                        type="text"
                                        placeholder="Announcement title"
                                        value={announcementForm.title}
                                        onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                                        required
                                    />
                                    <label>Message</label>
                                    <textarea
                                        placeholder="Announcement message"
                                        value={announcementForm.message}
                                        onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })}
                                        required
                                        rows={4}
                                        style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #f0c0c0', fontFamily: 'inherit', fontSize: '0.9rem' }}
                                    />
                                    <label>Target</label>
                                    <select
                                        value={announcementForm.targetRole}
                                        onChange={(e) => setAnnouncementForm({ ...announcementForm, targetRole: e.target.value })}
                                    >
                                        <option value="All">All</option>
                                        <option value="Employee">Employee</option>
                                        <option value="Manager">Manager</option>
                                        <option value="HR">HR</option>
                                        <option value="CEO">CEO</option>
                                    </select>
                                </div>
                                <button type="submit" disabled={loading}>
                                    {loading ? "Sending..." : "Send Announcement"}
                                </button>
                            </form>

                            <h2 style={{ marginTop: '24px' }}>Sent Announcements</h2>
                            <table className="leave-requests-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Message</th>
                                        <th>Target</th>
                                        <th>Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {announcements.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', color: '#aaa' }}>
                                                No announcements yet
                                            </td>
                                        </tr>
                                    ) : (
                                        announcements.map((a) => (
                                            <tr key={a._id}>
                                                <td>{a.title}</td>
                                                <td>{a.message}</td>
                                                <td>{a.targetRole}</td>
                                                <td>{new Date(a.createdAt).toLocaleDateString('en-IN')}</td>
                                                <td>
                                                    <button onClick={() => deleteAnnouncement(a._id)}>
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                </div>

                {/* Profile Image */}
                <div className="profile-image-card">
                    <img
                        src={`/assets/${user.AdminID}.png`}
                        alt="Profile"
                        className="profile-image"
                        onError={(e) => { e.target.src = "/assets/default.png"; }}
                    />
                    <h2>Admin ID: {user.AdminID || "N/A"}</h2>
                </div>

            </div>
        </div>
    );
}

export default AdminDashboard;