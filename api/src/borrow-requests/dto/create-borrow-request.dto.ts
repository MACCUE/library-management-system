import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class CreateBorrowRequestDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  bookId!: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  returnedAt?: string;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  ratePerDay?: number;
}
