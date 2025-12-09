import { IsOptional, IsIn } from 'class-validator';
import * as productEntity from '../../domain/entities/product.entity';

export class ProductFilterDto {
  @IsOptional()
  @IsIn(['FUTBOL', 'BASKET', 'RUNNING', 'GYM'])
  category?: productEntity.Category;
}
