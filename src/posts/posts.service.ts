import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { CreatePostDto } from './create-post.dto';
import { Post } from './post.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly posts: Repository<Post>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async create(dto: CreatePostDto): Promise<Post> {
    const author = await this.users.findOneBy({ id: dto.userId });

    if (!author) {
      throw new NotFoundException(`User ${dto.userId} not found`);
    }

    const post = this.posts.create({
      title: dto.title,
      content: dto.content,
      author,
    });

    return this.posts.save(post);
  }

  findAll(title?: string): Promise<Post[]> {
    const query = this.posts
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .orderBy('post.id', 'ASC');

    const search = title?.trim();

    if (search) {
      query.andWhere('LOCATE(:title, LOWER(post.title)) > 0', {
        title: search.toLowerCase(),
      });
    }

    return query.getMany();
  }
}