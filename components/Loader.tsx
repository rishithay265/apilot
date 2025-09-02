import React from 'react';

interface LoaderProps {
  message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="relative mb-8">
        {/* Outer rotating ring */}
        <div className="w-24 h-24 border-4 border-transparent border-t-cyan-500 border-r-blue-500 rounded-full animate-spin shadow-lg shadow-cyan-500/50"></div>
        {/* Inner pulsing circle */}
        <div className="absolute inset-4 border-4 border-transparent border-b-cyan-400 border-l-blue-400 rounded-full animate-spin shadow-lg shadow-blue-500/50" style={{animationDirection: 'reverse', animationDuration: '1.5s'}}></div>
        {/* Center pulsing dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-pulse shadow-lg shadow-cyan-500/50"></div>
        </div>
      </div>
      
      <div className="space-y-4">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 drop-shadow-lg" style={{textShadow: '0 0 20px rgba(6, 182, 212, 0.3)'}}>
          Amro Pilot is Working
        </h2>
        <div className="flex items-center justify-center gap-2">
          <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce shadow-lg shadow-cyan-500/50"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce shadow-lg shadow-blue-500/50" style={{animationDelay: '0.1s'}}></div>
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce shadow-lg shadow-cyan-400/50" style={{animationDelay: '0.2s'}}></div>
        </div>
        <p className="text-xl text-gray-300 max-w-md leading-relaxed">{message}</p>
        <div className="text-sm text-gray-400">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 font-semibold">AI-Powered</span> • Generating Premium Content
        </div>
      </div>
    </div>
  );
};

export default Loader;
