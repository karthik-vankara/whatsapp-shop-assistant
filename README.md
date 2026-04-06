# WhatsApp Shop Assistant

An AI-powered system that helps small kirana store owners automatically respond to customer queries and capture orders via WhatsApp.

---

## Overview

WhatsApp Shop Assistant acts as a virtual shop assistant for small kirana (general) stores. Customers can send messages in Telugu/English mix to inquire about prices, check product availability, and place orders - all through WhatsApp.

### Key Features

- **AI-Powered Intent Detection**: Automatically understands customer messages (price queries, orders, availability checks)
- **Entity Extraction**: Extracts product names and quantities from natural language
- **Natural Responses**: Conversational replies in Telugu-English mix
- **Order Capture**: Automatically captures and stores orders
- **Local Product Data**: Products loaded from CSV file (Phase 1)
- **Google Sheets Ready**: Easy to switch to Google Sheets for product management (Phase 2+)

---

## Architecture

The system follows **clean architecture principles** with clear separation of concerns:

```
Input Layer → Domain Layer → Integration Layer
```

### Key Components

- **Message Controller**: Handles HTTP requests
- **Message Processor**: Orchestrates the flow
- **Intent Detector**: AI-based intent detection (OpenAI)
- **Product Lookup**: Local CSV data (Phase 1) / Google Sheets (Phase 2+)
- **Order Handler**: Order capture and in-memory storage
- **Response Generator**: Natural language responses

### Extensibility

- **LLM Swappable**: AI layer supports multiple providers (OpenAI, Gemini, Claude)
- **Data Layer Replaceable**: Product source can switch from Sheets to DB
- **Messaging Flexible**: Ready for WhatsApp Business API integration

---

## API Endpoints

### POST /message

Process a customer message and get AI response.

**Request:**
```json
{
  "customerId": "customer_123",
  "message": "rice price enti?",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Response:**
```json
{
  "response": "Rice (1kg) - ₹65. EMI ledu! Ready to order?",
  "intent": "PRICE_QUERY",
  "entities": {
    "product": "rice",
    "quantity": null
  },
  "orderId": null,
  "timestamp": "2024-01-15T10:30:01Z"
}
```

### GET /orders

Retrieve all captured orders.

**Response:**
```json
{
  "orders": [
    {
      "id": "ord_abc123",
      "customerId": "customer_123",
      "product": "rice",
      "quantity": 2,
      "unit": "kg",
      "totalPrice": 130,
      "status": "pending",
      "createdAt": "2024-01-15T10:30:01Z"
    }
  ]
}
```

---

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **AI**: OpenAI GPT-4 (swappable)
- **Data Source**: Local CSV file (Phase 1), Google Sheets (Phase 2+)
- **Storage**: In-memory for orders

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key

### Installation

```bash
# Clone the repository
cd whatsapp-shop-assistant

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### Configuration

Edit `.env` with your credentials:

```env
# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Google Sheets
GOOGLE_SHEETS_SPREADSHEET_ID=your_spreadsheet_id
GOOGLE_SHEETS_CLIENT_EMAIL=your_service_account_email
GOOGLE_SHEETS_PRIVATE_KEY=your_private_key

# App
PORT=3000
NODE_ENV=development
```

### Products Data (CSV)

Products are loaded from `products-sheet-template/sample-products.csv`:

```
name,price,unit,inStock,aliases
rice,65,kg,true,"basmati,sona masuri"
sugar,45,kg,true,"cheeni,sakkar"
oil,180,liters,true,"tel,groundnut oil"
...
```

CSV columns:
- `name` - Product name
- `price` - Price in INR
- `unit` - Unit (kg, liters, pieces)
- `inStock` - true/false
- `aliases` - Comma-separated alternative names

For Phase 2+, this can be switched to Google Sheets.

### Running

```bash
# Development
npm run dev

# Build
npm run build

# Start production
npm start
```

---

## Testing with cURL

```bash
# Test price query
curl -X POST http://localhost:3000/message \
  -H "Content-Type: application/json" \
  -d '{"customerId":"cust_1","message":"rice price enti?","timestamp":"2024-01-15T10:30:00Z"}'

# Test order
curl -X POST http://localhost:3000/message \
  -H "Content-Type: application/json" \
  -d '{"customerId":"cust_1","message":"2kg rice pampu","timestamp":"2024-01-15T10:30:00Z"}'

# Get orders
curl http://localhost:3000/orders
```

---

## Project Structure

```
src/
├── config/           # Configuration
├── controllers/      # HTTP handlers
├── domain/
│   ├── entities/     # Domain models
│   └── services/     # Business logic
├── integrations/
│   ├── llm/          # LLM providers
│   └── google-sheets/# Sheets adapter
├── infrastructure/    # Storage
├── types/            # TypeScript types
└── utils/            # Utilities
```

---

## Supported Message Types

### Price Queries
- "rice price enti?"
- "oil rate emiti?"
- "sugar多少钱?"

### Orders
- "2kg rice pampu"
- "oil 1 liter kavachu"
- "5 packets biscuits"

### Availability
- "oil unda?"
- "sugar available?"

---

## Response Examples

| Customer Message | System Response |
|------------------|-----------------|
| "rice price enti?" | "Rice (1kg) - ₹65. EMI ledu! Ready to order?" |
| "2kg rice pampu" | "Confirm: 2kg Rice - ₹130. Order confirm aypoindi?" |
| "oil unda?" | "Oil 1 liter - ₹180. In stock! Order cheste?" |
| "sugar lekapo" | "Sugar 1kg - ₹45. Confirm aypoindi?" |

---

## Phase Roadmap

### Phase 1 (Current) ✅
- Simulated WhatsApp via REST API
- Core AI processing
- Order capture

### Phase 2 📋
- WhatsApp Business API integration
- Webhook handling

### Phase 3 📋
- Multi-shop support (SaaS)
- Authentication
- Per-shop product catalogs

### Phase 4 📋
- Advanced AI features
- Recommendations
- Analytics
- Customer insights

---

## License

MIT
