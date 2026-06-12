import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';
import { User, UserInRequest } from 'src/common/decorators/user.decorator';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionsService } from './questions.service';

@ApiTags('Pertanyaan')
@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Buat pertanyaan baru',
    description:
      'Membuat pertanyaan milik user yang sedang login. Pertanyaan ini nantinya dapat menerima pesan anonim.',
  })
  @UseGuards(AuthGuard)
  @Post()
  async create(@User() user: UserInRequest, @Body() data: CreateQuestionDto) {
    return await this.questionsService.create(user.id, data);
  }

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Ambil pertanyaan milik user',
    description:
      'Mengambil daftar pertanyaan yang dibuat oleh user yang sedang login.',
  })
  @UseGuards(AuthGuard)
  @Get()
  async findMine(@User() user: UserInRequest) {
    return await this.questionsService.findMine(user.id);
  }

  @ApiOperation({
    summary: 'Ambil detail pertanyaan publik',
    description:
      'Mengambil detail pertanyaan aktif berdasarkan ID. Endpoint ini bersifat publik untuk halaman kirim pesan anonim.',
  })
  @ApiParam({
    name: 'questionId',
    description: 'ID pertanyaan yang ingin dilihat.',
    example: '4ad61e3e-7056-4d6b-b6f9-f7e73532de22',
  })
  @Get(':questionId')
  async findPublic(@Param('questionId', ParseUUIDPipe) questionId: string) {
    return await this.questionsService.findPublic(questionId);
  }

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Ubah pertanyaan',
    description:
      'Mengubah konten pertanyaan milik user yang sedang login. User tidak dapat mengubah pertanyaan milik user lain.',
  })
  @ApiParam({
    name: 'questionId',
    description: 'ID pertanyaan yang ingin diubah.',
    example: '4ad61e3e-7056-4d6b-b6f9-f7e73532de22',
  })
  @UseGuards(AuthGuard)
  @Patch(':questionId')
  async update(
    @User() user: UserInRequest,
    @Param('questionId', ParseUUIDPipe) questionId: string,
    @Body() data: UpdateQuestionDto,
  ) {
    return await this.questionsService.update(user.id, questionId, data);
  }

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Nonaktifkan pertanyaan',
    description:
      'Menonaktifkan pertanyaan milik user. Pertanyaan yang nonaktif tidak dapat menerima pesan anonim baru.',
  })
  @ApiParam({
    name: 'questionId',
    description: 'ID pertanyaan yang ingin dinonaktifkan.',
    example: '4ad61e3e-7056-4d6b-b6f9-f7e73532de22',
  })
  @UseGuards(AuthGuard)
  @Delete(':questionId')
  async remove(
    @User() user: UserInRequest,
    @Param('questionId', ParseUUIDPipe) questionId: string,
  ) {
    return this.questionsService.remove(user.id, questionId);
  }
}
