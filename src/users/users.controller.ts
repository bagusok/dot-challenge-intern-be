import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';
import { User, UserInRequest } from 'src/common/decorators/user.decorator';
import { UsersService } from './users.service';

@ApiTags('Pengguna')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiBearerAuth('bearerAuth')
  @ApiOperation({
    summary: 'Ambil profil user login',
    description:
      'Mengambil data profil user berdasarkan JWT token yang dikirim pada header Authorization.',
  })
  @UseGuards(AuthGuard)
  @Get('me')
  async me(@User() user: UserInRequest) {
    return await this.usersService.me(user.id);
  }
}
