import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    search?: string;
    title?: string;
    author?: string;
    genre?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 10);
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {};

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { author: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.title) {
      where.title = { contains: query.title, mode: 'insensitive' };
    }

    if (query.author) {
      where.author = { contains: query.author, mode: 'insensitive' };
    }

    if (query.genre) {
      where.genre = {
        OR: [
          { name: { contains: query.genre, mode: 'insensitive' } },
          { slug: { contains: query.genre, mode: 'insensitive' } },
        ],
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: { genre: true },
        orderBy: { title: 'asc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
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
      data: {
        title: dto.title.trim(),
        author: dto.author.trim(),
        description: dto.description?.trim(),
        isbn: dto.isbn.trim(),
        publishedYear: dto.publishedYear,
        genreId: dto.genreId,
        copies: dto.copies ?? 1,
      },
      include: { genre: true },
    });
  }

  async update(id: number, dto: UpdateBookDto) {
    const existing = await this.prisma.book.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Book with id ${id} not found`);
    }

    const data: Prisma.BookUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.author !== undefined) data.author = dto.author.trim();
    if (dto.description !== undefined) data.description = dto.description.trim();
    if (dto.isbn !== undefined) data.isbn = dto.isbn.trim();
    if (dto.publishedYear !== undefined) data.publishedYear = dto.publishedYear;
    if (dto.genreId !== undefined) {
      data.genre = { connect: { id: dto.genreId } };
    }
    if (dto.copies !== undefined) data.copies = dto.copies;

    return this.prisma.book.update({
      where: { id },
      data,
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
