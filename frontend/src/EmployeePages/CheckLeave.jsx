import React, { useState, useEffect } from "react";
import "../Leave.css";

function CheckLeave() {

    const [leaveRequests, setLeaveRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem("user")) || {};

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/leaves/all', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            });
            const data = await res.json();
            setLeaveRequests(data);
        } catch (error) {
            console.error('Failed to fetch leaves:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            const res = await fetch(`http://localhost:5000/api/leaves/update/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify({ status })
            });
            const updated = await res.json();
            setLeaveRequests(prev =>
                prev.map(req => req._id === id ? updated.request : req)
            );
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    if (loading) return <div className="check-leave-container">Loading...</div>;

    return (
        <div className="check-leave-container">
            <h1>Check Leave Requests</h1>
            <table className="leave-requests-table">
                <thead>
                    <tr>
                        <th>Employee ID</th>
                        <th>Name</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {leaveRequests.length === 0 ? (
                        <tr>
                            <td colSpan="7" style={{ textAlign: 'center', color: '#aaa' }}>
                                No leave requests found
                            </td>
                        </tr>
                    ) : (
                        leaveRequests.map((request) => (
                            <tr key={request._id}>
                                <td>{request.employee?.EmployeeID}</td>
                                <td>{request.employee?.Name}</td>
                                <td>{new Date(request.fromDate).toLocaleDateString('en-IN')}</td>
                                <td>{new Date(request.toDate).toLocaleDateString('en-IN')}</td>
                                <td>{request.reason}</td>
                                <td>{request.status}</td>
                                <td>
                                    {request.status === 'pending' && (
                                        <>
                                            <button onClick={() => updateStatus(request._id, 'approved')}>
                                                Approve
                                            </button>
                                            <button onClick={() => updateStatus(request._id, 'rejected')}>
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default CheckLeave;