import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { normalizeTitle } from './database.js';
import { PrismaService } from './prisma.service.js';
import type { ServiceFilters } from './service-filters.js';

const serviceFields = {
  id: true,
  title: true,
  description: true,
  priceUah: true,
  durationMinutes: true,
  available: true,
  category: { select: { id: true, slug: true, name: true } },
} satisfies Prisma.RepairServiceSelect;

@Injectable()
export class CatalogService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async categories() {
    const data = await this.prisma.db.category.findMany({ orderBy: { id: 'asc' } });
    return { data };
  }

  async services(filters: ServiceFilters) {
    const where: Prisma.RepairServiceWhereInput = {};
    if (filters.category) where.category = { slug: filters.category };
    if (filters.maxPrice !== undefined) where.priceUah = { lte: filters.maxPrice };
    if (filters.available !== undefined) where.available = filters.available;
    if (filters.q) {
      // SQLite LIKE treats these characters specially. Search for the literal text.
      const search = normalizeTitle(filters.q).replace(/[\\%_]/g, '\\$&');
      where.searchTitle = { contains: search };
    }

    const data = await this.prisma.db.repairService.findMany({
      where,
      select: serviceFields,
      orderBy: [{ priceUah: 'asc' }, { id: 'asc' }],
    });
    return { data, count: data.length };
  }

  async service(id: number) {
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
      throw new NotFoundException('Послугу не знайдено.');
    }
    const data = await this.prisma.db.repairService.findUnique({ where: { id }, select: serviceFields });
    if (!data) throw new NotFoundException('Послугу не знайдено.');
    return { data };
  }
}
