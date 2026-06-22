const API_URL = 'http://localhost:8787'; // In production, this would be the deployed worker URL

export const api = {
  getDevices: async (userId: string) => {
    const res = await fetch(`${API_URL}/api/dashboard/devices/${userId}`);
    return res.json();
  },
  
  getData: async (deviceId: string, type: 'sms' | 'call-logs' | 'contacts' | 'location') => {
    const res = await fetch(`${API_URL}/api/dashboard/data/${deviceId}/${type}`);
    return res.json();
  },

  sendCommand: async (deviceId: string, command: 'camera' | 'mic', active: boolean) => {
    const res = await fetch(`${API_URL}/api/dashboard/command/${deviceId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command, active }),
    });
    return res.json();
  },

  getStreamFrame: async (deviceId: string, type: 'camera' | 'mic') => {
    const res = await fetch(`${API_URL}/api/dashboard/stream/${deviceId}/${type}`);
    return res.json();
  }
};
