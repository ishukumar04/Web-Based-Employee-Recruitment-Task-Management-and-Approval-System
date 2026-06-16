import React, { useState } from "react";
import "../HRDashboard.css";

function NewEmployee() {

    const [formData, setFormData] = useState({
        Name: "",
        DOB: "",
        Email: "",
        Address: "",
        Salary: "",
        Role: "",
        EmployeeID: "",
        HRID: "",
        ManagerID: "",
        Password: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const user = JSON.parse(localStorage.getItem("user")) || {};

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("http://localhost:5000/api/users/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                setMessage("Employee registered successfully!");
                setFormData({
                    Name: "", DOB: "", Email: "", Address: "",
                    Salary: "", Role: "", EmployeeID: "", HRID: "",
                    ManagerID: "", CEOID: "", Password: ""
                });
            } else {
                setMessage(data.message || "Failed to register employee.");
            }

        } catch (error) {
            setMessage("Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="new-employee-container">
            <h2>New Employee Form</h2>

            {message && (
                <p className={message.includes("successfully") ? "msg-success" : "msg-error"}>
                    {message}
                </p>
            )}

            <form onSubmit={handleSubmit} className="new-employee-form">

                <label>Name</label>
                <input
                    type="text"
                    name="Name"
                    placeholder="Enter name"
                    value={formData.Name}
                    onChange={handleChange}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    name="Email"
                    placeholder="Enter email"
                    value={formData.Email}
                    onChange={handleChange}
                    required
                />

                <label>DOB</label>
                <input
                    type="date"
                    name="DOB"
                    value={formData.DOB}
                    onChange={handleChange}
                    required
                />

                <label>Address</label>
                <input
                    type="text"
                    name="Address"
                    placeholder="Enter address"
                    value={formData.Address}
                    onChange={handleChange}
                    required
                />

                <label>Salary</label>
                <input
                    type="number"
                    name="Salary"
                    placeholder="Enter salary"
                    value={formData.Salary}
                    onChange={handleChange}
                    required
                />

                <label>Role</label>
                <select
                    name="Role"
                    value={formData.Role}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Role</option>
                    <option value="Employee">Employee</option>
                    <option value="Manager">Manager</option>
                    <option value="HR">HR</option>
                </select>

                {/* Show ID field based on Role */}
                {formData.Role === "Employee" && (
                    <>
                        <label>Employee ID</label>
                        <input
                            type="text"
                            name="EmployeeID"
                            placeholder="Enter Employee ID"
                            value={formData.EmployeeID}
                            onChange={handleChange}
                            required
                        />
                    </>
                )}

                {formData.Role === "Manager" && (
                    <>
                        <label>Manager ID</label>
                        <input
                            type="text"
                            name="ManagerID"
                            placeholder="Enter Manager ID"
                            value={formData.ManagerID}
                            onChange={handleChange}
                            required
                        />
                    </>
                )}

                {formData.Role === "HR" && (
                    <>
                        <label>HR ID</label>
                        <input
                            type="text"
                            name="HRID"
                            placeholder="Enter HR ID"
                            value={formData.HRID}
                            onChange={handleChange}
                            required
                        />
                    </>
                )}


                <label>Password</label>
                <input
                    type="password"
                    name="Password"
                    placeholder="Enter password"
                    value={formData.Password}
                    onChange={handleChange}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Registering..." : "Submit"}
                </button>

            </form>
        </div>
    );
}

export default NewEmployee;