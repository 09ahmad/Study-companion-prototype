# AI Study Companion

An intelligent study assistant that helps students learn more effectively by providing AI-powered summaries, quizzes, adaptive learning, and visual knowledge graphs from their PDF documents.

## 🚀 Features

### Core Features
- **PDF Upload**: Upload single or multiple PDF documents
- **Interactive Chat**: Ask questions about your documents and get AI-powered answers
- **Smart Summaries**: Generate comprehensive summaries of your study materials
- **Quiz Generation**: Create multiple choice, fill-in-blank, and true/false questions
- **Adaptive Learning**: Get personalized content for topics you find challenging
- **Knowledge Graphs**: Visualize relationships between concepts
- **Performance Tracking**: Monitor your learning progress over time

### Advanced Features
- **Cross-Document Intelligence**: Questions that require knowledge from multiple documents
- **Weak Topic Detection**: Automatically identify areas needing improvement
- **Personalized Content**: Simplified explanations, analogies, and practice questions
- **Visual Learning Aids**: Mind maps and concept relationships
- **Mock Test Generation**: Comprehensive assessments across all topics

## 🛠️ Technology Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Express + Node.js + TypeScript
- **AI**: Google Gemini Pro API
- **Database**: In-memory storage (demo) / Supabase (production)
- **File Processing**: PDF-parse for text extraction
- **UI Components**: Radix UI + Lucide React icons

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key (free tier available)

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (frontend + backend)
npm run install:all
```

### 2. Environment Setup

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp env.example .env
```

Edit `.env` with your API keys:

```env
# Google Gemini API Key (get from: https://makersuite.google.com/app/apikey)
GOOGLE_API_KEY=your_gemini_api_key_here

# Server Configuration
PORT=3001
NODE_ENV=development
```

### 3. Start the Application

```bash
# Start both frontend and backend
npm run dev

# Or start individually:
# Backend: npm run dev:backend
# Frontend: npm run dev:frontend
```

### 4. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## 📚 How to Use

### 1. Upload Documents
- Navigate to the "Upload PDFs" tab
- Drag and drop or select PDF files
- Wait for processing to complete

### 2. Chat with Documents
- Select documents from the sidebar
- Go to "Chat" tab
- Ask questions about your documents
- Get AI-powered answers with source references

### 3. Generate Summaries
- Select documents
- Go to "Summary" tab
- Click "Generate Summary"
- Download or copy the summary

### 4. Take Quizzes
- Select documents
- Go to "Quiz" tab
- Generate a quiz with mixed question types
- Answer questions and get detailed feedback

### 5. Adaptive Learning
- Go to "Adaptive Learning" tab
- View weak topics from quiz performance
- Get personalized learning content
- Access simplified explanations and analogies

### 6. Knowledge Graphs
- Select documents
- Go to "Knowledge Graph" tab
- Generate visual concept maps
- Explore relationships between topics

## 🔧 API Endpoints

### Documents
- `POST /api/upload` - Upload PDF files
- `GET /api/documents` - Get all documents

### Chat
- `POST /api/chat` - Send message to AI
- `GET /api/chat/history` - Get chat history

### Summaries
- `POST /api/summary` - Generate document summary

### Quizzes
- `POST /api/quiz` - Generate quiz
- `POST /api/quiz/submit` - Submit quiz answers

### Adaptive Learning
- `POST /api/adaptive-learning` - Get adaptive content

### Knowledge Graphs
- `POST /api/knowledge-graph` - Generate knowledge graph

### Performance
- `GET /api/performance` - Get performance data

## 🎯 Demo Scenarios

### Scenario 1: Physics Study Session
1. Upload "Physics Chapter 1.pdf" and "Physics Chapter 2.pdf"
2. Chat: "What are Newton's laws?"
3. Generate summary of both chapters
4. Take a quiz combining both documents
5. View knowledge graph of physics concepts

### Scenario 2: Exam Preparation
1. Upload multiple study materials
2. Generate mock test across all topics
3. Identify weak areas from quiz results
4. Use adaptive learning for difficult topics
5. Track improvement over time

### Scenario 3: Concept Understanding
1. Upload textbook chapters
2. Ask specific questions about complex topics
3. Generate visual knowledge graphs
4. Get simplified explanations with analogies
5. Practice with targeted questions

## 🔒 Security Notes

- This is a demo/prototype version
- For production, implement proper authentication
- Add rate limiting and input validation
- Use secure file storage (not in-memory)
- Implement proper error handling

## 🚀 Production Deployment

### Backend Deployment
1. Set up Supabase database
2. Configure environment variables
3. Deploy to Vercel/Netlify/Railway
4. Set up file storage (AWS S3, etc.)

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to Vercel/Netlify
3. Configure API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Troubleshooting

### Common Issues

**PDF Upload Fails**
- Check file size (max 10MB)
- Ensure file is a valid PDF
- Check backend server is running

**AI Responses Slow**
- Gemini API has rate limits
- Large documents take longer to process
- Check your API key is valid

**Frontend Not Loading**
- Ensure backend is running on port 3001
- Check browser console for errors
- Verify API proxy configuration

### Getting Help

- Check the browser console for errors
- Verify API endpoints are accessible
- Ensure all environment variables are set
- Check network connectivity

## 🎉 Features Showcase

### For Students
- Upload lecture notes and textbooks
- Get instant answers to questions
- Create study summaries automatically
- Practice with AI-generated quizzes
- Identify and improve weak areas
- Visualize complex concepts

### For Educators
- Upload course materials
- Generate assessment questions
- Track student progress
- Create interactive learning experiences
- Provide personalized feedback

## 🔮 Future Enhancements

- [ ] Real-time collaboration
- [ ] Mobile app
- [ ] Voice interaction
- [ ] Advanced analytics
- [ ] Integration with LMS
- [ ] Multi-language support
- [ ] Advanced visualizations
- [ ] Gamification elements

---

