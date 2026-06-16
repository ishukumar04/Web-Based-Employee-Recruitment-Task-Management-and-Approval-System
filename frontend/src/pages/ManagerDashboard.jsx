import React, { useState } from "react";
import "../ManagerDashboard.css";
import UploadProject from "../EmployeePages/UploadProject";
import LeaveRequest from "../EmployeePages/LeaveRequest";
import Status from "../EmployeePages/Status";
import CheckLeave from "../EmployeePages/CheckLeave";
import CheckProject from "../ManagerPages/CheckProject";

function ManagerDashboard() {

    const [activePage, setActivePage] = useState("home");
    const user = JSON.parse(localStorage.getItem("user")) || {};

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <h1>Manager Dashboard</h1>
            </header>

            <div className="group">

                <div className="links">
                    <h2 onClick={() => setActivePage("home")}>Home</h2>
                    <h2 onClick={() => setActivePage("upload")}>Send Project</h2>
                    <h2 onClick={() => setActivePage("checkproject")}>Check Projects</h2>
                    <h2 onClick={() => setActivePage("leave")}>Request Leave</h2>
                    <h2 onClick={() => setActivePage("status")}>Project Status</h2>
                    <h2 onClick={() => setActivePage("checkleave")}>Check Leave</h2>
                </div>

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
                </div>

                <div className="profile-image-card">
                    <img
                        src={`/assets/${user.ManagerID}.png`}
                        alt="Profile"
                        className="profile-image"
                        onError={(e) => { e.target.src = "/assets/default.png"; }}
                    />
                    <h2>Manager ID: {user.ManagerID || "N/A"}</h2>
                </div>

            </div>
        </div>
    );
}

export default ManagerDashboard;