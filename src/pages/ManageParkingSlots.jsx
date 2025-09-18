// src/pages/ManageParkingSlots.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ManageParkingSlots.css";

const ManageParkingSlots = () => {
  const navigate = useNavigate();
  const [parkingSlots, setParkingSlots] = useState([]);
  const [newSlot, setNewSlot] = useState({ slotNumber: "", status: "available" });

  // Fetch parking slots from localStorage
  useEffect(() => {
    const storedSlots = JSON.parse(localStorage.getItem("parkingSlots")) || [];
    setParkingSlots(storedSlots);
  }, []);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewSlot({ ...newSlot, [name]: value });
  };

  // Add a new parking slot
  const handleAddSlot = () => {
    if (!newSlot.slotNumber) {
      alert("Please enter a slot number");
      return;
    }

    const updatedSlots = [...parkingSlots, newSlot];
    setParkingSlots(updatedSlots);
    localStorage.setItem("parkingSlots", JSON.stringify(updatedSlots));
    setNewSlot({ slotNumber: "", status: "available" }); // Reset form
  };

  // Delete a parking slot
  const handleDeleteSlot = (index) => {
    const updatedSlots = parkingSlots.filter((_, i) => i !== index);
    setParkingSlots(updatedSlots);
    localStorage.setItem("parkingSlots", JSON.stringify(updatedSlots));
  };

  // Toggle slot status (available/occupied)
  const handleToggleStatus = (index) => {
    const updatedSlots = [...parkingSlots];
    updatedSlots[index].status =
      updatedSlots[index].status === "available" ? "occupied" : "available";
    setParkingSlots(updatedSlots);
    localStorage.setItem("parkingSlots", JSON.stringify(updatedSlots));
  };

  return (
    <div className="manage-parking-slots">
      <h1>Manage Parking Slots</h1>
      <button onClick={() => navigate("/admin-dashboard")} className="back-button">
        Back to Dashboard
      </button>

      <div className="add-slot-form">
        <h2>Add New Parking Slot</h2>
        <input
          type="text"
          name="slotNumber"
          placeholder="Slot Number"
          value={newSlot.slotNumber}
          onChange={handleInputChange}
        />
        <button onClick={handleAddSlot}>Add Slot</button>
      </div>

      <div className="slot-list">
        <h2>Parking Slot List</h2>
        {parkingSlots.map((slot, index) => (
          <div key={index} className="slot-item">
            <p>Slot Number: {slot.slotNumber}</p>
            <p>Status: {slot.status}</p>
            <button onClick={() => handleToggleStatus(index)}>
              Toggle Status
            </button>
            <button onClick={() => handleDeleteSlot(index)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageParkingSlots;