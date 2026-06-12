import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { eq, or } from 'drizzle-orm';
import { JwtPayload } from 'src/common/types/jwt.type';
import { ApiResponse } from 'src/common/utils/api-response';
import { DatabaseService } from 'src/database/database.service';
import { users } from 'src/database/schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(data: RegisterDto) {
    const user = await this.databaseService.db
      .select()
      .from(users)
      .where(or(eq(users.email, data.email), eq(users.username, data.username)))
      .get();

    if (user) {
      throw new BadRequestException('Email or username already exists');
    }

    const hashPassword = bcrypt.hashSync(data.password, 10);

    await this.databaseService.db
      .insert(users)
      .values({
        name: data.name,
        email: data.email,
        password: hashPassword,
        username: data.username,
      })
      .run();

    return ApiResponse.success(null, 'User registered successfully');
  }

  async login(data: LoginDto) {
    const user = await this.databaseService.db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .get();

    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    const isPasswordValid = bcrypt.compareSync(data.password, user.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid email or password');
    }

    const payload: JwtPayload = { sub: user.id, id: user.id };
    const token = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      expiresIn: '12h',
    });

    return ApiResponse.success({ token }, 'Login successful');
  }
}
