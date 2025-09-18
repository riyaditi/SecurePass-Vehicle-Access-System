// src/pages/ViewLogs.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ViewLogs.css";

const ViewLogs = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);

  // Fetch logs from localStorage
  useEffect(() => {
    const storedLogs = JSON.parse(localStorage.getItem("logs")) || [];
    setLogs(storedLogs);
  }, []);

  // Clear all logs
  const clearLogs = () => {
    localStorage.removeItem("logs");
    setLogs([]);
  };

  return (
    <div className="view-logs">
      <h1>View Logs</h1>
      <button onClick={() => navigate("/admin-dashboard")} className="back-button">
        Back to Dashboard
      </button>
      <br>
      </br>
      <br>
      
      </br>
      <button onClick={clearLogs} className="clear-button">
        Clear All Logs
      </button>

      <div className="logs-list">
        <h2>Entry/Exit Logs</h2>
        {logs.length === 0 ? (
          <p>No logs available.</p>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="log-item">
              <p>Vehicle: {log.vehicle}</p>
              <p>Slot: {log.slot}</p>
              <p>Action: {log.action}</p>
              <p>Timestamp: {log.timestamp}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ViewLogs;