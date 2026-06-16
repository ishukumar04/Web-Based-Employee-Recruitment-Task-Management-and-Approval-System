import React, { useState, useEffect } from "react";
import "../EmployeeDashboard.css";
import "../Leave.css";

function LeaveRequest() {

    const [formData, setFormData] = useState({
        reason: "",
        fromDate: "",
        toDate: "",
        sendTo: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const [managers, setManagers] = useState([]);

    const user = JSON.parse(localStorage.getItem("user")) || {};

    useEffect(() => {
        fetchHistory();
        fetchManagers();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/leaves/my", {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            setHistory(data);
        } catch (error) {
            console.error("Failed to fetch history:", error);
        }
    };

    const fetchManagers = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/users/managers", {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            setManagers(data);
        } catch (error) {
            console.error("Failed to fetch managers:", error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("http://localhost:5000/api/leaves/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                alert("Leave request submitted successfully!");
                setFormData({ reason: "", fromDate: "", toDate: "", sendTo: "" });
                fetchHistory();
            } else {
                setMessage(data.message || "Failed to submit leave request.");
            }

        } catch (error) {
            setMessage("Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="leave-request-container">
            <h1>Request Leave</h1>

            {message && (
                <p className={message.includes("successfully") ? "msg-success" : "msg-error"}>
                    {message}
                </p>
            )}

            <form onSubmit={handleSubmit} className="leave-form">
                <div className="leave-grid">

                    <label>Reason</label>
                    <input
                        type="text"
                        name="reason"
                        value={formData.reason}
                        onChange={handleChange}
                        placeholder="Enter reason"
                        required
                    />

                    <label>From Date</label>
                    <input
                        type="date"
                        name="fromDate"
                        value={formData.fromDate}
                        onChange={handleChange}
                        min={new Date().toISOString().split("T")[0]}
                        required
                    />

                    <label>To Date</label>
                    <input
                        type="date"
                        name="toDate"
                        value={formData.toDate}
                        onChange={handleChange}
                        min={formData.fromDate || new Date().toISOString().split("T")[0]}
                        required
                    />

                    <label>Send To</label>
                    <select
                        name="sendTo"
                        value={formData.sendTo}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select HR / Manager</option>
                        {managers.map((m) => (
                            <option key={m._id} value={m._id}>
                                {m.Role === "Manager" ? m.ManagerID : m.HRID} — {m.Name}
                            </option>
                        ))}
                    </select>

                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Submitting..." : "Submit"}
                </button>

            </form>

            {/* HISTORY TABLE */}
            <div className="status-container">
                <h1>History Leave Requests</h1>
                <table className="status-table">
                    <thead>
                        <tr>
                            <th>From Date</th>
                            <th>To Date</th>
                            <th>Reason</th>
                            <th>Sent To</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', color: '#aaa' }}>
                                    No leave requests yet
                                </td>
                            </tr>
                        ) : (
                            history.map((item) => (
                                <tr key={item._id}>
                                    <td>{new Date(item.fromDate).toLocaleDateString('en-IN')}</td>
                                    <td>{new Date(item.toDate).toLocaleDateString('en-IN')}</td>
                                    <td>{item.reason}</td>
                                    <td>{item.sendTo?.Name || "N/A"}</td>
                                    <td>{item.status}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}

export default LeaveRequest;