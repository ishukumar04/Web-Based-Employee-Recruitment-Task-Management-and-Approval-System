import React, { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import "../EmployeeDashboard.css";

function UploadProject() {

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const [sendTo, setSendTo] = useState("");
    const [recipients, setRecipients] = useState([]);
    const [loading, setLoading] = useState(false);

    const user = JSON.parse(localStorage.getItem("user")) || {};

    useEffect(() => {
        fetchRecipients();
    }, []);

    const fetchRecipients = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/users/recipients", {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            setRecipients(data);
        } catch (error) {
            console.error("Failed to fetch recipients:", error);
        }
    };

    const getRoute = () => {
        if (user.Role === 'Employee') return 'http://localhost:5000/api/projects/create';
        if (user.Role === 'Manager') return 'http://localhost:5000/api/projects/forward';
        if (user.Role === 'HR') return 'http://localhost:5000/api/projects/hr-forward';
    };

    const getPlaceholder = () => {
        if (user.Role === 'Employee') return 'Select HR / Manager';
        if (user.Role === 'Manager') return 'Select HR / CEO';
        if (user.Role === 'HR') return 'Select Employee / Manager';
        return 'Select Recipient';
    };

    const getID = (m) => {
        if (m.Role === 'Manager') return m.ManagerID;
        if (m.Role === 'HR') return m.HRID;
        if (m.Role === 'CEO') return m.CEOID;
        return m.EmployeeID;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('file', file);
        formData.append('sendTo', sendTo);

        try {
            const res = await fetch(getRoute(), {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${user.token}`
                },
                body: formData
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Uploaded successfully!');
                setTitle("");
                setDescription("");
                setFile(null);
                setSendTo("");
                document.getElementById('zip-upload').value = '';
            } else {
                toast.error(data.message || 'Failed to upload project.');
            }

        } catch (error) {
            toast.error('Server error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-project-container">
            <h1>Upload Project</h1>

            <form onSubmit={handleSubmit} className="upload-form">

                <label>Title</label>
                <input
                    type="text"
                    placeholder="Enter project title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <label>Description</label>
                <input
                    type="text"
                    placeholder="Enter project description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                />

                <label htmlFor="zip-upload">Upload File</label>
                <input
                    type="file"
                    id="zip-upload"
                    accept=".zip"
                    onChange={(e) => setFile(e.target.files[0])}
                    required
                />

                <label>Send To</label>
                <select
                    value={sendTo}
                    onChange={(e) => setSendTo(e.target.value)}
                    required
                >
                    <option value="">{getPlaceholder()}</option>
                    {recipients.map((m) => (
                        <option key={m._id} value={m._id}>
                            {getID(m)} — {m.Name} ({m.Role})
                        </option>
                    ))}
                </select>

                <Toaster position="top-right" />

                <button type="submit" disabled={loading}>
                    {loading ? "Uploading..." : "Submit"}
                </button>

            </form>
        </div>
    );
}

export default UploadProject;