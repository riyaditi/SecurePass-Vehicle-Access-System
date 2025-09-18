import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SecurityDetails.css";

const SecurityDetails = () => {
  const navigate = useNavigate();
  const [securityLogs, setSecurityLogs] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Fetch security logs and current user from localStorage
  useEffect(() => {
    const storedLogs = JSON.parse(localStorage.getItem("securityLogs")) || [];
    setSecurityLogs(storedLogs);

    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  // Delete a log entry
  const deleteLog = (index) => {
    const updatedLogs = [...securityLogs];
    updatedLogs.splice(index, 1);
    setSecurityLogs(updatedLogs);
    localStorage.setItem("securityLogs", JSON.stringify(updatedLogs));
  };

  return (
    <div className="security-details-page">
      <h1>Security Details</h1>
      {currentUser && <p>Logged in as: {currentUser.username}</p>}
      <div className="security-logs">
        {securityLogs.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Timestamp</th>
                <th>Security Name</th>
                <th>Action</th>
                <th>Logout Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {securityLogs.map((log, index) => (
                <tr key={index}>
                  <td>{new Date(log.timestamp).toLocaleDateString()}</td>
                  <td>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{log.securityName || "N/A"}</td>
                  <td>{log.action}</td>
                  <td>
                    {log.logoutTime
                      ? new Date(log.logoutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : "N/A"}
                  </td>
                  <td>
                    <button onClick={() => deleteLog(index)} className="delete-button">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No security logs available.</p>
        )}
      </div>
      <button onClick={() => navigate(-1)} className="back-button">Back</button>
      <button onClick={() => navigate("/admin-dashboard")} className="back-button">Admin Dashboard</button>
    </div>
  );
};

export default SecurityDetails;
