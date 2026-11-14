import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Length, Min } from 'class-validator';

export class UpdateBookDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  author?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @Length(10, 17)
  isbn?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  publishedYear?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  genreId?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  copies?: number;
}
