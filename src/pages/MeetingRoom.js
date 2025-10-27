import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MeetingProvider } from '@videosdk.live/react-sdk';
import { Phone, MessageSquare, Copy, Check } from 'lucide-react';
import VideoCall from '../components/VideoCall';
import Chat from '../components/Chat';
import { getCurrentUser } from '../supabaseClient';

const MeetingRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [meetingId, setMeetingId] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    checkUserAndInitialize();
  }, []);

  const checkUserAndInitialize = async () => {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      navigate('/');
    } else {
      setUser(currentUser);
      // Use roomId directly as meetingId for simplicity
      setMeetingId(roomId);
    }
  };

  const createMeeting = async () => {
    // Create meeting using VideoSDK API
    const VIDEOSDK_TOKEN = process.env.REACT_APP_VIDEOSDK_TOKEN;
    const API_BASE_URL = 'https://api.videosdk.live';

    // Check if token exists
    if (!VIDEOSDK_TOKEN || VIDEOSDK_TOKEN === 'your_videosdk_token_here') {
      alert('⚠️ VideoSDK Token missing!\n\n1. Get token from https://app.videosdk.live\n2. Add to .env file\n3. Restart server');
      console.error('VideoSDK Token not configured');
      // Use room ID as meeting ID for now
      setMeetingId(roomId);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/v2/rooms`, {
        method: 'POST',
        headers: {
          authorization: VIDEOSDK_TOKEN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const { roomId: newMeetingId } = await response.json();
      console.log('Meeting created:', newMeetingId);
      setMeetingId(newMeetingId);
    } catch (error) {
      console.error('Error creating meeting:', error);
      console.log('Using room ID as meeting ID (fallback mode)');
      // Fallback: use room ID as meeting ID
      setMeetingId(roomId);
    }
  };

  const handleLeaveMeeting = () => {
    navigate('/dashboard');
  };

  const handleSendMessage = (text) => {
    const newMessage = {
      senderId: user.id,
      senderName: user.email.split('@')[0],
      text,
      timestamp: new Date().toISOString(),
    };
    setMessages([...messages, newMessage]);
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user || !meetingId) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Initializing meeting...</p>
        </div>
      </div>
    );
  }

  return (
    <MeetingProvider
      config={{
        meetingId,
        micEnabled: true,
        webcamEnabled: true,
        name: user.email.split('@')[0],
      }}
      token={process.env.REACT_APP_VIDEOSDK_TOKEN}
    >
      <div className="min-h-screen bg-gray-900 flex flex-col">
        {/* Header */}
        <header className="bg-gray-800 px-4 py-3 flex justify-between items-center shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-white font-semibold flex items-center gap-2">
                Room: {roomId}
                <button
                  onClick={copyRoomId}
                  className="text-indigo-400 hover:text-indigo-300 transition"
                  title="Copy Room ID"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </h2>
              <p className="text-gray-400 text-sm">Meeting ID: {meetingId}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowChat(!showChat)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition transform hover:scale-105 ${
                showChat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span className="hidden sm:inline">Chat</span>
              {messages.length > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {messages.length}
                </span>
              )}
            </button>

            <button
              onClick={handleLeaveMeeting}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition transform hover:scale-105"
            >
              <Phone className="w-5 h-5 rotate-135" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex relative overflow-hidden">
          {/* Video Area */}
          <div
            className={`flex-1 transition-all duration-300 ${
              showChat ? 'mr-80' : ''
            }`}
          >
            <VideoCall meetingId={meetingId} onMeetingLeave={handleLeaveMeeting} />
          </div>

          {/* Chat Sidebar */}
          {showChat && (
            <div className="absolute right-0 top-0 bottom-0 w-80 p-4 bg-gray-900 shadow-2xl animate-slide-in-right">
              <Chat
                messages={messages}
                onSendMessage={handleSendMessage}
                currentUser={user}
              />
            </div>
          )}
        </div>
      </div>
    </MeetingProvider>
  );
};

export default MeetingRoom;