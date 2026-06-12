import { randomUUID } from 'crypto';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  name: text('name').notNull(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull().defaultNow(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull().defaultNow(),
});

export const questions = sqliteTable('questions', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  content: text('content').notNull(),
  isActive: integer('isActive', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull().defaultNow(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).notNull().defaultNow(),
  userId: text('userId')
    .notNull()
    .references(() => users.id),
});

export const messages = sqliteTable('messages', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  content: text('content').notNull(),
  isReported: integer('isReported', { mode: 'boolean' })
    .notNull()
    .default(false),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull().defaultNow(),
  receiverId: text('receiverId')
    .notNull()
    .references(() => users.id),
  questionId: text('questionId')
    .notNull()
    .references(() => questions.id),
});
