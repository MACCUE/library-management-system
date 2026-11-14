import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.genre.findMany({
      orderBy: { name: 'asc' },
      include: { books: true },
    });
  }

  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });

    if (!genre) {
      throw new NotFoundException(`Genre with id ${id} not found`);
    }

    return genre;
  }

  async create(dto: CreateGenreDto) {
    const slug = dto.slug ?? dto.name.trim().toLowerCase().replace(/\s+/g, '-');

    return this.prisma.genre.create({
      data: {
        name: dto.name.trim(),
        slug,
      },
    });
  }

  async update(id: number, dto: UpdateGenreDto) {
    const existing = await this.prisma.genre.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Genre with id ${id} not found`);
    }

    const data: Prisma.GenreUpdateInput = {};
    if (dto.name !== undefined) {
      data.name = dto.name.trim();
    }
    if (dto.slug !== undefined) {
      data.slug = dto.slug.trim();
    }

    return this.prisma.genre.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.genre.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Genre with id ${id} not found`);
    }

    return this.prisma.genre.delete({ where: { id } });
  }
}
