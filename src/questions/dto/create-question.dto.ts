import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateQuestionDto {
  @ApiProperty({
    description:
      'Pertanyaan yang dibuat oleh user untuk menerima pesan anonim.',
    example: 'Apa first impression kamu tentang aku?',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  content: string;
}
