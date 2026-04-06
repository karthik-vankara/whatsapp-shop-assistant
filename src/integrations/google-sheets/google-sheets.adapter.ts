import { google, Auth } from 'googleapis';
import config from '../../config';
import { Product } from '../../types';
import { logger } from '../../utils/logger';

export interface ISpreadsheetAdapter {
  getProducts(): Promise<Product[]>;
}

export class GoogleSheetsAdapter implements ISpreadsheetAdapter {
  private spreadsheetId: string;

  constructor() {
    this.spreadsheetId = config.googleSheets.spreadsheetId;
  }

  private getClient(): Auth.JWT {
    return new Auth.JWT(
      config.googleSheets.clientEmail,
      undefined,
      config.googleSheets.privateKey.replace(/\\n/g, '\n'),
      ['https://www.googleapis.com/auth/spreadsheets.readonly']
    );
  }

  async getProducts(): Promise<Product[]> {
    try {
      const auth = this.getClient();
      const sheets = google.sheets({ version: 'v4', auth });

      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: 'Products!A2:F',
      });

      const rows = response.data.values || [];
      
      return rows.map((row: string[]) => ({
        name: row[0]?.toString().toLowerCase() || '',
        price: parseFloat(row[1]?.toString() || '0'),
        unit: row[2]?.toString() || '',
        inStock: row[3]?.toString().toLowerCase() === 'true',
        aliases: row[4]?.toString().split(',').map((a: string) => a.trim().toLowerCase()) || [],
      })).filter((p: Product) => p.name);
    } catch (error) {
      logger.error('Failed to fetch products from Google Sheets', { error });
      return [];
    }
  }
}
