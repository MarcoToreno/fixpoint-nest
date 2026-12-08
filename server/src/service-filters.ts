import { BadRequestException } from '@nestjs/common';

export interface ServiceFilters {
  q?: string;
  category?: string;
  maxPrice?: number;
  available?: boolean;
}

export function readFilters(query: Record<string, unknown>): ServiceFilters {
  const field = (key: string): string | undefined => {
    const value = query[key];
    if (value === undefined) return undefined;
    if (typeof value !== 'string') {
      throw new BadRequestException(`Параметр «${key}» можна вказати лише один раз.`);
    }
    return value.trim() || undefined;
  };

  const q = field('q');
  const category = field('category');
  const price = field('maxPrice');
  const status = field('available');

  if (q && q.length > 100) throw new BadRequestException('Пошук може містити до 100 символів.');
  if (category && !/^[a-z0-9-]{1,40}$/.test(category)) {
    throw new BadRequestException('Укажіть код категорії, наприклад phones.');
  }
  if (price && (!/^\d{1,6}$/.test(price) || Number(price) > 100000)) {
    throw new BadRequestException('Максимальна ціна має бути цілим числом від 0 до 100000.');
  }
  if (status && status !== 'true' && status !== 'false') {
    throw new BadRequestException('Доступність має бути true або false.');
  }
  return {
    q,
    category,
    maxPrice: price === undefined ? undefined : Number(price),
    available: status === undefined ? undefined : status === 'true',
  };
}
