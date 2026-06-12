import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({
    description: 'Isi pesan anonim yang akan dikirim ke pertanyaan user.',
    example: 'Menurutku kamu orang yang sangat suportif.',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  content: string;
}
