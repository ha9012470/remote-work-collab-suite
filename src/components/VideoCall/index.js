import React, { useEffect, useRef } from 'react';
import { useMeeting, useParticipant } from '@videosdk.live/react-sdk';
import { Mic, MicOff, Camera, CameraOff } from 'lucide-react';

// Participant View Component
const ParticipantView = ({ participantId }) => {
  const micRef = useRef(null);
  const webcamRef = useRef(null);
  const { webcamStream, micStream, webcamOn, micOn, isLocal, displayName } =
    useParticipant(participantId);

  useEffect(() => {
    if (webcamRef && webcamOn && webcamStream) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(webcamStream.track);
      webcamRef.current.srcObject = mediaStream;
      webcamRef.current
        .play()
        .catch((error) => console.error('videoElem.current.play() failed', error));
    }
  }, [webcamStream, webcamOn]);

  useEffect(() => {
    if (micRef.current) {
      if (micOn && micStream) {
        const mediaStream = new MediaStream();
        mediaStream.addTrack(micStream.track);
        micRef.current.srcObject = mediaStream;
        micRef.current
          .play()
          .catch((error) => console.error('micElem.current.play() failed', error));
      } else {
        micRef.current.srcObject = null;
      }
    }
  }, [micStream, micOn]);

  return (
    <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video">
      <audio ref={micRef} autoPlay muted={isLocal} />
      {webcamOn ? (
        <video
          ref={webcamRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white text-3xl font-bold">
              {displayName?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </div>
      )}
      
      {/* Participant Info */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
        <div className="flex items-center justify-between">
          <p className="text-white font-semibold">
            {displayName} {isLocal && '(You)'}
          </p>
          <div className="flex gap-2">
            {!micOn && (
              <div className="bg-red-600 p-1 rounded">
                <MicOff className="w-4 h-4 text-white" />
              </div>
            )}
            {!webcamOn && (
              <div className="bg-red-600 p-1 rounded">
                <CameraOff className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main VideoCall Component
const VideoCall = ({ meetingId, onMeetingLeave }) => {
  const { join, participants, toggleMic, toggleWebcam, leave, localMicOn, localWebcamOn } =
    useMeeting({
      onMeetingJoined: () => {
        console.log('Meeting Joined');
      },
      onMeetingLeft: () => {
        onMeetingLeave();
      },
    });

  const joinMeeting = () => {
    join();
  };

  useEffect(() => {
    joinMeeting();
  }, []);

  return (
    <div className="h-full flex flex-col">
      {/* Participants Grid */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-7xl mx-auto">
          {[...participants.keys()].map((participantId) => (
            <ParticipantView key={participantId} participantId={participantId} />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-gray-800 px-4 py-6">
        <div className="flex justify-center items-center gap-4">
          <button
            onClick={toggleWebcam}
            className={`p-4 rounded-full transition transform hover:scale-110 ${
              localWebcamOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {localWebcamOn ? (
              <Camera className="w-6 h-6 text-white" />
            ) : (
              <CameraOff className="w-6 h-6 text-white" />
            )}
          </button>

          <button
            onClick={toggleMic}
            className={`p-4 rounded-full transition transform hover:scale-110 ${
              localMicOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {localMicOn ? (
              <Mic className="w-6 h-6 text-white" />
            ) : (
              <MicOff className="w-6 h-6 text-white" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;