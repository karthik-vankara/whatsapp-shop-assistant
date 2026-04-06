# WhatsApp Shop Assistant - Phase 1 Implementation Plan

## Product Overview

WhatsApp Shop Assistant is an AI-powered system that helps small kirana store owners automatically respond to customer queries and capture orders via WhatsApp.

### Core Functionality

Customers send messages in Telugu/English mix:
- "rice price enti?" (price queries)
- "2kg rice pampu" (orders)
- "oil unda?" (availability checks)

System responds naturally with:
- Intent detection (PRICE_QUERY, ORDER, UNKNOWN)
- Entity extraction (product name, quantity)
- Product lookup from local CSV file (Phase 1) / Google Sheets (Phase 2+)
- Order capture
- Natural conversational responses (Telugu + English)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        INPUT LAYER                               │
│  ┌─────────────┐    ┌─────────────┐                             │
│  │  REST API   │    │  Chat UI    │                             │
│  └──────┬──────┘    └──────┬──────┘                             │
│         └────────────┬─────┘                                    │
│                      ▼                                          │
│              ┌───────────────┐                                  │
│              │ MessageController│                               │
│              └───────┬───────┘                                  │
└──────────────────────┼──────────────────────────────────────────┘
                       ▼
┌──────────────────────┼──────────────────────────────────────────┐
│              DOMAIN LAYER (Core Business Logic)                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              MessageProcessor Service                       ││
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐               ││
│  │  │  AI       │  │ Product   │  │ Order     │               ││
│  │  │  Service  │  │ Service   │  │ Service   │               ││
│  │  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘               ││
│  │        └──────────┬───┘              │                      ││
│  │                   ▼                  ▼                      ││
│  │           ┌───────────────┐  ┌───────────────┐               ││
│  │           │ResponseService│  │    Storage    │               ││
│  │           └───────────────┘  └───────────────┘               ││
│  └─────────────────────────────────────────────────────────────┘│
└──────────────────────┼──────────────────────────────────────────┘
                       ▼
┌──────────────────────┼──────────────────────────────────────────┐
│              INTEGRATION LAYER (External Dependencies)          │
│  ┌───────────────┐    ┌───────────────┐                         │
│  │  Local CSV    │    │ LLM Provider  │                         │
│  │  (Phase 1)    │    │   (OpenAI)    │                         │
│  └───────────────┘    └───────────────┘                         │
│  ┌───────────────┐                                               │
│  │ Google Sheets │                                               │
│  │   (Phase 2+)  │                                               │
│  └───────────────┘                                               │
└──────────────────────────────────────────────────────────────────┘
```

---

## Folder Structure

```
whatsapp-shop-assistant/
├── src/
│   ├── config/
│   │   └── index.ts              # Configuration management
│   │
│   ├── controllers/
│   │   └── message.controller.ts # HTTP request handling
│   │
│   ├── domain/
│   │   └── services/
│   │       ├── message.processor.ts  # Orchestrates the flow
│   │       ├── intent.detector.ts     # AI intent detection
│   │       ├── product.lookup.ts     # Product data access
│   │       ├── order.handler.ts      # Order capture
│   │       └── response.generator.ts # Natural language responses
│   │
│   ├── integrations/
│   │   ├── llm/
│   │   │   ├── llm.provider.ts       # Interface/abstraction
│   │   │   └── openai.provider.ts    # OpenAI implementation
│   │   │
│   │   └── google-sheets/           # For Phase 2+
│   │       └── google-sheets.adapter.ts
│   │
│   ├── infrastructure/
│   │   └── storage/
│   │       ├── order.repository.ts   # In-memory order storage
│   │       └── product.repository.ts # Local CSV product data
│   │
│   ├── types/
│   │   └── index.ts                  # TypeScript interfaces
│   │
│   └── utils/
│       └── logger.ts
│
├── products-sheet-template/
│   └── sample-products.csv
│
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## API Contract

### POST /message

**Request:**
```json
{
  "customerId": "string",
  "message": "string",
  "timestamp": "ISO8601 string"
}
```

**Response:**
```json
{
  "response": "string",
  "intent": "PRICE_QUERY | ORDER | UNKNOWN",
  "entities": {
    "product": "string | null",
    "quantity": "number | null"
  },
  "orderId": "string | null",
  "timestamp": "ISO8601 string"
}
```

### GET /orders

**Response:**
```json
{
  "orders": Order[]
}
```

---

## AI Prompt Design

### Intent Detection + Entity Extraction

```
You are a shop assistant for a Kirana store. Analyze customer messages.

CUSTOMER MESSAGE: {userMessage}

Extract:
1. INTENT: Classify as PRICE_QUERY, ORDER, or UNKNOWN
2. ENTITIES: Product name (normalized), Quantity + unit
3. CONFIDENCE: 0-1

Respond in JSON format.
```

### Response Generation Prompt

```
Generate natural Telugu-English mix responses.
Keep short (1-2 sentences).
Be conversational.
Confirm orders clearly.
```

---

## Data Flow

1. POST /message received
2. MessageController validates request
3. MessageProcessor receives raw message
4. IntentDetector calls LLM → gets intent + entities
5. If ORDER: OrderHandler checks stock → creates order → confirms
6. If PRICE_QUERY: ProductLookup finds product → creates price reply
7. If UNKNOWN: ResponseGenerator asks for clarification
8. Return response to customer

---

## Key Interfaces

```typescript
enum IntentType {
  PRICE_QUERY = 'PRICE_QUERY',
  ORDER = 'ORDER',
  UNKNOWN = 'UNKNOWN'
}

interface ParsedIntent {
  intent: IntentType;
  product: string | null;
  quantity: number | null;
  unit: string | null;
  confidence: number;
}

interface Product {
  name: string;
  price: number;
  unit: string;
  inStock: boolean;
  aliases: string[];
}

interface Order {
  id: string;
  customerId: string;
  product: string;
  quantity: number;
  unit: string;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: Date;
}

interface IAIProvider {
  analyze(message: string): Promise<ParsedIntent>;
  generateResponse(context: ResponseContext): Promise<string>;
}

interface IProductRepository {
  findByName(name: string): Promise<Product | null>;
  findByAlias(alias: string): Promise<Product | null>;
  getAll(): Promise<Product[]>;
}

interface IOrderRepository {
  create(order: Omit<Order, 'id'>): Promise<Order>;
  findByCustomer(customerId: string): Promise<Order[]>;
  getAll(): Promise<Order[]>;
}
```

---

## Edge Cases

| Scenario | Handling |
|----------|----------|
| Product not found | Suggest alternatives, ask for clarification |
| Out of stock | Inform customer, suggest when available |
| Ambiguous quantity | Ask for clarification in Telugu |
| Multiple products | Process first, ask to clarify rest |
| Very low confidence | Ask customer to rephrase |
| Empty message | Return greeting/prompt |
| Order out-of-stock | Confirm partial or suggest alternatives |
| No product in query | Ask which product |

---

## Trade-offs & Decisions

| Decision | Rationale |
|----------|-----------|
| In-memory orders | Simplicity; swap to SQLite in Phase 2 via repository pattern |
| Local CSV for products (Phase 1) | No setup needed for MVP; Google Sheets ready for Phase 2 |
| Single product per message | Keep Phase 1 simple; multi-product is Phase 2 |
| Telugu transliteration | LLM handles Telugu typed in English script |
| OpenAI as default LLM | Reliable for intent extraction; swappable abstraction |
| No auth in Phase 1 | MVP focus; Phase 3 adds auth |

---

## Implementation Steps

1. Setup: Initialize Node.js + TypeScript + Express
2. Config: Create config management (env vars)
3. Data Layer: Implement local CSV product repository
4. Domain: Build product lookup + order storage
5. AI Layer: Create LLM abstraction + implement OpenAI
6. Core Logic: Build message processor pipeline
7. API: Wire up REST endpoint
8. Testing: Basic integration test with mock data

---

## Phase Roadmap

### Phase 1 (Current)
- Simulated WhatsApp (REST API)
- Core AI + order flow

### Phase 2
- WhatsApp Business API (Twilio)
- Webhook handling

### Phase 3
- Multi-shop support (SaaS)
- Authentication
- Per-shop catalogs

### Phase 4
- Advanced AI features
- Recommendations
- Analytics
- Customer insights
