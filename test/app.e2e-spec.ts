import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { existsSync, unlinkSync } from 'fs';
import { setTimeout } from 'timers/promises';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  const databasePath = 'e2e-app.db';

  async function removeDatabaseFile() {
    for (let attempt = 0; attempt < 10; attempt++) {
      if (!existsSync(databasePath)) {
        return;
      }

      try {
        unlinkSync(databasePath);
        return;
      } catch {
        await setTimeout(50);
      }
    }
  }

  beforeEach(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'e2e-jwt-secret';
    await removeDatabaseFile();
    process.env.DATABASE_URL = `file:./${databasePath}`;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app?.close();
    await removeDatabaseFile();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
