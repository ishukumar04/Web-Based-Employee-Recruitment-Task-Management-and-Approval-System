import React, { useState, useEffect } from "react";
import "../ManagerDashboard.css";

function CheckProject() {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState({});

    const user =
        JSON.parse(localStorage.getItem("user")) || {};

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {

        try {

            const res = await fetch(
                "http://localhost:5000/api/projects/inbox",
                {
                    headers: {
                        Authorization: `Bearer ${user.token}`
                    }
                }
            );

            const data = await res.json();

            setProjects(data);

        } catch (error) {

            console.error(
                "Failed to fetch projects:",
                error
            );

        } finally {

            setLoading(false);
        }
    };

    const updateStatus = async (
        id,
        status
    ) => {

        try {

            const res = await fetch(
                `http://localhost:5000/api/projects/update/${id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${user.token}`
                    },

                    body: JSON.stringify({
                        status,
                        comment:
                            comment[id] || ""
                    })
                }
            );

            const data =
                await res.json();

            setProjects((prev) =>
                prev.map((p) =>
                    p._id === id
                        ? data.project
                        : p
                )
            );

        } catch (error) {

            console.error(
                "Failed to update project:",
                error
            );
        }
    };

    if (loading) {

        return (
            <div className="check-leave-container">
                Loading...
            </div>
        );
    }

    return (

        <div className="check-leave-container">

            <h1>Check Projects</h1>

            <table className="leave-requests-table">

                <thead>

                    <tr>

                        <th>From</th>

                        <th>Title</th>

                        <th>Description</th>

                        <th>File</th>

                        <th>Status</th>

                        <th>Comment</th>

                        <th>Action</th>

                    </tr>

                </thead>

                <tbody>

                    {projects.length === 0 ? (

                        <tr>

                            <td
                                colSpan="7"
                                style={{
                                    textAlign:
                                        "center",
                                    color:
                                        "#aaa"
                                }}
                            >
                                No projects received
                            </td>

                        </tr>

                    ) : (

                        projects.map(
                            (project) => (

                                <tr
                                    key={
                                        project._id
                                    }
                                >

                                    <td>
                                        {
                                            project
                                                .sentFrom
                                                ?.name ||
                                            project
                                                .sentFrom
                                                ?.Name
                                        }
                                        {" "}
                                        (
                                        {
                                            project
                                                .sentFrom
                                                ?.role ||
                                            project
                                                .sentFrom
                                                ?.Role
                                        }
                                        )
                                    </td>

                                    <td>
                                        {
                                            project.title
                                        }
                                    </td>

                                    <td>
                                        {
                                            project.description
                                        }
                                    </td>

                                    <td>

                                        {project.file && (

                                            <a
                                                href={`http://localhost:5000/${project.file}`}
                                                download
                                                className="re-upload-btn"
                                            >
                                                Download
                                            </a>

                                        )}

                                    </td>

                                    <td>

                                        <span
                                            className={`status-badge ${project.status}`}
                                        >
                                            {
                                                project.status
                                            }
                                        </span>

                                    </td>

                                    <td>

                                        {project.status ===
                                        "pending" ? (

                                            <input
                                                type="text"
                                                placeholder="Add comment"
                                                value={
                                                    comment[
                                                        project
                                                            ._id
                                                    ] ||
                                                    ""
                                                }
                                                onChange={(
                                                    e
                                                ) =>
                                                    setComment(
                                                        {
                                                            ...comment,
                                                            [project._id]:
                                                                e
                                                                    .target
                                                                    .value
                                                        }
                                                    )
                                                }
                                            />

                                        ) : (

                                            project.comment

                                        )}

                                    </td>

                                    <td>

                                        {project.status ===
                                            "pending" && (

                                            <>

                                                <button
                                                    onClick={() =>
                                                        updateStatus(
                                                            project._id,
                                                            "approved"
                                                        )
                                                    }
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        updateStatus(
                                                            project._id,
                                                            "rejected"
                                                        )
                                                    }
                                                >
                                                    Reject
                                                </button>

                                            </>

                                        )}

                                    </td>

                                </tr>

                            )
                        )

                    )}

                </tbody>

            </table>

        </div>
    );
}

export default CheckProject;