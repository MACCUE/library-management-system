import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { BorrowRequestsService } from './borrow-requests.service.js';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestDto,
} from './dto/create-borrow-request.dto.js';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(
    @Req() req: { user: { id?: number; sub?: number; userId?: number } },
    @Body() dto: CreateBorrowRequestDto,
  ) {
    const userId = req.user.id ?? req.user.sub ?? req.user.userId ?? 1;
    return this.borrowRequestsService.create(userId, dto);
  }

  @Get()
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch(':id')
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}
