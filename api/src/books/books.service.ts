import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(genreId?: string, search?: string, page = 1, limit = 20) {
    const where: Prisma.BookWhereInput = {};
    if (genreId) {
      where.genreId = Number(genreId);
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.book.findMany({
      where,
      include: { genre: true },
      skip: (page - 1) * limit,
      take: Number(limit),
    });
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });

    if (!book) {
      throw new NotFoundException(`Book with id ${id} not found`);
    }

    return book;
  }

  async create(dto: CreateBookDto) {
    return this.prisma.book.create({
      data: dto,
      include: { genre: true },
    });
  }

  async update(id: number, dto: UpdateBookDto) {
    const existing = await this.prisma.book.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Book with id ${id} not found`);
    }

    return this.prisma.book.update({
      where: { id },
      data: dto,
      include: { genre: true },
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.book.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Book with id ${id} not found`);
    }

    return this.prisma.book.delete({
      where: { id },
      include: { genre: true },
    });
  }
}
