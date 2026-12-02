import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestDto,
} from './dto/create-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const DEFAULT_FINE_RATE_PER_DAY = 1;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });
    if (!book) {
      throw new NotFoundException(`Book with ID ${dto.bookId} not found`);
    }

    const defaultDueDate =
      dto.dueDate ??
      new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        dueDate: new Date(defaultDueDate),
        status: BorrowStatus.PENDING,
      },
      include: {
        book: true,
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        book: true,
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }

    const nextDueDate = dto.dueDate ? new Date(dto.dueDate) : existing.dueDate;
    const returnedAt =
      dto.status === BorrowStatus.RETURNED
        ? dto.returnedAt
          ? new Date(dto.returnedAt)
          : (existing.returnedAt ?? new Date())
        : existing.returnedAt;

    const fineAmount =
      dto.status === BorrowStatus.RETURNED
        ? calculateFine(
            nextDueDate,
            returnedAt,
            dto.ratePerDay ?? DEFAULT_FINE_RATE_PER_DAY,
          )
        : existing.fineAmount;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate: nextDueDate,
        returnedAt,
        fineAmount,
      },
      include: {
        book: true,
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }
}
