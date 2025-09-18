// src/pages/SecurityDashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./SecurityDashboard.css";

const SecurityDashboard = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [plateNumber, setPlateNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isCameraVisible, setIsCameraVisible] = useState(false);

  // Fetch vehicles and current user from localStorage
  useEffect(() => {
    const storedVehicles = JSON.parse(localStorage.getItem("vehicles")) || [];
    setVehicles(storedVehicles);

    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  // Handle plate number input change
  const handlePlateNumberChange = (e) => {
    setPlateNumber(e.target.value);
  };

  // Check if the vehicle is authorized
  const checkAuthorization = () => {
    const vehicle = vehicles.find((v) => v.plateNumber === plateNumber);
    if (vehicle) {
      setMessage("Authorized Vehicle");
      setIsAuthorized(true);
    } else {
      setMessage("Unauthorized Vehicle");
      setIsAuthorized(false);
    }
  };

  // Log entry or exit
  const logAction = (action) => {
    if (!plateNumber) {
      alert("Please enter a plate number");
      return;
    }

    const timestamp = new Date().toLocaleString();
    const log = {
      vehicle: plateNumber,
      action: action,
      timestamp: timestamp,
      securityName: currentUser?.username || "Unknown",
    };

    // Save log to localStorage
    const storedLogs = JSON.parse(localStorage.getItem("logs")) || [];
    storedLogs.push(log);
    localStorage.setItem("logs", JSON.stringify(storedLogs));

    setMessage(`${action} logged for ${plateNumber} at ${timestamp}`);
    setPlateNumber(""); // Reset input
    setIsAuthorized(false); // Reset authorization
  };

  const handleOpenCamera = async () => {
    try {
      const response = await axios.get("http://localhost:8000/open-camera/");
      console.log("Camera opened successfully:", response.data);

      // Open OpenCV window
      const cameraStream = new EventSource("http://localhost:8000/start-camera/");
      cameraStream.onmessage = (event) => {
        const img = document.createElement("img");
        img.src = `data:image/jpeg;base64,${event.data}`;
        const cameraContainer = document.getElementById("camera-container");
        cameraContainer.innerHTML = ""; // Clear previous frames
        cameraContainer.appendChild(img);
      };

      setIsCameraVisible(true);
    } catch (error) {
      console.error("Error opening camera:", error);
    }
  };

  const handleCloseCamera = () => {
    setIsCameraVisible(false);
  };

  const handleUploadImage = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("http://localhost:8000/capture-and-check/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log("Image uploaded successfully:", response.data);
      setMessage("Image uploaded and processed successfully!");
    } catch (error) {
      console.error("Error uploading image:", error);
      setMessage("Failed to upload image.");
    }
  };

  // Handle logout and log the logout timestamp
  const handleLogout = () => {
    const logoutTime = new Date().toISOString();
    const storedLogs = JSON.parse(localStorage.getItem("securityLogs")) || [];
    const updatedLogs = storedLogs.map((log) => {
      if (log.securityName === currentUser?.username && !log.logoutTime) {
        return { ...log, logoutTime };
      }
      return log;
    });
    localStorage.setItem("securityLogs", JSON.stringify(updatedLogs));
    navigate("/login");
  };

  return (
    <div className="security-dashboard">
      <h1>Security Dashboard</h1>
      {currentUser && <p>Welcome, {currentUser.username}</p>}
      <button onClick={handleLogout} className="logout-button">Logout</button>

      <div className="vehicle-check">
        <h2>Vehicle Authentication</h2>
        <input
          type="text"
          placeholder="Enter Plate Number"
          value={plateNumber}
          onChange={handlePlateNumberChange}
        />
        <button onClick={checkAuthorization}>Check Authorization</button>
        <p className={isAuthorized ? "authorized" : "unauthorized"}>{message}</p>
      </div>

      <div className="log-actions">
        <h2>Log Entry/Exit</h2>
        <button onClick={() => logAction("Entry")} className="Entry">Log Entry</button>
        <button onClick={() => logAction("Exit")}>Log Exit</button>
      </div>

      <div className="camera-access">
        <h2>Camera Access</h2>
        <button onClick={isCameraVisible ? handleCloseCamera : handleOpenCamera}>
          {isCameraVisible ? "Close Camera" : "Open Camera"}
        </button>
        {isCameraVisible && (
          <div id="camera-container" style={{ marginTop: "20px" }}>
            <p>Camera is active. Streaming frames below:</p>
          </div>
        )}
        <div>
          <h3>Upload Image from Gallery</h3>
          <input type="file" accept="image/*" onChange={handleUploadImage} />
        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;