import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../login.css";

function Login() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        UserID: "",
        Password: ""
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post(
                "http://localhost:5000/api/users/login",
                formData
            );

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data));

            if (data.Role === "Employee") navigate("/EmployeeDashboard");
            else if (data.Role === "Manager") navigate("/ManagerDashboard");
            else if (data.Role === "HR") navigate("/HRDashboard");
            else if (data.Role === "CEO") navigate("/CEODashboard");
            else if (data.Role === "Admin") navigate("/AdminDashboard");

        } catch (error) {
            alert(error?.response?.data?.message || "Login Failed");
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Welcome Back</h1>
                <p className="login-subtitle">Sign in to your account</p>

                <form onSubmit={handleSubmit} className="login-form">

                    <div className="login-field">
                        <label>User ID</label>
                        <input
                            type="text"
                            name="UserID"
                            placeholder="Enter your ID"
                            value={formData.UserID}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="login-field">
                        <label>Password</label>
                        <input
                            type="password"
                            name="Password"
                            placeholder="Enter your password"
                            value={formData.Password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="login-btn">
                        Login
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Login;