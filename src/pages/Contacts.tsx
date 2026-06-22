import { useState, useEffect } from 'react';
import { Users, Search, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { useDevice } from '../lib/DeviceContext';

export default function Contacts() {
  const { selectedDeviceId } = useDevice();
  const [contacts, setContacts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContacts = async () => {
      if (!selectedDeviceId) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await api.getData(selectedDeviceId, 'contacts');
        if (res.error) throw new Error(res.error);
        setContacts(res.data || []);
      } catch (e: any) {
        setError(e.message || "Failed to load contacts");
      } finally {
        setIsLoading(false);
      }
    };
    fetchContacts();
  }, [selectedDeviceId]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">Contacts</h2>
          <p className="text-gray-400 mt-1">Synchronized contact list for {selectedDeviceId}.</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search contacts..." 
            className="pl-9 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors w-64"
          />
        </div>
      </header>

      {error && <div className="text-rose-400 bg-rose-500/10 p-4 rounded-lg">{error}</div>}

      <div className="min-h-[400px] relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          </div>
        ) : contacts.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500">
            No contacts synced yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contacts.map((contact: any) => (
              <div key={contact.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4 hover:border-indigo-500/30 transition-colors">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-inner">
                  {contact.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-medium text-gray-200">{contact.name}</div>
                  <div className="text-sm text-gray-500">{contact.number}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
