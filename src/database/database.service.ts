import { Client, createClient } from '@libsql/client';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { drizzle, LibSQLDatabase } from 'drizzle-orm/libsql';
import { getDatabaseUrl } from './database-url';
import * as schema from './schema';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly client: Client = createClient({
    url: getDatabaseUrl(),
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });
  readonly db: LibSQLDatabase<typeof schema> = drizzle(this.client, { schema });

  async onModuleDestroy() {
    await Promise.resolve(this.client.close());
  }
}
