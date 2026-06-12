import { Injectable } from '@nestjs/common';
import { and, asc, count, desc, eq } from 'drizzle-orm';
import { ApiResponse } from 'src/common/utils/api-response';
import { DatabaseService } from 'src/database/database.service';
import { messages, questions, users } from 'src/database/schema';
import { GetUserMessageDto } from './dto/get-user-message.dto';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class MessagesService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getUserMessage(userId: string, q: GetUserMessageDto) {
    const where = q.questionId
      ? and(
          eq(messages.receiverId, userId),
          eq(messages.questionId, q.questionId),
        )
      : eq(messages.receiverId, userId);

    const rows = await this.databaseService.db
      .select({
        id: messages.id,
        content: messages.content,
        createdAt: messages.createdAt,
        receiverId: messages.receiverId,
        questionId: questions.id,
        questionContent: questions.content,
      })
      .from(messages)
      .innerJoin(questions, eq(messages.questionId, questions.id))
      .where(where)
      .orderBy(
        q.sortBy === 'asc' ? asc(messages.createdAt) : desc(messages.createdAt),
      )
      .limit(q.limit)
      .offset((q.page - 1) * q.limit)
      .all();

    const userMessages = rows.map((message) => ({
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      receiverId: message.receiverId,
      question: {
        id: message.questionId,
        content: message.questionContent,
      },
    }));

    const [{ total }] = await this.databaseService.db
      .select({ total: count() })
      .from(messages)
      .where(where)
      .all();

    return ApiResponse.paginated(userMessages, total, q.page, q.limit);
  }

  async deleteMessage(userId: string, messageId: string) {
    const message = await this.databaseService.db
      .select()
      .from(messages)
      .where(eq(messages.id, messageId))
      .get();

    if (!message || message.receiverId !== userId) {
      return ApiResponse.error('Message not found or unauthorized');
    }

    await this.databaseService.db
      .delete(messages)
      .where(eq(messages.id, messageId))
      .run();

    return ApiResponse.success(null, 'Message deleted successfully');
  }

  async getMessageDetail(userId: string, messageId: string) {
    const message = await this.databaseService.db
      .select({
        id: messages.id,
        content: messages.content,
        createdAt: messages.createdAt,
        receiverId: messages.receiverId,
        questionId: questions.id,
        questionContent: questions.content,
      })
      .from(messages)
      .innerJoin(questions, eq(messages.questionId, questions.id))
      .where(eq(messages.id, messageId))
      .get();

    if (!message || message.receiverId !== userId) {
      return ApiResponse.error('Message not found or unauthorized');
    }

    return ApiResponse.success({
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      receiverId: message.receiverId,
      question: {
        id: message.questionId,
        content: message.questionContent,
      },
    });
  }

  async sendMessage(
    receiverUsername: string,
    questionId: string,
    data: SendMessageDto,
  ) {
    const receiver = await this.databaseService.db
      .select()
      .from(users)
      .where(eq(users.username, receiverUsername))
      .get();

    if (!receiver) {
      return ApiResponse.error('Receiver not found');
    }

    const question = await this.databaseService.db
      .select()
      .from(questions)
      .where(
        and(
          eq(questions.id, questionId),
          eq(questions.userId, receiver.id),
          eq(questions.isActive, true),
        ),
      )
      .get();

    if (!question) {
      return ApiResponse.error('Question not found');
    }

    await this.databaseService.db
      .insert(messages)
      .values({
        receiverId: receiver.id,
        questionId: question.id,
        content: data.content,
      })
      .run();
    return ApiResponse.success(null, 'Message sent successfully');
  }
}
