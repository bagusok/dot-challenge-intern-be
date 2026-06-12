import { Injectable } from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { ApiResponse } from 'src/common/utils/api-response';
import { DatabaseService } from 'src/database/database.service';
import { questions } from 'src/database/schema';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';

@Injectable()
export class QuestionsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(userId: string, data: CreateQuestionDto) {
    const question = await this.databaseService.db
      .insert(questions)
      .values({
        userId,
        content: data.content,
      })
      .returning({
        id: questions.id,
        content: questions.content,
        isActive: questions.isActive,
        createdAt: questions.createdAt,
        updatedAt: questions.updatedAt,
      })
      .get();

    return ApiResponse.success(question, 'Question created successfully');
  }

  async findMine(userId: string) {
    const userQuestions = await this.databaseService.db
      .select({
        id: questions.id,
        content: questions.content,
        isActive: questions.isActive,
        createdAt: questions.createdAt,
        updatedAt: questions.updatedAt,
      })
      .from(questions)
      .where(eq(questions.userId, userId))
      .orderBy(desc(questions.createdAt))
      .all();

    return ApiResponse.success(
      userQuestions,
      'Questions retrieved successfully',
    );
  }

  async findPublic(questionId: string) {
    const question = await this.databaseService.db
      .select({
        id: questions.id,
        content: questions.content,
        isActive: questions.isActive,
        userId: questions.userId,
        createdAt: questions.createdAt,
        updatedAt: questions.updatedAt,
      })
      .from(questions)
      .where(eq(questions.id, questionId))
      .get();

    if (!question || !question.isActive) {
      return ApiResponse.error('Question not found');
    }

    return ApiResponse.success(question, 'Question retrieved successfully');
  }

  async update(userId: string, questionId: string, data: UpdateQuestionDto) {
    const question = await this.databaseService.db
      .select()
      .from(questions)
      .where(and(eq(questions.id, questionId), eq(questions.userId, userId)))
      .get();

    if (!question) {
      return ApiResponse.error('Question not found or unauthorized');
    }

    const updatedQuestion = await this.databaseService.db
      .update(questions)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(questions.id, questionId))
      .returning({
        id: questions.id,
        content: questions.content,
        isActive: questions.isActive,
        createdAt: questions.createdAt,
        updatedAt: questions.updatedAt,
      })
      .get();

    return ApiResponse.success(
      updatedQuestion,
      'Question updated successfully',
    );
  }

  async remove(userId: string, questionId: string) {
    const question = await this.databaseService.db
      .select()
      .from(questions)
      .where(and(eq(questions.id, questionId), eq(questions.userId, userId)))
      .get();

    if (!question) {
      return ApiResponse.error('Question not found or unauthorized');
    }

    await this.databaseService.db
      .update(questions)
      .set({
        isActive: false,
        updatedAt: new Date(),
      })
      .where(eq(questions.id, questionId))
      .run();

    return ApiResponse.success(null, 'Question deleted successfully');
  }
}
