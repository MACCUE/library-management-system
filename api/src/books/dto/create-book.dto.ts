import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Length, Min } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  @Length(10, 17)
  isbn: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  publishedYear?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Transform(({ value }) => Number(value))
  genreId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  copies?: number;
}
