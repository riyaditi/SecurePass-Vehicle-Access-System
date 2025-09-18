// src/pages/ManageVehicles.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ManageVehicles.css";

const ManageVehicles = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [newVehicle, setNewVehicle] = useState({ plateNumber: "", owner: "", type: "" });

  // Fetch vehicles from localStorage
  useEffect(() => {
    const storedVehicles = JSON.parse(localStorage.getItem("vehicles")) || [];
    setVehicles(storedVehicles);
  }, []);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewVehicle({ ...newVehicle, [name]: value });
  };

  // Add a new vehicle
  const handleAddVehicle = () => {
    if (!newVehicle.plateNumber || !newVehicle.owner || !newVehicle.type) {
      alert("Please fill all fields");
      return;
    }

    const updatedVehicles = [...vehicles, newVehicle];
    setVehicles(updatedVehicles);
    localStorage.setItem("vehicles", JSON.stringify(updatedVehicles));
    setNewVehicle({ plateNumber: "", owner: "", type: "" }); // Reset form
  };

  // Delete a vehicle
  const handleDeleteVehicle = (index) => {
    const updatedVehicles = vehicles.filter((_, i) => i !== index);
    setVehicles(updatedVehicles);
    localStorage.setItem("vehicles", JSON.stringify(updatedVehicles));
  };

  return (
    <div className="manage-vehicles">
      <h1>Manage Vehicles</h1>
      <button onClick={() => navigate("/admin-dashboard")} className="back-button">
        Back to Dashboard
      </button>

      <div className="add-vehicle-form">
        <h2>Add New Vehicle</h2>
        <input
          type="text"
          name="plateNumber"
          placeholder="Plate Number"
          value={newVehicle.plateNumber}
          onChange={handleInputChange}
        />
        <input
          type="text"
          name="owner"
          placeholder="Owner Name"
          value={newVehicle.owner}
          onChange={handleInputChange}
        />
        <input
          type="text"
          name="type"
          placeholder="Vehicle Type"
          value={newVehicle.type}
          onChange={handleInputChange}
        />
        <button onClick={handleAddVehicle}>Add Vehicle</button>
      </div>

      <div className="vehicle-list">
        <h2>Vehicle List</h2>
        {vehicles.map((vehicle, index) => (
          <div key={index} className="vehicle-item">
            <p>Plate Number: {vehicle.plateNumber}</p>
            <p>Owner: {vehicle.owner}</p>
            <p>Type: {vehicle.type}</p>
            <button onClick={() => handleDeleteVehicle(index)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageVehicles;