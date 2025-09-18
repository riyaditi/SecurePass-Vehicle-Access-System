from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import sqlite3
import os
from typing import List
from fastapi.middleware.cors import CORSMiddleware  # Import CORSMiddleware
import cv2  # Import OpenCV
from fastapi.responses import StreamingResponse, JSONResponse  # For structured error responses
import numpy as np
import uuid
from threading import Thread
from flask import Flask, jsonify, send_from_directory, request

# Ensure the "captured_images" directory exists
os.makedirs("captured_images", exist_ok=True)

# Initialize SQLite database for captured images
db_path = "captured_images.db"
conn = sqlite3.connect(db_path, check_same_thread=False)
cursor = conn.cursor()

# Create table for storing captured images
cursor.execute("""
CREATE TABLE IF NOT EXISTS captured_photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_path TEXT NOT NULL,
    status TEXT NOT NULL
)
""")
conn.commit()

# Ensure the SQLite database for user management exists
user_db_path = "user_management.db"
user_conn = sqlite3.connect(user_db_path, check_same_thread=False)
user_cursor = user_conn.cursor()

# Create tables for users
user_cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL
)
""")
user_conn.commit()

# Insert default admin user if not exists
user_cursor.execute("""
INSERT OR IGNORE INTO users (username, password, role)
VALUES ('Securepass_admin', 'admin123', 'admin')
""")
user_conn.commit()

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Allow requests from the frontend
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)

# Serve static files from the "captured_images" directory
app.mount("/captured_images", StaticFiles(directory="captured_images"), name="captured_images")

class Photo(BaseModel):
    id: int
    imagePath: str
    status: str  # Can be "pending", "authenticated", or "unknown"

class PhotoAction(BaseModel):
    photoId: int

class User(BaseModel):
    username: str
    password: str
    role: str

class LoginRequest(BaseModel):
    username: str
    password: str

# Global variable to manage the OpenCV video capture
video_capture = None

# Flask app for serving images
flask_app = Flask(__name__)
output_folder = "captured_images"
max_images = 10

@flask_app.route('/images', methods=['GET'])
def list_images():
    return jsonify([f for f in os.listdir(output_folder) if f.endswith('.jpg')])

@flask_app.route('/images/<filename>', methods=['GET'])
def get_image(filename):
    return send_from_directory(output_folder, filename)

@flask_app.route('/select', methods=['POST'])
def select_image():
    data = request.json
    selected_image = data.get('filename')
    if selected_image:
        src = os.path.join(output_folder, selected_image)
        dest = os.path.join(output_folder, "perfect_image.jpg")
        if os.path.exists(src):
            os.rename(src, dest)
            return jsonify({"message": f"Image '{selected_image}' annotated as perfect."})
        return jsonify({"error": "Selected image not found."}), 404
    return jsonify({"error": "No filename provided."}), 400

Thread(target=lambda: flask_app.run(port=5000, debug=False), daemon=True).start()

# Function to enforce image limit in the folder
def enforce_image_limit(folder, limit):
    images = sorted([f for f in os.listdir(folder) if f.endswith('.jpg')], key=lambda x: os.path.getctime(os.path.join(folder, x)))
    while len(images) > limit:
        os.remove(os.path.join(folder, images.pop(0)))

# Endpoint to start the camera and stream frames
@app.get("/start-camera/")
def start_camera():
    global video_capture
    if video_capture is None:
        video_capture = cv2.VideoCapture(0)  # Open the default camera
        if not video_capture.isOpened():
            raise HTTPException(status_code=500, detail="Failed to open camera")

    def generate_frames():
        while True:
            success, frame = video_capture.read()
            if not success:
                break

            # Save the frame to the captured_images folder
            unique_filename = f"frame_{uuid.uuid4().hex}.jpg"
            frame_path = os.path.join("captured_images", unique_filename)
            cv2.imwrite(frame_path, frame)

            # Insert the frame into the database
            cursor.execute("INSERT INTO captured_photos (image_path, status) VALUES (?, ?)", (frame_path, "pending"))
            conn.commit()

            # Encode the frame for streaming
            _, buffer = cv2.imencode('.jpg', frame)
            frame_bytes = buffer.tobytes()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

    return StreamingResponse(generate_frames(), media_type="multipart/x-mixed-replace; boundary=frame")

# Endpoint to stop the camera
@app.get("/stop-camera/")
def stop_camera():
    global video_capture
    if video_capture is not None:
        video_capture.release()
        video_capture = None
    return {"message": "Camera stopped successfully"}

@app.get("/open-camera/")
def open_camera():
    global video_capture
    if video_capture is None:
        video_capture = cv2.VideoCapture(0)  # Open the default camera
        if not video_capture.isOpened():
            raise HTTPException(status_code=500, detail="Failed to open camera")
    return {"message": "Camera opened successfully"}

@app.get("/close-camera/")
def close_camera():
    global video_capture
    if video_capture is not None:
        video_capture.release()
        video_capture = None
    return {"message": "Camera closed successfully"}

@app.get("/capture-frame/")
def capture_frame():
    global video_capture
    if video_capture is None or not video_capture.isOpened():
        raise HTTPException(status_code=400, detail="Camera is not active")

    success, frame = video_capture.read()
    if not success:
        raise HTTPException(status_code=500, detail="Failed to capture frame")

    # Save the captured frame
    frame_path = f"captured_images/frame_{uuid.uuid4().hex}.jpg"
    cv2.imwrite(frame_path, frame)

    return {"message": "Frame captured successfully", "framePath": frame_path}

# Endpoint to capture a photo from the camera
@app.post("/capture-photo/")
def capture_photo():
    global video_capture
    if video_capture is None or not video_capture.isOpened():
        raise HTTPException(status_code=400, detail="Camera is not active")

    success, frame = video_capture.read()
    if not success:
        raise HTTPException(status_code=500, detail="Failed to capture photo")

    # Save the captured frame
    image_path = "captured_images/captured_photo.jpg"
    cv2.imwrite(image_path, frame)

    # Insert photo into the database
    cursor.execute("INSERT INTO captured_photos (image_path, status) VALUES (?, ?)", (image_path, "pending"))
    conn.commit()
    photo_id = cursor.lastrowid

    return {"message": "Photo captured successfully!", "photo": {"id": photo_id, "imagePath": f"/{image_path}", "status": "pending"}}

# Endpoint to capture image and save it with OpenCV processing
@app.post("/capture-and-check/")
async def capture_and_check(file: UploadFile = File(...)):
    # Save the uploaded file temporarily
    temp_path = f"temp_{file.filename}"
    with open(temp_path, "wb") as buffer:
        buffer.write(await file.read())

    # Process the image using OpenCV
    try:
        image = cv2.imread(temp_path)
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")

        # Example OpenCV processing: Convert to grayscale
        processed_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Save the processed image
        image_path = f"captured_images/photo_{file.filename}"
        cv2.imwrite(image_path, processed_image)

        # Insert photo into the database
        cursor.execute("INSERT INTO captured_photos (image_path, status) VALUES (?, ?)", (image_path, "pending"))
        conn.commit()
        photo_id = cursor.lastrowid

        # Remove the temporary file
        os.remove(temp_path)

        return {"message": "Photo captured and processed successfully!", "photo": {"id": photo_id, "imagePath": f"/{image_path}", "status": "pending"}}
    except Exception as e:
        # Remove the temporary file in case of an error
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

# Endpoint to get all captured photos
@app.get("/get-captured-photos/", response_model=List[Photo])
def get_captured_photos():
    cursor.execute("SELECT id, image_path, status FROM captured_photos")
    photos = [{"id": row[0], "imagePath": f"/{row[1]}", "status": row[2]} for row in cursor.fetchall()]
    return photos

# Endpoint to authenticate a photo
@app.post("/authenticate-photo/")
def authenticate_photo(photo_action: PhotoAction):
    cursor.execute("UPDATE captured_photos SET status = ? WHERE id = ?", ("authenticated", photo_action.photoId))
    conn.commit()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"message": "Photo authenticated successfully!"}

# Endpoint to mark a photo as unknown
@app.post("/mark-photo-as-unknown/")
def mark_photo_as_unknown(photo_action: PhotoAction):
    cursor.execute("UPDATE captured_photos SET status = ? WHERE id = ?", ("unknown", photo_action.photoId))
    conn.commit()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"message": "Photo marked as unknown!"}

# Endpoint to register a new user
@app.post("/register/")
def register(user: User):
    if user.role == "admin":
        raise HTTPException(status_code=403, detail="Cannot register as admin.")
    try:
        user_cursor.execute("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", 
                            (user.username, user.password, user.role))
        user_conn.commit()
        return {"message": "User registered successfully!"}
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="Username already exists.")

# Endpoint to login a user
@app.post("/login/")
def login(request: LoginRequest):
    user_cursor.execute("SELECT role FROM users WHERE username = ? AND password = ?", 
                        (request.username, request.password))
    user = user_cursor.fetchone()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    if request.username == "Securepass_admin" and request.password == "admin123" and user[0] != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized access to admin profile.")
    return {"message": "Login successful!", "role": user[0]}

# Endpoint to accept an entry and remove the image
@app.post("/accept-entry/")
def accept_entry(photo_action: PhotoAction):
    cursor.execute("SELECT image_path FROM captured_photos WHERE id = ?", (photo_action.photoId,))
    photo = cursor.fetchone()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    image_path = photo[0]
    cursor.execute("DELETE FROM captured_photos WHERE id = ?", (photo_action.photoId,))
    conn.commit()

    # Remove the image file from the server
    if os.path.exists(image_path):
        os.remove(image_path)

    return {"message": "Entry accepted and photo removed successfully!"}

# Endpoint to decline an entry and remove the image
@app.post("/decline-entry/")
def decline_entry(photo_action: PhotoAction):
    cursor.execute("SELECT image_path FROM captured_photos WHERE id = ?", (photo_action.photoId,))
    photo = cursor.fetchone()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    image_path = photo[0]
    cursor.execute("DELETE FROM captured_photos WHERE id = ?", (photo_action.photoId,))
    conn.commit()

    # Remove the image file from the server
    if os.path.exists(image_path):
        os.remove(image_path)

    return {"message": "Entry declined and photo removed successfully!"}

# Endpoint to remove a photo
@app.post("/remove-photo/")
def remove_photo(photo_action: PhotoAction):
    cursor.execute("SELECT image_path FROM captured_photos WHERE id = ?", (photo_action.photoId,))
    photo = cursor.fetchone()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    image_path = photo[0]
    cursor.execute("DELETE FROM captured_photos WHERE id = ?", (photo_action.photoId,))
    conn.commit()

    # Remove the image file from the server
    if os.path.exists(image_path):
        os.remove(image_path)

    return {"message": "Photo removed successfully!"}

# Endpoint to start the camera using an Android phone's IP Webcam stream
@app.get("/start-phone-camera/")
def start_phone_camera(ip: str, port: int):
    """
    Start streaming from the phone's camera using the provided IP and port.
    """
    global video_capture
    if video_capture is not None and video_capture.isOpened():
        return {"message": "Phone camera is already running"}

    # Construct the video stream URL
    video_url = f"http://{ip}:{port}/video"
    video_capture = cv2.VideoCapture(video_url)

    if not video_capture.isOpened():
        video_capture = None  # Reset video_capture if connection fails
        raise HTTPException(status_code=500, detail=f"Failed to connect to phone camera at {video_url}")

    def generate_frames():
        while video_capture.isOpened():
            success, frame = video_capture.read()
            if not success:
                break

            # Save the frame to the captured_images folder
            unique_filename = f"frame_{uuid.uuid4().hex}.jpg"
            frame_path = os.path.join("captured_images", unique_filename)
            cv2.imwrite(frame_path, frame)

            # Insert the frame into the database
            cursor.execute("INSERT INTO captured_photos (image_path, status) VALUES (?, ?)", (frame_path, "pending"))
            conn.commit()

            # Encode the frame for streaming
            _, buffer = cv2.imencode('.jpg', frame)
            frame_bytes = buffer.tobytes()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

    return StreamingResponse(generate_frames(), media_type="multipart/x-mixed-replace; boundary=frame")

# Endpoint to stop the phone camera stream
@app.get("/stop-phone-camera/")
def stop_phone_camera():
    global video_capture
    if video_capture is not None:
        video_capture.release()
        video_capture = None
        return {"message": "Phone camera stopped successfully"}
    return {"message": "Phone camera is not running"}

# Endpoint to capture a frame from the phone camera stream
@app.get("/capture-phone-frame/")
def capture_phone_frame():
    global video_capture
    if video_capture is None or not video_capture.isOpened():
        raise HTTPException(status_code=400, detail="Phone camera is not active")

    success, frame = video_capture.read()
    if not success:
        raise HTTPException(status_code=500, detail="Failed to capture frame from phone camera")

    # Save the captured frame
    frame_path = f"captured_images/frame_{uuid.uuid4().hex}.jpg"
    cv2.imwrite(frame_path, frame)

    return {"message": "Frame captured successfully from phone camera", "framePath": frame_path}

# Endpoint to process a frame for license plate detection
@app.get("/process-phone-frame/")
def process_phone_frame():
    global video_capture
    if video_capture is None or not video_capture.isOpened():
        raise HTTPException(status_code=400, detail="Phone camera is not active")

    success, frame = video_capture.read()
    if not success:
        raise HTTPException(status_code=500, detail="Failed to capture frame from phone camera")

    # Example processing: Convert to grayscale
    processed_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    # Save the processed frame
    frame_path = f"captured_images/processed_frame_{uuid.uuid4().hex}.jpg"
    cv2.imwrite(frame_path, processed_frame)

    return {"message": "Frame processed successfully", "framePath": frame_path}

# Ensure proper cleanup of video_capture on application exit
@app.on_event("shutdown")
def shutdown_event():
    global video_capture
    if video_capture is not None:
        video_capture.release()
        video_capture = None

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)