import React, { useState } from 'react';

interface UrlInputStepProps {
  onSubmit: (url: string) => void;
  error: string | null;
}

const UrlInputStep: React.FC<UrlInputStepProps> = ({ onSubmit, error }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(url);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full animate-fade-in">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/50">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 drop-shadow-lg" style={{textShadow: '0 0 20px rgba(6, 182, 212, 0.3)'}}>
            Launch Your SEO Mission
          </h2>
        </div>
        <p className="text-xl text-gray-300 leading-relaxed mb-4 max-w-3xl">
          Enter any website URL and watch as <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 font-semibold">Amro Pilot</span> transforms it into a comprehensive SEO strategy
        </p>
        <p className="text-lg text-gray-400 max-w-2xl">
          Our AI will analyze your target site, extract high-value keywords, and generate 2500+ word articles with professional images and complete SEO optimization.
        </p>
      </div>
      
      <div className="w-full max-w-2xl">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-300 shadow-lg shadow-cyan-500/30"></div>
            <div className="relative bg-black/20 backdrop-blur-sm border border-cyan-500/20 rounded-2xl p-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://your-website.com or https://competitor-site.com"
                    className="w-full bg-transparent border-0 text-white placeholder-gray-400 px-6 py-4 text-lg focus:outline-none focus:ring-0"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl border border-transparent bg-gradient-to-r from-cyan-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none"></div>
                </div>
                <button
                  type="submit"
                  className="relative bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-4 px-8 rounded-xl hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-cyan-500/50 group"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Launch Analysis
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl opacity-0 group-hover:opacity-100 transition duration-300"></div>
                </button>
              </div>
            </div>
          </div>
        </form>
        
        {error && (
          <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
            <p className="text-red-400 text-center">{error}</p>
          </div>
        )}
        
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-black/20 rounded-xl border border-cyan-500/20 backdrop-blur-sm">
            <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full mx-auto mb-2 flex items-center justify-center shadow-lg shadow-cyan-500/50">
              <span className="text-white font-bold text-sm">1</span>
            </div>
            <h3 className="text-white font-semibold mb-1">Deep Analysis</h3>
            <p className="text-gray-400 text-sm">Extract keywords & SEO insights</p>
          </div>
          <div className="p-4 bg-black/20 rounded-xl border border-cyan-500/20 backdrop-blur-sm">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full mx-auto mb-2 flex items-center justify-center shadow-lg shadow-blue-500/50">
              <span className="text-white font-bold text-sm">2</span>
            </div>
            <h3 className="text-white font-semibold mb-1">AI Generation</h3>
            <p className="text-gray-400 text-sm">Create 2500+ word articles</p>
          </div>
          <div className="p-4 bg-black/20 rounded-xl border border-cyan-500/20 backdrop-blur-sm">
            <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-full mx-auto mb-2 flex items-center justify-center shadow-lg shadow-cyan-500/50">
              <span className="text-white font-bold text-sm">3</span>
            </div>
            <h3 className="text-white font-semibold mb-1">SEO Ready</h3>
            <p className="text-gray-400 text-sm">Complete optimization & images</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrlInputStep;
