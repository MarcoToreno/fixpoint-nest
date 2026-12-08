import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { openDatabase } from './database.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  readonly db = openDatabase();

  async onModuleInit() {
    await this.db.$connect();
  }

  async onModuleDestroy() {
    await this.db.$disconnect();
  }
}
