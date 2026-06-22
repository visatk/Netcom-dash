import { Activity, MapPin, HeartPulse, Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

import { useDevice } from '../lib/DeviceContext';

export default function Dashboard() {
  const [location, setLocation] = useState<any>(null);
  const { selectedDeviceId } = useDevice();

  useEffect(() => {
    const fetchLocation = async () => {
      if (!selectedDeviceId) return;
      try {
        const res = await api.getData(selectedDeviceId, 'location');
        if (res.data && res.data.length > 0) {
          setLocation(res.data[0]);
        }
      } catch (e) {
        console.error("Failed to fetch location", e);
      }
    };
    
    fetchLocation();
    const interval = setInterval(fetchLocation, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-white">Dashboard</h2>
        <p className="text-gray-400 mt-1">Real-time overview of the connected device.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<MapPin className="w-5 h-5 text-blue-400" />}
          title="Location"
          value={location ? `${location.latitude.toFixed(4)}°, ${location.longitude.toFixed(4)}°` : 'Syncing...'}
          subtext={location ? `Accuracy: ${location.accuracy}m` : ''}
          trend="Live"
          trendUp={false}
        />
        <StatCard 
          icon={<Activity className="w-5 h-5 text-emerald-400" />}
          title="Physical Activity"
          value="Walking"
          subtext="Confidence: 95%"
          trend="Since 10 mins ago"
        />
        <StatCard 
          icon={<HeartPulse className="w-5 h-5 text-rose-400" />}
          title="Body Sensors"
          value="72 BPM"
          subtext="Step Count: 8,432"
          trend="Normal Range"
        />
        <StatCard 
          icon={<Bell className="w-5 h-5 text-amber-400" />}
          title="Recent Notification"
          value="WhatsApp"
          subtext="Message from John Doe"
          trend="1 min ago"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-medium text-white mb-4">Location Map</h3>
          <div className="w-full h-64 bg-gray-800/50 rounded-lg flex items-center justify-center border border-gray-700/50">
            {location ? (
               <span className="text-gray-400">Map centered at {location.latitude}, {location.longitude}</span>
            ) : (
               <span className="text-gray-500">Waiting for location sync...</span>
            )}
          </div>
        </div>
        
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-medium text-white mb-4">Activity Timeline</h3>
          <div className="space-y-4">
             {[
               { time: '10:42 AM', event: 'Started Walking', icon: <Activity className="w-4 h-4 text-emerald-400" /> },
               { time: '10:15 AM', event: 'New SMS received', icon: <Bell className="w-4 h-4 text-amber-400" /> },
               { time: '09:30 AM', event: 'Device unlocked', icon: <MapPin className="w-4 h-4 text-blue-400" /> },
             ].map((item, i) => (
               <div key={i} className="flex items-center gap-4 text-sm">
                 <div className="w-16 text-gray-500">{item.time}</div>
                 <div className="p-2 bg-gray-800 rounded-full">{item.icon}</div>
                 <div className="text-gray-300">{item.event}</div>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, subtext, trend }: any) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg hover:border-indigo-500/30 transition-colors group">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-gray-800 rounded-lg group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <h3 className="text-sm font-medium text-gray-400">{title}</h3>
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-semibold text-white tracking-tight">{value}</div>
        <div className="text-sm text-gray-400 flex justify-between">
          <span>{subtext}</span>
          <span className="text-indigo-400">{trend}</span>
        </div>
      </div>
    </div>
  );
}
