import { sqliteTable, text, integer, real, index } from 'drizzle-orm/sqlite-core';
import { relations, sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  plan: text('plan', { enum: ['free', 'pro'] }).default('free').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
}, (table) => {
  return {
    emailIdx: index('users_email_idx').on(table.email)
  };
});

export const devices = sqliteTable('devices', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  lastSeen: integer('last_seen', { mode: 'timestamp' }),
}, (table) => {
  return {
    userIdIdx: index('devices_user_id_idx').on(table.userId)
  };
});

export const callLogs = sqliteTable('call_logs', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  number: text('number').notNull(),
  name: text('name'),
  type: text('type').notNull(), // incoming, outgoing, missed
  duration: integer('duration').notNull(), // in seconds
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
}, (table) => {
  return {
    deviceIdIdx: index('call_logs_device_id_idx').on(table.deviceId),
    timestampIdx: index('call_logs_timestamp_idx').on(table.timestamp)
  };
});

export const contacts = sqliteTable('contacts', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  number: text('number').notNull(),
}, (table) => {
  return {
    deviceIdIdx: index('contacts_device_id_idx').on(table.deviceId)
  };
});

export const sms = sqliteTable('sms', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  address: text('address').notNull(),
  body: text('body').notNull(),
  type: text('type').notNull(), // inbox, sent
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
}, (table) => {
  return {
    deviceIdIdx: index('sms_device_id_idx').on(table.deviceId),
    timestampIdx: index('sms_timestamp_idx').on(table.timestamp)
  };
});

export const locations = sqliteTable('locations', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  accuracy: real('accuracy'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
}, (table) => {
  return {
    deviceIdIdx: index('locations_device_id_idx').on(table.deviceId),
    timestampIdx: index('locations_timestamp_idx').on(table.timestamp)
  };
});

export const activities = sqliteTable('activities', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  confidence: integer('confidence').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
}, (table) => {
  return {
    deviceIdIdx: index('activities_device_id_idx').on(table.deviceId),
    timestampIdx: index('activities_timestamp_idx').on(table.timestamp)
  };
});

export const sensors = sqliteTable('sensors', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  heartRate: real('heart_rate'),
  steps: integer('steps'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
}, (table) => {
  return {
    deviceIdIdx: index('sensors_device_id_idx').on(table.deviceId),
    timestampIdx: index('sensors_timestamp_idx').on(table.timestamp)
  };
});

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  packageName: text('package_name').notNull(),
  title: text('title'),
  text: text('text'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
}, (table) => {
  return {
    deviceIdIdx: index('notifications_device_id_idx').on(table.deviceId),
    timestampIdx: index('notifications_timestamp_idx').on(table.timestamp)
  };
});

// --- Relations Definitions ---

export const usersRelations = relations(users, ({ many }) => ({
  devices: many(devices),
}));

export const devicesRelations = relations(devices, ({ one, many }) => ({
  user: one(users, {
    fields: [devices.userId],
    references: [users.id],
  }),
  callLogs: many(callLogs),
  contacts: many(contacts),
  sms: many(sms),
  locations: many(locations),
  activities: many(activities),
  sensors: many(sensors),
  notifications: many(notifications),
}));

export const callLogsRelations = relations(callLogs, ({ one }) => ({
  device: one(devices, {
    fields: [callLogs.deviceId],
    references: [devices.id],
  }),
}));

export const contactsRelations = relations(contacts, ({ one }) => ({
  device: one(devices, {
    fields: [contacts.deviceId],
    references: [devices.id],
  }),
}));

export const smsRelations = relations(sms, ({ one }) => ({
  device: one(devices, {
    fields: [sms.deviceId],
    references: [devices.id],
  }),
}));

export const locationsRelations = relations(locations, ({ one }) => ({
  device: one(devices, {
    fields: [locations.deviceId],
    references: [devices.id],
  }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  device: one(devices, {
    fields: [activities.deviceId],
    references: [devices.id],
  }),
}));

export const sensorsRelations = relations(sensors, ({ one }) => ({
  device: one(devices, {
    fields: [sensors.deviceId],
    references: [devices.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  device: one(devices, {
    fields: [notifications.deviceId],
    references: [devices.id],
  }),
}));
