import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsPositive, IsString, IsUUID } from 'class-validator';

export class GetUserMessageDto {
  @ApiProperty({
    description: 'Nomor halaman daftar pesan.',
    default: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  page: number = 1;

  @ApiProperty({
    description: 'Jumlah pesan yang ditampilkan per halaman.',
    default: 10,
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  limit: number = 10;

  @ApiProperty({
    description: 'Urutan pesan berdasarkan waktu dibuat.',
    default: 'desc',
    enum: ['asc', 'desc'],
    example: 'desc',
  })
  @IsOptional()
  @IsString()
  sortBy: 'asc' | 'desc' = 'desc';

  @ApiPropertyOptional({
    description: 'Filter pesan berdasarkan ID pertanyaan tertentu.',
    example: '4ad61e3e-7056-4d6b-b6f9-f7e73532de22',
  })
  @IsOptional()
  @IsUUID()
  questionId?: string;
}
