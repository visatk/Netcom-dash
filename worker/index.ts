import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { cors } from 'hono/cors';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import * as schema from './db/schema';
import { eq, desc } from 'drizzle-orm';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', cors());

// --- Global Error Handler ---
app.onError((err, c) => {
  console.error(`[Error] ${c.req.url}`, err);
  return c.json({ error: 'Internal Server Error', details: err.message }, 500);
});

// --- Validation Schemas ---
const deviceSyncSchema = z.object({
  deviceId: z.string(),
  userId: z.string(),
  name: z.string(),
});

const callLogSchema = z.object({
  id: z.string(),
  number: z.string(),
  name: z.string().nullable().optional(),
  type: z.enum(['incoming', 'outgoing', 'missed']),
  duration: z.number(),
  timestamp: z.number(),
});

const callLogsSyncSchema = z.object({
  deviceId: z.string(),
  logs: z.array(callLogSchema),
});

const smsSchema = z.object({
  id: z.string(),
  address: z.string(),
  body: z.string(),
  type: z.enum(['inbox', 'sent']),
  timestamp: z.number(),
});

const smsSyncSchema = z.object({
  deviceId: z.string(),
  messages: z.array(smsSchema),
});

const contactSchema = z.object({
  id: z.string(),
  name: z.string(),
  number: z.string(),
});

const contactsSyncSchema = z.object({
  deviceId: z.string(),
  contacts: z.array(contactSchema),
});

const locationSyncSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  accuracy: z.number().nullable().optional(),
  timestamp: z.number(),
});

// --- Android App Ingestion Routes ---

app.post('/api/sync/device', zValidator('json', deviceSyncSchema), async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { deviceId, userId, name } = c.req.valid('json');

  // Insert user if doesn't exist (Mock implementation for MVP)
  await db.insert(schema.users).values({
    id: userId,
    email: `${userId}@mock.com`,
  }).onConflictDoNothing();

  await db.insert(schema.devices).values({
    id: deviceId,
    userId,
    name,
    lastSeen: new Date(),
  }).onConflictDoUpdate({
    target: schema.devices.id,
    set: { lastSeen: new Date() }
  });

  return c.json({ success: true });
});

app.post('/api/sync/call-logs', zValidator('json', callLogsSyncSchema), async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { deviceId, logs } = c.req.valid('json');

  if (logs.length > 0) {
    // Drizzle handles bulk inserts optimally
    await db.insert(schema.callLogs).values(
      logs.map((log) => ({
        id: log.id,
        deviceId,
        number: log.number,
        name: log.name || null,
        type: log.type,
        duration: log.duration,
        timestamp: new Date(log.timestamp),
      }))
    ).onConflictDoNothing();
  }
  return c.json({ success: true, count: logs.length });
});

app.post('/api/sync/sms', zValidator('json', smsSyncSchema), async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { deviceId, messages } = c.req.valid('json');

  if (messages.length > 0) {
    await db.insert(schema.sms).values(
      messages.map((msg) => ({
        id: msg.id,
        deviceId,
        address: msg.address,
        body: msg.body,
        type: msg.type,
        timestamp: new Date(msg.timestamp),
      }))
    ).onConflictDoNothing();
  }
  return c.json({ success: true, count: messages.length });
});

app.post('/api/sync/contacts', zValidator('json', contactsSyncSchema), async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { deviceId, contacts } = c.req.valid('json');

  if (contacts.length > 0) {
    await db.insert(schema.contacts).values(
      contacts.map((contact) => ({
        id: contact.id,
        deviceId,
        name: contact.name,
        number: contact.number,
      }))
    ).onConflictDoNothing();
  }
  return c.json({ success: true, count: contacts.length });
});

app.post('/api/sync/location', zValidator('json', locationSyncSchema), async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { id, deviceId, latitude, longitude, accuracy, timestamp } = c.req.valid('json');

  await db.insert(schema.locations).values({
    id,
    deviceId,
    latitude,
    longitude,
    accuracy: accuracy || null,
    timestamp: new Date(timestamp),
  }).onConflictDoNothing();

  return c.json({ success: true });
});

// --- Dashboard Retrieval Routes ---

app.get('/api/dashboard/devices/:userId', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const userId = c.req.param('userId');
  
  // Using relations API for cleaner queries
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, userId),
    with: {
      devices: true
    }
  });
  
  if (!user) return c.json({ error: 'User not found' }, 404);
  return c.json({ devices: user.devices });
});

app.get('/api/dashboard/data/:deviceId/:type', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const deviceId = c.req.param('deviceId');
  const type = c.req.param('type');
  
  const limit = 50; // Mock free plan limit

  let data: any[] = [];
  try {
    if (type === 'sms') {
      data = await db.query.sms.findMany({
        where: eq(schema.sms.deviceId, deviceId),
        orderBy: [desc(schema.sms.timestamp)],
        limit,
      });
    } else if (type === 'call-logs') {
      data = await db.query.callLogs.findMany({
        where: eq(schema.callLogs.deviceId, deviceId),
        orderBy: [desc(schema.callLogs.timestamp)],
        limit,
      });
    } else if (type === 'contacts') {
      data = await db.query.contacts.findMany({
        where: eq(schema.contacts.deviceId, deviceId),
        limit,
      });
    } else if (type === 'location') {
      data = await db.query.locations.findMany({
        where: eq(schema.locations.deviceId, deviceId),
        orderBy: [desc(schema.locations.timestamp)],
        limit: 1, // Get latest
      });
    } else {
      return c.json({ error: 'Invalid data type' }, 400);
    }
    return c.json({ data });
  } catch (e: any) {
     return c.json({ error: 'Database query failed', details: e.message }, 500);
  }
});

export default app;
