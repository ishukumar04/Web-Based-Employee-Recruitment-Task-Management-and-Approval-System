import React, { useState } from "react";
import "../ManagerDashboard.css";
import UploadProject from "../EmployeePages/UploadProject";
import LeaveRequest from "../EmployeePages/LeaveRequest";
import Status from "../EmployeePages/Status";
import CheckLeave from "../EmployeePages/CheckLeave";
import CheckProject from "../ManagerPages/CheckProject";
import NewEmployee from "../HRPages/NewEmployee";

function HRDashboard() {
    
    const [activePage, setActivePage] = useState("home");
    const user = JSON.parse(localStorage.getItem("user")) || {};

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <h1>HR Dashboard</h1>
            </header>

            <div className="group">

                {/* Left Sidebar */}
                <div className="links">
                    <h2 onClick={() => setActivePage("home")}>Home</h2>
                    <h2 onClick={() => setActivePage("upload")}>Send Project</h2>
                    <h2 onClick={() => setActivePage("checkproject")}>Check Projects</h2>
                    <h2 onClick={() => setActivePage("leave")}>Request Leave</h2>
                    <h2 onClick={() => setActivePage("checkleave")}>Check Leave</h2>
                    <h2 onClick={() => setActivePage("status")}>Project Status</h2>
                    <h2 onClick={() => setActivePage("newemployee")}>New Employee</h2>
                </div>

                {/* Center Content */}
                <div className="profile">
                    {activePage === "home" && (
                        <>
                            <h2>Name: {user.Name || "N/A"}</h2>
                            <h2>DOB: {user.DOB ? new Date(user.DOB).toLocaleDateString('en-IN') : "N/A"}</h2>
                            <h2>Role: {user.Role || "N/A"}</h2>
                            <h2>Email: {user.Email || "N/A"}</h2>
                            <h2>Address: {user.Address || "N/A"}</h2>
                            <h2>Join Date: {user.JoinDate ? new Date(user.JoinDate).toLocaleDateString('en-IN') : "N/A"}</h2>
                            <h2>Salary: {user.Salary || "N/A"}</h2>
                        </>
                    )}
                    {activePage === "upload" && <UploadProject />}
                    {activePage === "checkproject" && <CheckProject />}
                    {activePage === "leave" && <LeaveRequest />}
                    {activePage === "status" && <Status />}
                    {activePage === "checkleave" && <CheckLeave />}
                    {activePage === "newemployee" && <NewEmployee />}
                </div>

                {/* Profile Image */}
                <div className="profile-image-card">
                    <img
                        src={`/assets/${user.HRID}.png`}
                        alt="Profile"
                        className="profile-image"
                        onError={(e) => { e.target.src = "/assets/default.png"; }}
                    />
                    <h2>HR ID: {user.HRID || "N/A"}</h2>
                </div>

            </div>
        </div>
    );
}

export default HRDashboard;