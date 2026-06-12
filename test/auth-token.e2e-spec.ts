import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { existsSync, unlinkSync } from 'fs';
import { setTimeout } from 'timers/promises';
import { DatabaseService } from '../src/database/database.service';
import { messages, questions, users } from '../src/database/schema';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('Test Token Login (e2e)', () => {
  let app: INestApplication<App>;
  let database: DatabaseService;
  const databasePath = 'e2e-auth-token.db';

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

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'e2e-jwt-secret';
    await removeDatabaseFile();
    process.env.DATABASE_URL = `file:./${databasePath}`;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());

    await app.init();

    database = app.get(DatabaseService);
    await migrate(database.db, { migrationsFolder: 'drizzle' });
  });

  beforeEach(async () => {
    await database.db.delete(messages).run();
    await database.db.delete(questions).run();
    await database.db.delete(users).run();
  });

  afterAll(async () => {
    await database?.db.delete(messages).run();
    await database?.db.delete(questions).run();
    await database?.db.delete(users).run();
    await app?.close();
    await removeDatabaseFile();
  });

  it('should register and return JWT token on login', async () => {
    const payload = {
      name: 'Test Token',
      username: 'testToken',
      email: 'testToken@example.com',
      password: 'Strong-Password123!',
    };

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(payload)
      .expect(HttpStatus.CREATED)
      .expect(({ body }) => {
        expect(body.success).toBe(true);
        expect(body.message).toBe('User registered successfully');
      });

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: payload.email,
        password: payload.password,
      })
      .expect(HttpStatus.CREATED)
      .expect(({ body }) => {
        expect(body.success).toBe(true);
        expect(body.message).toBe('Login successful');
        expect(typeof body.data?.token).toBe('string');
      });
  });

  it('should return 400 when login credentials are invalid', async () => {
    const payload = {
      name: 'Invalid Login',
      username: 'invalid_login',
      email: 'invalid.login@example.com',
      password: 'StrongPassword123!',
    };

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(payload)
      .expect(HttpStatus.CREATED);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: payload.email,
        password: 'WrongPassword123!',
      })
      .expect(HttpStatus.BAD_REQUEST)
      .expect(({ body }) => {
        expect(body.success).toBe(false);
        expect(body.message).toBe('Invalid email or password');
      });
  });
});
