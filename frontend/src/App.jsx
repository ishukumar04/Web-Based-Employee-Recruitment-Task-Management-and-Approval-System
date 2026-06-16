import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";

import EmployeeDashboard from "./pages/EmployeeDashboard";

import HRDashboard from "./pages/HRDashboard";

import ManagerDashboard from "./pages/ManagerDashboard";


import UploadProject from "./EmployeePages/UploadProject";
import LeaveRequest from "./EmployeePages/LeaveRequest";
import CheckLeave from "./EmployeePages/CheckLeave";
import AdminDashboard from "./pages/AdminDashboard";
function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Login />}
                />

                <Route
                    path="/EmployeeDashboard"
                    element={<EmployeeDashboard />}
                />

                <Route
                    path="/HRDashboard"
                    element={<HRDashboard />}
                />

                <Route
                    path="/ManagerDashboard"
                    element={<ManagerDashboard />}
                />
                <Route
                    path="/UploadProject"
                    element={<UploadProject />}
                />

                <Route
                    path="/LeaveRequest"
                    element={<LeaveRequest />}
                />
                <Route 
                    path="/CheckLeave"
                    element={<CheckLeave />}
                />
                <Route path="/AdminDashboard" 
                    element={<AdminDashboard />} 
                />

    
            </Routes>
            

        </BrowserRouter>
    );
}

export default App;