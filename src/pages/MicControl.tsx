import { useState } from 'react';
import { Mic, Play, Square, AlertCircle, Waves } from 'lucide-react';

export default function MicControl() {
  const [isStreaming, setIsStreaming] = useState(false);
  const isPro = false; // Mock

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Mic className="w-8 h-8 text-indigo-400" /> Microphone Control
        </h2>
        <p className="text-gray-400 mt-1">Listen to the device's surroundings in real-time.</p>
      </header>

      {!isPro && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 flex items-start gap-3 mb-6">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-rose-400">Pro Feature</h4>
            <p className="text-sm text-rose-400/80 mt-1">Real-time microphone streaming is only available on the Pro plan. Please upgrade to access this feature.</p>
          </div>
        </div>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl max-w-2xl mx-auto">
        <div className="h-64 bg-gray-950 relative flex items-center justify-center border-b border-gray-800">
          {!isStreaming ? (
             <div className="text-center">
               <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-800">
                 <Mic className="w-8 h-8 text-gray-700" />
               </div>
               <p className="text-gray-500">Microphone stream is inactive.</p>
             </div>
          ) : (
             <div className="flex items-center gap-1 h-32">
               {[...Array(20)].map((_, i) => (
                 <div 
                   key={i} 
                   className="w-2 bg-indigo-500 rounded-full animate-pulse" 
                   style={{ 
                     height: `${Math.random() * 80 + 20}%`,
                     animationDelay: `${Math.random() * 0.5}s`
                   }} 
                 />
               ))}
             </div>
          )}
          
          {isStreaming && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-gray-900/80 backdrop-blur px-3 py-1.5 rounded-full border border-gray-700">
              <Waves className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-xs font-medium text-gray-300">RECEIVING AUDIO</span>
            </div>
          )}
        </div>
        
        <div className="p-6 flex items-center justify-between">
          <div>
             <h3 className="text-white font-medium">Device Microphone</h3>
             <p className="text-sm text-gray-500">Acoustic Echo Cancelation: Auto</p>
          </div>
          <button 
            disabled={!isPro}
            onClick={() => setIsStreaming(!isStreaming)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${
              !isPro ? 'opacity-50 cursor-not-allowed bg-gray-800 text-gray-400' :
              isStreaming 
                ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border border-rose-500/20' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isStreaming ? (
              <><Square className="w-4 h-4 fill-current" /> Stop Audio</>
            ) : (
              <><Play className="w-4 h-4 fill-current" /> Start Audio</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
