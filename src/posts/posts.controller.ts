import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post as HttpPost,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CreatePostDto } from './create-post.dto';
import { Post } from './post.entity';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @HttpPost()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(@Body() dto: CreatePostDto): Promise<Post> {
    return this.postsService.create(dto);
  }

  @Get()
  findAll(@Query('title') title?: unknown): Promise<Post[]> {
    if (title === undefined || typeof title === 'string') {
      return this.postsService.findAll(title);
    }

    throw new BadRequestException('title must be a single string');
  }
}