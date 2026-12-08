import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';

export function openDatabase() {
  const url = process.env.DATABASE_URL ?? 'file:./prisma/catalog.sqlite';
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

export function normalizeTitle(title: string) {
  return title.normalize('NFC').toLocaleLowerCase('uk-UA');
}
