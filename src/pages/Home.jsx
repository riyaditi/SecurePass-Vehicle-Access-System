import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('currentUser'));
  
    if (!storedUser) {
      navigate('/login');
    } else {
      setCurrentUser(storedUser);
    }
  }, [navigate]);

  // Prevent rendering if no user is found (avoids flicker)
  if (!currentUser) return null;

  return (
    <div>
      <h1>Welcome to the Vehicle Authentication System</h1>
      <p>
        Logged in as <strong>{currentUser.username}</strong> (Role: {currentUser.role})
      </p>
    </div>
  );
};

export default Home;
