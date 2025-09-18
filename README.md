# SecurePass Vehicle Access Management System

SecurePass is a web-based application designed to manage vehicle access in a secure and efficient manner. It provides role-based access for administrators, security personnel, and managers, enabling them to perform specific tasks such as managing vehicles, parking slots, and logs.

## Features

- **Role-Based Access Control**:
  - Admin: Manage vehicles, parking slots, view logs, and security details.
  - Security: Authenticate vehicles, log entries/exits, and access camera features.
  - Manager: View captured photos and manage parking-related activities.

- **Vehicle Management**:
  - Add, delete, and view vehicles.
  - Log vehicle entry and exit actions.

- **Parking Slot Management**:
  - Add, delete, and toggle the status of parking slots (available/occupied).

- **Camera Integration**:
  - Open and close the camera for real-time vehicle capture.
  - Upload images for processing and authentication.
  - Use a phone's web camera for capturing photos.

- **Logs and Reports**:
  - View and clear logs for vehicle entries/exits and security activities.

- **User Management**:
  - Register and log in with role-based access.
  - Admin profile management.

## Tech Stack

- **Frontend**: React, React Router, Axios, Formik, Yup
- **Backend**: FastAPI, SQLite, OpenCV
- **Styling**: CSS with responsive design
- **Build Tool**: Vite

## Folder Structure

```
src/
├── components/       # Reusable components like Login and Register
│   ├── Login.jsx
│   ├── Login.css
│   ├── Register.jsx
│   ├── Register.css
├── pages/            # Role-specific pages (AdminDashboard, SecurityDashboard, etc.)
│   ├── AdminDashboard.jsx
│   ├── AdminDashboard.css
│   ├── Home.jsx
│   ├── ManageParkingSlots.jsx
│   ├── ManageParkingSlots.css
│   ├── ManageVehicles.jsx
│   ├── ManageVehicles.css
│   ├── ManagerDashboard.jsx
│   ├── ManagerDashboard.css
│   ├── Profile.jsx
│   ├── Profile.css
│   ├── SecurityDashboard.jsx
│   ├── SecurityDashboard.css
│   ├── SecurityDetails.jsx
│   ├── SecurityDetails.css
│   ├── ViewLogs.jsx
│   ├── ViewLogs.css
├── backend/          # FastAPI backend with endpoints for user and photo management
│   ├── main.py
│   ├── requirements.txt
├── App.jsx           # Main application entry point
├── main.jsx          # React DOM rendering
├── index.css         # Global styles
```
## Setup Instructions

### Prerequisites

- Node.js and npm installed
- Python 3.8+ installed
- SQLite installed (optional, included with Python)

### Frontend Setup

1. Navigate to the project directory:
   ```bash
   cd SecurePass-Vechile-Access-System
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open the application in your browser at `http://localhost:5173`.

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd src/backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   OR

   ```PYTHON MAIN.PY ```

4. Access the API documentation at `http://localhost:8000/docs`.

### Using Phone's Web Camera

1. **Install IP Webcam App**:
   - Download and install the [IP Webcam](https://play.google.com/store/apps/details?id=com.pas.webcam) app on your Android phone.

2. **Start the Camera Stream**:
   - Open the IP Webcam app and start the server. Note the IP address and port displayed on the app (e.g., `192.168.1.100:8080`).

3. **Start Streaming in the Backend**:
   - Use the `/start-phone-camera/` endpoint to start streaming from the phone's camera. Replace `<IP>` and `<PORT>` with the values from the app:
     ```bash
     curl "http://localhost:8000/start-phone-camera/?ip=<IP>&port=<PORT>"
     ```

4. **Capture a Frame**:
   - Use the `/capture-phone-frame/` endpoint to capture a frame from the phone's camera:
     ```bash
     curl "http://localhost:8000/capture-phone-frame/"
     ```

5. **Stop the Camera Stream**:
   - Use the `/stop-phone-camera/` endpoint to stop the phone camera stream:
     ```bash
     curl "http://localhost:8000/stop-phone-camera/"
     ```

### Environment Variables

- Ensure the frontend and backend are running on the same machine or configure CORS in the backend (`main.py`).

## Usage

1. **Admin**:
   - Log in with admin credentials (`Securepass_admin` / `admin123`).
   - Manage vehicles, parking slots, and view logs.

2. **Security**:
   - Log in with security credentials.
   - Authenticate vehicles, log actions, and use camera features.

3. **Manager**:
   - Log in with manager credentials.
   - View captured photos and manage parking-related activities.

## API Endpoints

- **User Management**:
  - `POST /register/`: Register a new user.
  - `POST /login/`: Log in a user.

- **Photo Management**:
  - `GET /get-captured-photos/`: Fetch all captured photos.
  - `POST /capture-and-check/`: Upload and process an image.

- **Camera Control**:
  - `GET /start-camera/`: Start the camera.
  - `GET /stop-camera/`: Stop the camera.
  - `GET /start-phone-camera/`: Start streaming from the phone's camera.
  - `GET /capture-phone-frame/`: Capture a frame from the phone's camera.
  - `GET /stop-phone-camera/`: Stop the phone camera stream.

## License

This project is licensed under the MIT License.

## Acknowledgments

- [React](https://reactjs.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [OpenCV](https://opencv.org/)
