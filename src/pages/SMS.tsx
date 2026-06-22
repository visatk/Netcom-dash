import { useState, useEffect } from 'react';
import { MessageSquare, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { useDevice } from '../lib/DeviceContext';

export default function SMS() {
  const { selectedDeviceId } = useDevice();
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);

  useEffect(() => {
    const fetchSMS = async () => {
      if (!selectedDeviceId) return;
      setIsLoading(true);
      try {
        const res = await api.getData(selectedDeviceId, 'sms');
        if (!res.error) {
          setMessages(res.data || []);
          if (res.data && res.data.length > 0) {
            setSelectedAddress(res.data[0].address);
          }
        }
      } catch (e) {
        console.error("Failed to fetch SMS", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSMS();
  }, [selectedDeviceId]);

  // Group messages by address
  const threads = messages.reduce((acc, msg) => {
    if (!acc[msg.address]) acc[msg.address] = [];
    acc[msg.address].push(msg);
    return acc;
  }, {} as Record<string, any[]>);

  const activeThread = selectedAddress ? threads[selectedAddress] || [] : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-64px)] flex flex-col">
      <header className="mb-4 shrink-0">
        <h2 className="text-3xl font-bold tracking-tight text-white">SMS Messages</h2>
        <p className="text-gray-400 mt-1">Read synchronized text messages for {selectedDeviceId}.</p>
      </header>

      <div className="flex-1 flex gap-6 overflow-hidden pb-8">
        <div className="w-1/3 bg-gray-900 border border-gray-800 rounded-xl flex flex-col overflow-hidden relative">
          <div className="p-4 border-b border-gray-800 bg-gray-800/30 font-medium text-gray-300">Conversations</div>
          
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto">
              {Object.keys(threads).map((address) => {
                const latestMsg = threads[address][0];
                const isActive = address === selectedAddress;
                return (
                  <div 
                    key={address} 
                    onClick={() => setSelectedAddress(address)}
                    className={`p-4 border-b border-gray-800/50 cursor-pointer transition-colors ${isActive ? 'bg-indigo-600/10 border-l-2 border-l-indigo-500' : 'hover:bg-gray-800/30'}`}
                  >
                    <div className="flex justify-between items-baseline mb-1">
                      <div className="font-medium text-gray-200 truncate pr-2">{address}</div>
                      <div className="text-xs text-gray-500 shrink-0">{new Date(latestMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                    <div className="text-sm text-gray-400 truncate">{latestMsg.body}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl flex flex-col overflow-hidden relative">
          {selectedAddress ? (
            <>
              <div className="p-4 border-b border-gray-800 bg-gray-800/30 font-medium text-gray-300 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                {selectedAddress}
              </div>
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                {activeThread.slice().reverse().map((msg: any) => {
                  const isSent = msg.type === 'sent';
                  return (
                    <div key={msg.id} className={`${isSent ? 'bg-indigo-600 text-white rounded-tr-sm self-end' : 'bg-gray-800 text-gray-200 rounded-tl-sm self-start'} p-3 rounded-2xl max-w-[80%] shadow-md`}>
                      {msg.body}
                      <div className={`text-[10px] mt-1 text-right ${isSent ? 'text-indigo-200' : 'text-gray-500'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500">
              Select a conversation to view messages.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
