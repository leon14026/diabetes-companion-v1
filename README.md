# Diabetes Companion

An AI-powered diabetes management application that helps users understand their medical lab reports and track HbA1c trends over time.

## Features

- **PDF Report Upload** - Upload medical lab reports in PDF format
- **AI-Powered Analysis** - Uses Claude AI to generate patient-friendly summaries and actionable health advice
- **HbA1c Extraction** - Automatically extracts HbA1c values from reports
- **Trend Tracking** - Visualizes HbA1c readings over time with interactive charts
- **Interactive Chat** - Ask questions about your report and get AI-powered answers
- **Secure Storage** - Stores reports and analysis in Supabase database

## Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript, Tailwind CSS, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: Supabase (PostgreSQL)
- **AI**: Anthropic Claude API
- **PDF Processing**: pdf-parse

## Project Structure

```
diabetes-companion/
├── backend/
│   ├── server.js              # Express server entry point
│   ├── package.json           # Backend dependencies
│   ├── .env.example           # Environment variables template
│   ├── middleware/
│   │   └── authMiddleware.js  # Authentication middleware
│   ├── services/
│   │   ├── anthropicService.js # Claude AI integration
│   │   ├── pdfService.js       # PDF text extraction
│   │   └── supabaseClient.js   # Database client
│   └── uploads/               # Temporary file storage
├── frontend/
│   ├── index.html             # Main UI
│   └── app.js                 # Client-side logic
├── supabase-schema.sql        # Database schema
├── .gitignore
└── README.md
```

## Setup

### Prerequisites

- Node.js (v18+)
- Supabase account
- Anthropic API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/diabetes-companion.git
   cd diabetes-companion
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```
   ANTHROPIC_API_KEY=your_anthropic_api_key
   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_anon_key
   PORT=4000
   FRONTEND_ORIGIN=http://localhost:5500
   ```

5. Set up Supabase database:
   - Go to your Supabase project dashboard
   - Open SQL Editor
   - Copy and paste the contents of `supabase-schema.sql`
   - Run the query to create all tables

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   node server.js
   ```

2. Open `frontend/index.html` in your browser (or use Live Server extension in VS Code)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/api/upload-report` | Upload PDF and get AI analysis |
| POST | `/api/chat` | Chat with AI about your report |

## Database Tables

| Table | Description |
|-------|-------------|
| `reports` | Stores uploaded medical reports |
| `ai_summaries` | Stores AI-generated summaries and advice |
| `hba1c_readings` | Stores HbA1c reading history for trends |
| `chat_messages` | Stores chat conversation history |
| `daily_updates` | Stores daily health updates (optional) |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key for Claude |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_KEY` | Your Supabase anon/public key |
| `PORT` | Backend server port (default: 4000) |
| `FRONTEND_ORIGIN` | Frontend URL for CORS |

## Usage

1. Open the application in your browser
2. Select your condition (Diabetes)
3. Enter your age
4. Upload a PDF lab report
5. Select the report date
6. Click "Upload & Analyze Report"
7. View the AI-generated summary, advice, and HbA1c trends
8. Use the chat feature to ask questions about your report

## Medical Disclaimer

This application is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult your healthcare provider for medical decisions.

## License

MIT
