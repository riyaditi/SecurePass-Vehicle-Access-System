import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './ManagerDashboard.css'; // Ensure the CSS file is imported

const ManagerDashboard = () => {
    const [capturedPhotos, setCapturedPhotos] = useState([]);

    // Fetch captured photos from the backend
    useEffect(() => {
        const fetchCapturedPhotos = async () => {
            try {
                const response = await axios.get('http://localhost:8000/get-captured-photos/');
                setCapturedPhotos(response.data); // Backend returns the list directly
            } catch (error) {
                console.error('Error fetching captured photos:', error);
            }
        };

        fetchCapturedPhotos();
    }, []);

    // Update logs in localStorage
    const updateLogs = (vehicle, slot, action, status) => {
        const logs = JSON.parse(localStorage.getItem("logs")) || [];
        const newLog = {
            vehicle,
            slot,
            action,
            status,
            timestamp: new Date().toISOString(),
        };
        localStorage.setItem("logs", JSON.stringify([...logs, newLog]));
    };

    // Handle authentication of a photo
    const handleAuthenticate = async (photoId) => {
        try {
            await axios.post('http://localhost:8000/authenticate-photo/', { photoId });
            alert('Photo authenticated successfully!');
            // Refresh the list of photos
            const response = await axios.get('http://localhost:8000/get-captured-photos/');
            setCapturedPhotos(response.data); // Update with the correct response
        } catch (error) {
            console.error('Error authenticating photo:', error);
        }
    };

    // Handle marking a photo as unknown
    const handleMarkAsUnknown = async (photoId) => {
        try {
            await axios.post('http://localhost:8000/mark-photo-as-unknown/', { photoId });
            alert('Photo marked as unknown!');
            // Refresh the list of photos
            const response = await axios.get('http://localhost:8000/get-captured-photos/');
            setCapturedPhotos(response.data); // Update with the correct response
        } catch (error) {
            console.error('Error marking photo as unknown:', error);
        }
    };

    // Handle accepting the entry of a photo
    const handleAcceptEntry = async (photoId, vehicle, slot) => {
        try {
            await axios.post('http://localhost:8000/authenticate-photo/', { photoId });
            alert('Entry accepted successfully!');
            // Remove the photo from the list
            setCapturedPhotos((prevPhotos) => prevPhotos.filter(photo => photo.id !== photoId));
            // Update logs
            updateLogs(vehicle, slot, "Entry", "Accepted");
        } catch (error) {
            console.error('Error accepting entry:', error);
        }
    };

    // Handle declining the entry of a photo
    const handleDeclineEntry = async (photoId, vehicle, slot) => {
        try {
            await axios.post('http://localhost:8000/mark-photo-as-unknown/', { photoId });
            alert('Entry declined successfully!');
            // Remove the photo from the list
            setCapturedPhotos((prevPhotos) => prevPhotos.filter(photo => photo.id !== photoId));
            // Update logs
            updateLogs(vehicle, slot, "Entry", "Declined");
        } catch (error) {
            console.error('Error declining entry:', error);
        }
    };

    // Handle removing a photo
    const handleRemovePhoto = async (photoId) => {
        try {
            const response = await axios.post('http://localhost:8000/remove-photo/', { photoId });
            alert(response.data.message); // Use the message from the backend response
            // Remove the photo from the list
            setCapturedPhotos((prevPhotos) => prevPhotos.filter(photo => photo.id !== photoId));
        } catch (error) {
            console.error('Error removing photo:', error);
        }
    };

    return (
        <div className="manager-dashboard">
            <h1>User Dashboard</h1>
            <div className="photo-list">
                {capturedPhotos.map((photo) => (
                    <div key={photo.id} className="photo-item">
                        {/* Ensure the image path is correctly used */}
                        <img src={`http://localhost:8000${photo.imagePath}`} alt="Captured Vehicle" />
                        <div className="photo-actions">
                            <button onClick={() => handleAuthenticate(photo.id)}>Authenticate</button>
                            <button onClick={() => handleMarkAsUnknown(photo.id)}>Mark as Unknown</button>
                            <button onClick={() => handleAcceptEntry(photo.id, photo.vehicle, photo.slot)}>Accept Entry</button>
                            <button onClick={() => handleDeclineEntry(photo.id, photo.vehicle, photo.slot)}>Decline Entry</button>
                            <button onClick={() => handleRemovePhoto(photo.id)}>Remove</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ManagerDashboard;