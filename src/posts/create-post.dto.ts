import { IsInt, IsString, Length, Min } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @Length(1, 200)
  title!: string;

  @IsString()
  @Length(1, 5000)
  content!: string;

  @IsInt()
  @Min(1)
  userId!: number;
}