import { Controller, Get, Headers, Query, UseGuards } from '@nestjs/common';
import { PaginationDto } from '../../../application/dto/pagination.dto';
import { ProductFilterDto } from '../../../application/dto/product-filter.dto';
import { ListProductsUseCase } from 'src/application/use-cases/list-products.usecase';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('products')
export class ProductsController {
  constructor(private readonly listProducts: ListProductsUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  list(
    @Headers() headers: Record<string, any>,
    @Query() pagination: PaginationDto,
    @Query() filter: ProductFilterDto,
  ) {
    return this.listProducts.execute({
      page: pagination.page,
      limit: pagination.limit,
      category: filter.category,
    });
  }
}
