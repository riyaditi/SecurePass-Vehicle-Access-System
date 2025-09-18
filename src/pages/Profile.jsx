import React from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();

  // Example admin details
  const adminDetails = {
    name: "SecurePass Admin", 
    email: "admin@gmail.com",
    role: "Administrator",
  };

  return (
    <div className="profile-page">
      <h1>Admin Profile</h1>
      <div className="profile-details">
        <p><strong>Name:</strong> {adminDetails.name}</p>
        <p><strong>Email:</strong> {adminDetails.email}</p>
        <p><strong>Role:</strong> {adminDetails.role}</p>
      </div>
      <button onClick={() => navigate(-1)} className="back-button">Back</button>
      <button onClick={() => navigate("/admin-dashboard")} className="back-button">Admin Dashboard</button>
    </div>
  );
};

export default Profile;
