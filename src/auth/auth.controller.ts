import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Autentikasi')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: 'Registrasi user baru',
    description:
      'Mendaftarkan user baru agar dapat membuat pertanyaan dan menerima pesan anonim.',
  })
  @Post('register')
  async register(@Body() body: RegisterDto) {
    return await this.authService.register(body);
  }

  @ApiOperation({
    summary: 'Login user',
    description:
      'Memvalidasi email dan password, lalu mengembalikan JWT token untuk mengakses endpoint yang membutuhkan autentikasi.',
  })
  @Post('login')
  async login(@Body() body: LoginDto) {
    return await this.authService.login(body);
  }
}
