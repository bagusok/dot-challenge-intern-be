import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';
import { User, UserInRequest } from 'src/common/decorators/user.decorator';
import { GetUserMessageDto } from './dto/get-user-message.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagesService } from './messages.service';

@ApiTags('Pesan')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Ambil daftar pesan masuk',
    description:
      'Mengambil daftar pesan anonim yang diterima oleh user yang sedang login. Response menyertakan pertanyaan asal pesan.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Nomor halaman.',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Jumlah data per halaman.',
    example: 10,
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['asc', 'desc'],
    description: 'Urutan berdasarkan waktu pesan dibuat.',
    example: 'desc',
  })
  @ApiQuery({
    name: 'questionId',
    required: false,
    description: 'Filter inbox berdasarkan ID pertanyaan tertentu.',
    example: '4ad61e3e-7056-4d6b-b6f9-f7e73532de22',
  })
  @UseGuards(AuthGuard)
  @Get()
  async getUserMessages(
    @User() user: UserInRequest,
    @Query() q: GetUserMessageDto,
  ) {
    return await this.messagesService.getUserMessage(user.id, q);
  }

  @ApiOperation({
    summary: 'Kirim pesan anonim',
    description:
      'Mengirim pesan anonim ke pertanyaan milik user tertentu. Endpoint ini bersifat publik dan tidak membutuhkan token.',
  })
  @ApiParam({
    name: 'receiverUsername',
    description: 'Username penerima pesan anonim.',
    example: 'johnz11',
  })
  @ApiParam({
    name: 'questionId',
    description: 'ID pertanyaan milik penerima.',
    example: '4ad61e3e-7056-4d6b-b6f9-f7e73532de22',
  })
  @Post(':receiverUsername/questions/:questionId')
  async sendMessage(
    @Param('receiverUsername') receiverUsername: string,
    @Param('questionId', ParseUUIDPipe) questionId: string,
    @Body() data: SendMessageDto,
  ) {
    return await this.messagesService.sendMessage(
      receiverUsername,
      questionId,
      data,
    );
  }

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Ambil detail pesan',
    description:
      'Mengambil detail pesan anonim berdasarkan ID. User hanya dapat melihat pesan miliknya sendiri.',
  })
  @ApiParam({
    name: 'messageId',
    description: 'ID pesan yang ingin dilihat.',
    example: 'b2e58c9e-6f38-4b90-93c1-0f7b822b6ef5',
  })
  @UseGuards(AuthGuard)
  @Get(':messageId')
  async getMessageDetail(
    @User() user: UserInRequest,
    @Param('messageId', ParseUUIDPipe) messageId: string,
  ) {
    return await this.messagesService.getMessageDetail(user.id, messageId);
  }

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Hapus pesan',
    description:
      'Menghapus pesan anonim berdasarkan ID. User hanya dapat menghapus pesan miliknya sendiri.',
  })
  @ApiParam({
    name: 'messageId',
    description: 'ID pesan yang ingin dihapus.',
    example: 'b2e58c9e-6f38-4b90-93c1-0f7b822b6ef5',
  })
  @UseGuards(AuthGuard)
  @Delete(':messageId')
  async deleteMessage(
    @User() user: UserInRequest,
    @Param('messageId', ParseUUIDPipe) messageId: string,
  ) {
    return await this.messagesService.deleteMessage(user.id, messageId);
  }
}
