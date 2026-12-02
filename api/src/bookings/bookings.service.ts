import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveSpace(dto: CreateBookingDto) {
    if (dto.spaceId) {
      const space = await this.prisma.space.findUnique({
        where: { id: dto.spaceId },
      });
      if (!space) {
        throw new NotFoundException(`Space with ID ${dto.spaceId} not found`);
      }
      return space;
    }

    if (dto.space) {
      return this.prisma.space.upsert({
        where: { name: dto.space },
        update: {},
        create: { name: dto.space, capacity: 4 },
      });
    }

    throw new BadRequestException('Either spaceId or space must be provided');
  }

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      throw new BadRequestException('endTime must be after startTime');
    }

    const space = await this.resolveSpace(dto);

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: space.id,
        status: { not: BookingStatus.CANCELLED },
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked for the selected time window',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: space.id,
        startTime: start,
        endTime: end,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      orderBy: { startTime: 'asc' },
      include: {
        space: true,
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }
}
