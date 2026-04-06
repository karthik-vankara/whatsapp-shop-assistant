import fs from 'fs';
import path from 'path';
import { Product } from '../../types';
import { logger } from '../../utils/logger';

export interface IProductRepository {
  findByName(name: string): Product | null;
  findByAlias(alias: string): Product | null;
  getAll(): Product[];
}

export class LocalProductRepository implements IProductRepository {
  private products: Product[] = [];

  constructor(dataPath?: string) {
    this.loadProducts(dataPath);
  }

  private loadProducts(dataPath?: string): void {
    const filePath = dataPath || path.join(__dirname, '../../../products-sheet-template/sample-products.csv');
    
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.trim().split('\n');
      const headers = lines[0].split(',');

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length < 2) continue;

        this.products.push({
          name: values[0]?.toString().toLowerCase().trim() || '',
          price: parseFloat(values[1]?.toString() || '0'),
          unit: values[2]?.toString().trim() || '',
          inStock: values[3]?.toString().toLowerCase() === 'true',
          aliases: values[4]?.toString().split(',').map(a => a.trim().toLowerCase()) || [],
        });
      }

      logger.info(`Loaded ${this.products.length} products from local CSV`);
    } catch (error) {
      logger.error('Failed to load products from local CSV', { error });
      this.products = [];
    }
  }

  findByName(name: string): Product | null {
    const normalizedName = name.toLowerCase().trim();
    return this.products.find(p => p.name === normalizedName) || null;
  }

  findByAlias(alias: string): Product | null {
    const normalizedAlias = alias.toLowerCase().trim();
    return this.products.find(p => p.aliases.includes(normalizedAlias)) || null;
  }

  findProduct(query: string): Product | null {
    const result = this.findByName(query);
    if (result) return result;
    return this.findByAlias(query);
  }

  getAll(): Product[] {
    return [...this.products];
  }
}
