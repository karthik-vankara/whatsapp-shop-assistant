import dotenv from 'dotenv';

dotenv.config();

interface Config {
  openai: {
    apiKey: string;
    model: string;
  };
  googleSheets: {
    spreadsheetId: string;
    clientEmail: string;
    privateKey: string;
  };
  app: {
    port: number;
    nodeEnv: string;
  };
}

const config: Config = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4',
  },
  googleSheets: {
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '',
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL || '',
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY || '',
  },
  app: {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  },
};

export default config;
