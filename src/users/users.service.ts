import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto, UpdateUserDto } from './user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async createUser(dto: CreateUserDto): Promise<User> {
    return this.saveUser(this.users.create(dto));
  }

  getUsers(name?: string): Promise<User[]> {
    const query = this.users.createQueryBuilder('user').orderBy('user.id', 'ASC');
    const search = name?.trim();

    if (search) {
      query.andWhere('LOCATE(:name, LOWER(user.name)) > 0', {
        name: search.toLowerCase(),
      });
    }

    return query.getMany();
  }

  async getUserById(id: number): Promise<User> {
    const user = await this.users.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async updateUser(id: number, dto: UpdateUserDto): Promise<User> {
    const user = await this.getUserById(id);
    return this.saveUser(this.users.merge(user, dto));
  }

  async deleteUser(id: number): Promise<void> {
    try {
      const result = await this.users.delete(id);
      if (!result.affected) {
        throw new NotFoundException(`User ${id} not found`);
      }
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError.code === 'ER_ROW_IS_REFERENCED_2'
      ) {
        throw new ConflictException('Delete the user’s posts first');
      }
      throw error;
    }
  }

  private async saveUser(user: User): Promise<User> {
    try {
      return await this.users.save(user);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError.code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }
}