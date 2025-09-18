import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminDashboard from "./pages/AdminDashboard";
import SecurityDashboard from "./pages/SecurityDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import ManageVehicles from "./pages/ManageVehicles";
import ManageParkingSlots from "./pages/ManageParkingSlots";
import ViewLogs from "./pages/ViewLogs";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import SecurityDetails from "./pages/SecurityDetails";
import { useState, useEffect } from "react";

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  // Function to update the currentUser state
  const updateCurrentUser = () => {
    const storedUser = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(storedUser);
  };

  useEffect(() => {
    updateCurrentUser(); // Load user on initial render
    window.addEventListener("storage", updateCurrentUser); // Listen for storage changes

    return () => {
      window.removeEventListener("storage", updateCurrentUser);
    };
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login onLogin={updateCurrentUser} />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/admin-dashboard"
          element={currentUser?.role === "admin" ? <AdminDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/security-dashboard"
          element={currentUser?.role === "security" ? <SecurityDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/manager-dashboard"
          element={currentUser?.role === "manager" ? <ManagerDashboard /> : <Navigate to="/login" />}
        />
        <Route path="/home" element={<Home />} />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route
          path="/manage-vehicles"
          element={currentUser?.role === "admin" ? <ManageVehicles /> : <Navigate to="/login" />}
        />
        <Route
          path="/manage-parking-slots"
          element={currentUser?.role === "admin" ? <ManageParkingSlots /> : <Navigate to="/login" />}
        />
        <Route
          path="/view-logs"
          element={currentUser?.role === "admin" ? <ViewLogs /> : <Navigate to="/login" />}
        />
        <Route
          path="/Profile"
          element={currentUser?.role === "admin" ? <Profile /> : <Navigate to="/login" />}
        />
        <Route
          path="/SecurityDetails"
          element={currentUser?.role === "admin" ? <SecurityDetails /> : <Navigate to="/login" />}
        />
      </Routes>
    </Router>
  );
}

export default App;
