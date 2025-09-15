import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from 'axios';

export default function Dashboard() {
  const { user, token, logout } = useContext(AuthContext);

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:8000/api/logout', {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (err) {
      console.error('Logout failed', err);
    }
    logout();
  };

  return (
    <div>
      <h2>Welcome, {user?.name}</h2>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
