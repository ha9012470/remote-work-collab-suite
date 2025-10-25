import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut, getCurrentUser } from '../supabaseClient';
import './Dashboard.css';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [roomCode, setRoomCode] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      navigate('/');
    } else {
      setUser(currentUser);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleStartMeeting = () => {
    const newRoomId = 'room-' + Math.random().toString(36).substr(2, 9);
    navigate(`/meeting/${newRoomId}`);
  };

  const handleJoinMeeting = () => {
    if (roomCode.trim()) {
      navigate(`/meeting/${roomCode.trim()}`);
      setShowJoinModal(false);
      setRoomCode('');
    }
  };

  if (!user) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Navbar */}
      <nav className="dashboard-nav">
        <div className="nav-content">
          <div className="nav-left">
            <div className="logo-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" 
                />
              </svg>
            </div>
            <h1 className="logo-text">CollabSuite</h1>
          </div>
          <div className="nav-right">
            <span className="user-email">{user.email}</span>
            <button onClick={handleLogout} className="logout-btn">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="dashboard-main">
        <div className="dashboard-header">
          <h2 className="dashboard-title">Welcome to Your Workspace</h2>
          <p className="dashboard-subtitle">Start collaborating with your team in real-time</p>
        </div>

        <div className="cards-grid">
          {/* Start Meeting Card */}
          <div onClick={handleStartMeeting} className="dashboard-card start-card">
            <div className="card-icon start-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" 
                />
              </svg>
            </div>
            <h3 className="card-title">Start Meeting</h3>
            <p className="card-desc">Create a new meeting room and invite participants</p>
          </div>

          {/* Join Meeting Card */}
          <div onClick={() => setShowJoinModal(true)} className="dashboard-card join-card">
            <div className="card-icon join-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" 
                />
              </svg>
            </div>
            <h3 className="card-title">Join Meeting</h3>
            <p className="card-desc">Enter a room code to join an existing meeting</p>
          </div>
        </div>
      </div>

      {/* Join Meeting Modal */}
      {showJoinModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Join Meeting</h3>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              placeholder="Enter room code"
              className="modal-input"
              onKeyPress={(e) => e.key === 'Enter' && handleJoinMeeting()}
            />
            <div className="modal-buttons">
              <button onClick={handleJoinMeeting} className="modal-btn join-btn">
                Join
              </button>
              <button
                onClick={() => {
                  setShowJoinModal(false);
                  setRoomCode('');
                }}
                className="modal-btn cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;