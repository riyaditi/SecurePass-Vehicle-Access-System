import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [parkingSlots, setParkingSlots] = useState([]);
  const [logs, setLogs] = useState([]);

  // Fetch data from localStorage on component mount
  useEffect(() => {
    const storedVehicles = JSON.parse(localStorage.getItem("vehicles")) || [];
    const storedParkingSlots = JSON.parse(localStorage.getItem("parkingSlots")) || [];
    const storedLogs = JSON.parse(localStorage.getItem("logs")) || [];

    setVehicles(storedVehicles);
    setParkingSlots(storedParkingSlots);
    setLogs(storedLogs);
  }, []);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <div className="admin-dashboard">
      {/* Navigation Bar */}
      <nav className="admin-nav">
        <ul>
          <li onClick={() => navigate("/Profile")}>Profile</li>
          {/* <li onClick={() => navigate("/manage-vehicles")}>Manage Vehicles</li>
          <li onClick={() => navigate("/manage-parking-slots")}>Manage Parking Slots</li> */}
          <li onClick={() => navigate("/SecurityDetails")}>Security Details</li>
          <li onClick={() => navigate("/view-logs")}>View Logs</li>
        </ul>
      </nav>

      <h1>Admin Dashboard</h1>
      
      <div className="dashboard-content">
        <p>Welcome, Admin! Here you can manage vehicles, parking slots, and view logs.</p>
        <div className="features">
          {/* <button onClick={() => navigate("/manage-vehicles")}>Manage Vehicles</button>
          <button onClick={() => navigate("/manage-parking-slots")}>Manage Parking Slots</button> */}
          <button onClick={() => navigate("/view-logs")}>View Logs</button>
        </div>

        {/* Display quick stats */}
        <div className="quick-stats">
          <h2>Quick Stats</h2>
          <p>Total Vehicles: {vehicles.length}</p>
          <p>Total Parking Slots: {parkingSlots.length}</p>
          <p>Total Logs: {logs.length}</p>
        </div>
      </div>
      <button onClick={handleLogout} className="logout-button">
        Logout
      </button>
    </div>
  );
};

export default AdminDashboard;
