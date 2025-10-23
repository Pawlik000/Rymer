
import React, { useState } from 'react';
import Writer from './components/Writer';
import ChatBot from './components/ChatBot';
import { ChatIcon } from './components/Icons';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <main className="container mx-auto h-screen">
        <Writer />
      </main>

      <button
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-cyan-500 to-violet-600 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform transform duration-300 z-40"
        aria-label="Open AI Chat"
      >
        <ChatIcon className="h-8 w-8" />
      </button>

      {isChatOpen && <ChatBot onClose={() => setIsChatOpen(false)} />}
    </div>
  );
}

export default App;
