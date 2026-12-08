import { Controller, Get, Inject, Param, ParseIntPipe, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';
import { readFilters } from './service-filters.js';

@Controller()
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalog: CatalogService) {}

  @Get('categories')
  categories() {
    return this.catalog.categories();
  }

  @Get('services')
  services(@Query() query: Record<string, unknown>) {
    return this.catalog.services(readFilters(query));
  }

  @Get('services/:id')
  service(@Param('id', ParseIntPipe) id: number) {
    return this.catalog.service(id);
  }
}
