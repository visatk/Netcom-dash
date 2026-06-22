import { useState, useEffect } from 'react';
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { useDevice } from '../lib/DeviceContext';

export default function CallLogs() {
  const { selectedDeviceId } = useDevice();
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLogs = async () => {
      if (!selectedDeviceId) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await api.getData(selectedDeviceId, 'call-logs');
        if (res.error) throw new Error(res.error);
        setLogs(res.data || []);
      } catch (e: any) {
        setError(e.message || "Failed to load call logs");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, [selectedDeviceId]);

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'incoming': return <PhoneIncoming className="w-4 h-4 text-emerald-400" />;
      case 'outgoing': return <PhoneOutgoing className="w-4 h-4 text-blue-400" />;
      case 'missed': return <PhoneMissed className="w-4 h-4 text-rose-400" />;
      default: return <Phone className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">Call Logs</h2>
          <p className="text-gray-400 mt-1">Recent call history from {selectedDeviceId}.</p>
        </div>
        <div className="text-sm text-gray-500">Showing {logs.length} of 50 (Free Tier Limit)</div>
      </header>

      {error && <div className="text-rose-400 bg-rose-500/10 p-4 rounded-lg">{error}</div>}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-lg min-h-[400px] relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500">
            No call logs synced yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-800/50 border-b border-gray-800 text-sm font-medium text-gray-400">
                <th className="p-4">Contact</th>
                <th className="p-4">Type</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {logs.map((log: any) => (
                <tr key={log.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="p-4">
                    <div className="font-medium text-gray-200">{log.name || 'Unknown'}</div>
                    <div className="text-sm text-gray-500">{log.number}</div>
                  </td>
                  <td className="p-4 flex items-center gap-2 mt-2">
                    {getIcon(log.type)}
                    <span className="text-sm capitalize text-gray-300">{log.type}</span>
                  </td>
                  <td className="p-4 text-gray-300">{Math.floor(log.duration / 60)}m {log.duration % 60}s</td>
                  <td className="p-4 text-gray-400">{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
