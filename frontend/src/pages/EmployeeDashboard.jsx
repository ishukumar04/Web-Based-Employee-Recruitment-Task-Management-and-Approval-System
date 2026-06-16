import React, { useState } from "react";
import UploadProject from "../EmployeePages/UploadProject";
import LeaveRequest from "../EmployeePages/LeaveRequest";
import Status from "../EmployeePages/Status";
import "../EmployeeDashboard.css";
function EmployeeDashboard() {

    const [activePage, setActivePage] = useState("home");

    const user = JSON.parse(
        localStorage.getItem("user")
    ) || {};

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <h1>Employee Dashboard</h1>
            </header>

            <div className="group">

                {/* LEFT MENU */}
                <div className="links">

                    <h2 onClick={() => setActivePage("home")}>
                        Home
                    </h2>

                    <h2 onClick={() => setActivePage("upload")}>
                        Upload Project
                    </h2>

                    <h2 onClick={() => setActivePage("leave")}>
                        Request Leave
                    </h2>

                    <h2 onClick={() => setActivePage("status")}>
                        Project Status
                    </h2>
            
                    

                </div>

                {/* CENTER CONTENT */}
                <div className="profile">

                    {activePage === "home" && (
                        <>
                            <h2>Name: {user.Name || "N/A"}</h2>

                            <h2>
                                DOB:
                                {" "}
                                {user.DOB
                                    ? new Date(user.DOB).toLocaleDateString()
                                    : "N/A"}
                            </h2>

                            <h2>Role: {user.Role || "N/A"}</h2>

                            <h2>Email: {user.Email || "N/A"}</h2>

                            <h2>Address: {user.Address || "N/A"}</h2>

                            <h2>
                                Join Date:
                                {" "}
                                {user.JoinDate
                                    ? new Date(user.JoinDate).toLocaleDateString()
                                    : "N/A"}
                            </h2>

                            <h2>Salary: {user.Salary || "N/A"}</h2>
                        </>
                    )}

                    {activePage === "upload" && <UploadProject />}

                    {activePage === "leave" && <LeaveRequest />}

                    {activePage === "status" && <Status />}

                </div>

                {/* RIGHT PROFILE IMAGE */}
                <div className="profile-image-card">

                    <img
                        src={`/assets/${user.EmployeeID}.png`}
                        alt="Profile"
                        width="150"
                        height="150"
                        className="profile-image"
                        onError={(e) => {
                            e.target.src = "/assets/default.png";
                        }}
                    />

                    <h2>
                        Employee ID: {user.EmployeeID || "N/A"}
                    </h2>

                </div>

            </div>

        </div>
    );
}

export default EmployeeDashboard;