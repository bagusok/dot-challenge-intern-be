import { Injectable } from '@nestjs/common';
import { ApiResponse } from 'src/common/utils/api-response';
import { DatabaseService } from 'src/database/database.service';
import { users } from 'src/database/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async me(userId: string) {
    const user = await this.databaseService.db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        username: users.username,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .get();

    return ApiResponse.success(user, 'User profile retrieved successfully');
  }
}
