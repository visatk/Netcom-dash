import { useState, useEffect } from 'react';
import { Camera, Play, Square, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';

export default function CameraControl() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [frameData, setFrameData] = useState<string | null>(null);
  const isPro = true; // Set to true to allow testing the flow
  const deviceId = 'device_123';

  // Toggle stream command on backend
  const toggleStream = async () => {
    const newState = !isStreaming;
    setIsStreaming(newState);
    if (!newState) setFrameData(null);
    try {
      await api.sendCommand(deviceId, 'camera', newState);
    } catch (e) {
      console.error("Failed to send command", e);
    }
  };

  // Poll for frames when streaming
  useEffect(() => {
    let interval: any;
    if (isStreaming) {
      interval = setInterval(async () => {
        try {
          const res = await api.getStreamFrame(deviceId, 'camera');
          if (res.frame) {
            setFrameData(res.frame);
          }
        } catch (e) {
          console.error("Failed to fetch frame", e);
        }
      }, 500); // Poll every 500ms
    }
    return () => clearInterval(interval);
  }, [isStreaming]);

  // Clean up if user navigates away
  useEffect(() => {
    return () => {
      if (isStreaming) {
        api.sendCommand(deviceId, 'camera', false).catch(() => {});
      }
    };
  }, [isStreaming]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Camera className="w-8 h-8 text-indigo-400" /> Camera Control
        </h2>
        <p className="text-gray-400 mt-1">Remotely view the device camera feed.</p>
      </header>

      {!isPro && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 flex items-start gap-3 mb-6">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-rose-400">Pro Feature</h4>
            <p className="text-sm text-rose-400/80 mt-1">Real-time camera streaming is only available on the Pro plan. Please upgrade to access this feature.</p>
          </div>
        </div>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="aspect-video bg-black relative flex items-center justify-center border-b border-gray-800">
          {!isStreaming ? (
             <div className="text-center">
               <Camera className="w-16 h-16 text-gray-700 mx-auto mb-4" />
               <p className="text-gray-500">Camera stream is inactive.</p>
             </div>
          ) : frameData ? (
             <img src={frameData} alt="Live feed" className="w-full h-full object-contain" />
          ) : (
             <div className="absolute inset-0 bg-gray-800 animate-pulse flex items-center justify-center">
               <span className="text-gray-400">Connecting to device stream...</span>
             </div>
          )}
          
          {isStreaming && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/50 backdrop-blur px-3 py-1.5 rounded-full border border-white/10 z-10">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-xs font-medium text-white">LIVE</span>
            </div>
          )}
        </div>
        
        <div className="p-6 flex items-center justify-between">
          <div>
             <h3 className="text-white font-medium">Front Camera</h3>
             <p className="text-sm text-gray-500">Device: {deviceId}</p>
          </div>
          <button 
            disabled={!isPro}
            onClick={toggleStream}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${
              !isPro ? 'opacity-50 cursor-not-allowed bg-gray-800 text-gray-400' :
              isStreaming 
                ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border border-rose-500/20' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isStreaming ? (
              <><Square className="w-4 h-4 fill-current" /> Stop Stream</>
            ) : (
              <><Play className="w-4 h-4 fill-current" /> Start Stream</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
