import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Shield, LayoutDashboard, Phone, Users, MessageSquare, Camera, Mic, Server } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import CallLogs from './pages/CallLogs';
import Contacts from './pages/Contacts';
import SMS from './pages/SMS';
import CameraControl from './pages/CameraControl';
import MicControl from './pages/MicControl';
import { DeviceProvider, useDevice } from './lib/DeviceContext';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { selectedDeviceId, setSelectedDeviceId } = useDevice();

  return (
    <div className="flex h-screen bg-gray-950 text-white font-sans">
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            Netcom Control
          </h1>
        </div>
        
        {/* Device Selector */}
        <div className="px-4 mb-4">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 flex items-center gap-3">
            <Server className="w-5 h-5 text-indigo-400" />
            <div className="flex-1">
              <div className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Active Device</div>
              <select 
                value={selectedDeviceId || ''}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="w-full bg-transparent text-sm text-white focus:outline-none appearance-none font-medium cursor-pointer"
              >
                <option value="device_123" className="bg-gray-900">Pixel 7 Pro (device_123)</option>
                <option value="device_456" className="bg-gray-900">Galaxy S23 (device_456)</option>
              </select>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem to="/" icon={<LayoutDashboard size={20}/>} label="Dashboard" />
          <NavItem to="/call-logs" icon={<Phone size={20}/>} label="Call Logs" />
          <NavItem to="/contacts" icon={<Users size={20}/>} label="Contacts" />
          <NavItem to="/sms" icon={<MessageSquare size={20}/>} label="SMS Messages" />
          <NavItem to="/camera" icon={<Camera size={20}/>} label="Camera Feed" />
          <NavItem to="/mic" icon={<Mic size={20}/>} label="Microphone" />
        </nav>
        <div className="p-4 border-t border-gray-800">
          <div className="bg-gray-800 rounded-lg p-4 flex flex-col gap-2 border border-gray-700 shadow-inner">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Current Plan</span>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Free Tier</span>
              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full border border-emerald-500/30">Active</span>
            </div>
            <button className="mt-2 w-full text-xs bg-indigo-600 hover:bg-indigo-500 text-white py-1.5 rounded-md transition-colors font-medium">
              Upgrade to Pro
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-gray-950/50 relative">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="p-8 relative z-10">
          {!selectedDeviceId ? (
            <div className="flex items-center justify-center h-full text-gray-500">Please select a device to view data.</div>
          ) : (
            children
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) => (
  <Link
    to={to}
    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800/80 transition-all group"
  >
    <div className="group-hover:text-indigo-400 transition-colors">
      {icon}
    </div>
    <span className="font-medium text-sm">{label}</span>
  </Link>
);

function App() {
  return (
    <DeviceProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/call-logs" element={<CallLogs />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/sms" element={<SMS />} />
            <Route path="/camera" element={<CameraControl />} />
            <Route path="/mic" element={<MicControl />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </DeviceProvider>
  );
}

export default App;
