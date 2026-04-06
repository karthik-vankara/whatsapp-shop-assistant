import { Product } from '../../types';
import { LocalProductRepository } from '../../infrastructure/storage/product.repository';

export interface IProductRepository {
  findByName(name: string): Product | null;
  findByAlias(alias: string): Product | null;
  findProduct(query: string): Product | null;
  getAll(): Product[];
}

export class ProductLookupService implements IProductRepository {
  private productRepo: LocalProductRepository;

  constructor(productRepo?: LocalProductRepository) {
    this.productRepo = productRepo || new LocalProductRepository();
  }

  findByName(name: string): Product | null {
    return this.productRepo.findByName(name);
  }

  findByAlias(alias: string): Product | null {
    return this.productRepo.findByAlias(alias);
  }

  findProduct(query: string): Product | null {
    return this.productRepo.findProduct(query);
  }

  getAll(): Product[] {
    return this.productRepo.getAll();
  }
}
