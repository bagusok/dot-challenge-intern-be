import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsStrongPassword } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Email user yang sudah terdaftar.',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Password akun user.',
    example: 'StrongPassword123!',
  })
  @IsStrongPassword()
  password: string;
}
