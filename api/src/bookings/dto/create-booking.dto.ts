import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateBookingDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  spaceId?: number;

  @IsOptional()
  @IsString()
  space?: string;

  @IsDateString()
  startTime!: string;

  @IsDateString()
  endTime!: string;
}
