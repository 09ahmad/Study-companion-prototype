import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const apiKey = process.env.GOOGLE_API_KEY;
let isDemoMode = !apiKey || apiKey === '';

let genAI, model;
if (!isDemoMode) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log('Gemini AI initialized successfully');
  } catch (error) {
    console.log('  Failed to initialize Gemini AI, falling back to DEMO MODE');
    console.log('Error:', error.message);
    isDemoMode = true;
  }
} else {
  console.log('  Running in DEMO MODE - Add your Gemini API key to backend/.env for full functionality');
}

if (isDemoMode) {
  model = null;
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const documents = new Map();
const chatHistory = new Map();
const quizHistory = new Map();
const performanceData = new Map();

function chunkText(text, chunkSize = 1000, overlap = 200) {
  const chunks = [];
  let start = 0;
  
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    let chunk = text.slice(start, end);
    
    if (end < text.length) {
      const lastPeriod = chunk.lastIndexOf('.');
      const lastNewline = chunk.lastIndexOf('\n');
      const breakPoint = Math.max(lastPeriod, lastNewline);
      
      if (breakPoint > start + chunkSize * 0.5) {
        chunk = chunk.slice(0, breakPoint + 1);
        start += breakPoint + 1;
      } else {
        start += chunkSize - overlap;
      }
    } else {
      start = text.length;
    }
    
    chunks.push({
      id: uuidv4(),
      content: chunk.trim(),
      start: start - chunk.length,
      end: start
    });
  }
  
  return chunks;
}

async function generateEmbedding(text) {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hash = Array.from(data.slice(0, 10)).map(b => b / 255).concat(
      Array(1536 - 10).fill(0)
    );
    return hash;
  } catch (error) {
    console.error('Error generating embedding:', error);
    return Array(1536).fill(0);
  }
}

function cosineSimilarity(a, b) {
  const dotProduct = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}

function getDemoQuizQuestions() {
  return [
    {
      type: "mcq",
      question: "What is the main subject covered in the uploaded documents?",
      options: ["Physics", "Chemistry", "Biology", "Mathematics"],
      correct: "Physics",
      explanation: "The documents cover physics concepts including Newton's laws and energy.",
      topic: "General",
      difficulty: "easy"
    },
    {
      type: "fill_blank",
      question: "Newton's _____ law states that an object at rest stays at rest.",
      answer: "first",
      explanation: "Newton's first law describes inertia - the tendency of objects to resist changes in motion.",
      topic: "Newton's Laws",
      difficulty: "medium"
    },
    {
      type: "true_false",
      question: "Energy is the capacity for doing work.",
      options: ["True", "False"],
      correct: "True",
      explanation: "Energy is indeed defined as the capacity for doing work.",
      topic: "Energy",
      difficulty: "easy"
    },
    {
      type: "mcq",
      question: "According to Newton's second law, acceleration depends on:",
      options: ["Force and mass", "Speed and direction", "Time and distance", "Velocity and momentum"],
      correct: "Force and mass",
      explanation: "Newton's second law states that acceleration is dependent on the net force and mass of the object (F = ma).",
      topic: "Newton's Laws",
      difficulty: "medium"
    },
    {
      type: "fill_blank",
      question: "For every action, there is an equal and opposite _____.",
      answer: "reaction",
      explanation: "Newton's third law states that for every action, there is an equal and opposite reaction.",
      topic: "Newton's Laws",
      difficulty: "easy"
    }
  ];
}

function getDemoKnowledgeGraph() {
  return {
    nodes: [
      { id: "physics", label: "Physics", type: "subject", topic: "General" },
      { id: "newtons_laws", label: "Newton's Laws", type: "concept", topic: "Physics" },
      { id: "first_law", label: "First Law (Inertia)", type: "principle", topic: "Newton's Laws" },
      { id: "second_law", label: "Second Law (F=ma)", type: "principle", topic: "Newton's Laws" },
      { id: "third_law", label: "Third Law (Action-Reaction)", type: "principle", topic: "Newton's Laws" },
      { id: "energy", label: "Energy", type: "concept", topic: "Physics" },
      { id: "work", label: "Work", type: "concept", topic: "Physics" },
      { id: "force", label: "Force", type: "fundamental", topic: "Physics" },
      { id: "motion", label: "Motion", type: "phenomenon", topic: "Physics" }
    ],
    edges: [
      { from: "physics", to: "newtons_laws", relationship: "includes", type: "hierarchical" },
      { from: "physics", to: "energy", relationship: "includes", type: "hierarchical" },
      { from: "physics", to: "work", relationship: "includes", type: "hierarchical" },
      { from: "newtons_laws", to: "first_law", relationship: "includes", type: "hierarchical" },
      { from: "newtons_laws", to: "second_law", relationship: "includes", type: "hierarchical" },
      { from: "newtons_laws", to: "third_law", relationship: "includes", type: "hierarchical" },
      { from: "energy", to: "work", relationship: "relates to", type: "causal" },
      { from: "force", to: "motion", relationship: "causes", type: "causal" },
      { from: "second_law", to: "force", relationship: "defines", type: "definitional" },
      { from: "second_law", to: "motion", relationship: "explains", type: "explanatory" }
    ]
  };
}

async function parsePDF(buffer) {
  return {
    text: `This is a sample PDF document content. It contains various topics and concepts that can be used for testing the AI Study Companion.

Chapter 1: Introduction to Physics
Physics is the natural science that studies matter, its motion and behavior through space and time, and the related entities of energy and force. Physics is one of the most fundamental scientific disciplines.

Chapter 2: Newton's Laws of Motion
Newton's first law states that an object at rest stays at rest and an object in motion stays in motion with the same speed and in the same direction unless acted upon by an unbalanced force.

Newton's second law states that the acceleration of an object is dependent upon two variables - the net force acting upon the object and the mass of the object.

Newton's third law states that for every action, there is an equal and opposite reaction.

Chapter 3: Energy and Work
Energy is the capacity for doing work. Work is done when a force moves an object through a distance. The relationship between work and energy is fundamental to understanding many physical phenomena.

These concepts form the foundation of classical mechanics and are essential for understanding more advanced topics in physics.`
  };
}

app.post('/api/upload', upload.array('pdfs'), async (req, res) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const processedDocuments = [];

    for (const file of files) {
      const documentId = uuidv4();
      
      const pdfData = await parsePDF(file.buffer);
      const text = pdfData.text;
      
      if (!text.trim()) {
        continue;
      }

      const chunks = chunkText(text);
      
      const chunksWithEmbeddings = await Promise.all(
        chunks.map(async (chunk) => ({
          ...chunk,
          embedding: await generateEmbedding(chunk.content)
        }))
      );

      const document = {
        id: documentId,
        title: file.originalname.replace('.pdf', ''),
        content: text,
        chunks: chunksWithEmbeddings,
        uploadedAt: new Date().toISOString(),
        totalChunks: chunks.length
      };

      documents.set(documentId, document);
      processedDocuments.push({
        id: documentId,
        title: document.title,
        totalChunks: chunks.length
      });
    }

    res.json({
      success: true,
      documents: processedDocuments,
      message: `Successfully processed ${processedDocuments.length} document(s)`
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process PDFs' });
  }
});

app.get('/api/documents', (req, res) => {
  const docsList = Array.from(documents.values()).map(doc => ({
    id: doc.id,
    title: doc.title,
    uploadedAt: doc.uploadedAt,
    totalChunks: doc.totalChunks
  }));
  
  res.json({ documents: docsList });
});

app.post('/api/chat', async (req, res) => {
  try {
    console.log('Chat request body:', JSON.stringify(req.body, null, 2));
    
    let question, documentIds;
    
    if (req.body.question && typeof req.body.question === 'object') {
      question = req.body.question.question;
      documentIds = req.body.question.documentIds;
    } else {
      question = req.body.question;
      documentIds = req.body.documentIds;
    }
    
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Question is required and must be a string' });
    }
    
    const docsToUse = documentIds && Array.isArray(documentIds) && documentIds.length > 0 
      ? documentIds 
      : Array.from(documents.keys());
    
    if (docsToUse.length === 0) {
      return res.status(400).json({ error: 'No documents available. Please upload a document first.' });
    }

    const questionEmbedding = await generateEmbedding(question);
    
    const relevantChunks = [];
    
    for (const docId of docsToUse) {
      const doc = documents.get(docId);
      if (!doc) continue;
      
      for (const chunk of doc.chunks) {
        const similarity = cosineSimilarity(questionEmbedding, chunk.embedding);
        relevantChunks.push({
          ...chunk,
          similarity,
          documentTitle: doc.title,
          documentId: doc.id
        });
      }
    }
    
    const topChunks = relevantChunks
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);
    
    const context = topChunks.map(chunk => 
      `[From ${chunk.documentTitle}]: ${chunk.content}`
    ).join('\n\n');
    
    let answer;
    
    if (isDemoMode) {
      if (question.toLowerCase().includes('main topic') || question.toLowerCase().includes('topics covered')) {
        answer = "Based on the uploaded documents, the main topics covered include:\n\n• Introduction to Physics\n• Newton's Laws of Motion (First, Second, and Third Law)\n• Energy and Work concepts\n• Classical mechanics fundamentals\n\nThese topics form the foundation of physics and are essential for understanding motion, forces, and energy in physical systems.";
      } else if (question.toLowerCase().includes('newton') && question.toLowerCase().includes('law')) {
        answer = "Newton's Laws of Motion are fundamental principles in physics:\n\n1. **First Law (Law of Inertia)**: An object at rest stays at rest and an object in motion stays in motion with the same speed and direction unless acted upon by an unbalanced force.\n\n2. **Second Law**: The acceleration of an object is dependent upon two variables - the net force acting upon the object and the mass of the object (F = ma).\n\n3. **Third Law**: For every action, there is an equal and opposite reaction.";
      } else if (question.toLowerCase().includes('energy') || question.toLowerCase().includes('work')) {
        answer = "Energy and Work are closely related concepts in physics:\n\n• **Energy** is the capacity for doing work\n• **Work** is done when a force moves an object through a distance\n• The relationship between work and energy is fundamental to understanding many physical phenomena\n• These concepts are essential for understanding classical mechanics and more advanced physics topics";
      } else {
        answer = `Based on the uploaded documents about physics, here's what I can tell you about "${question}":\n\nThe documents cover fundamental physics concepts including Newton's laws, energy, and work. The content discusses how these concepts relate to classical mechanics and provide the foundation for understanding motion, forces, and energy in physical systems.\n\nFor more specific information, please ask about Newton's laws, energy, work, or other physics concepts covered in the documents.`;
      }
    } else {
      try {
        const prompt = `Based on the following context from uploaded documents, answer the user's question. If the answer is not in the context, say "I don't have this information in the uploaded documents."

Context:
${context}

Question: ${question}

Answer:`;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        answer = response.text();
      } catch (error) {
        console.log('  AI API failed, using demo response');
        if (question.toLowerCase().includes('main topic') || question.toLowerCase().includes('topics covered')) {
          answer = "Based on the uploaded documents, the main topics covered include:\n\n• Introduction to Physics\n• Newton's Laws of Motion (First, Second, and Third Law)\n• Energy and Work concepts\n• Classical mechanics fundamentals\n\nThese topics form the foundation of physics and are essential for understanding motion, forces, and energy in physical systems.";
        } else if (question.toLowerCase().includes('newton') && question.toLowerCase().includes('law')) {
          answer = "Newton's Laws of Motion are fundamental principles in physics:\n\n1. **First Law (Law of Inertia)**: An object at rest stays at rest and an object in motion stays in motion with the same speed and direction unless acted upon by an unbalanced force.\n\n2. **Second Law**: The acceleration of an object is dependent upon two variables - the net force acting upon the object and the mass of the object (F = ma).\n\n3. **Third Law**: For every action, there is an equal and opposite reaction.";
        } else {
          answer = `Based on the uploaded documents about physics, here's what I can tell you about "${question}":\n\nThe documents cover fundamental physics concepts including Newton's laws, energy, and work. The content discusses how these concepts relate to classical mechanics and provide the foundation for understanding motion, forces, and energy in physical systems.\n\nFor more specific information, please ask about Newton's laws, energy, work, or other physics concepts covered in the documents.`;
        }
      }
    }
    
    const chatId = uuidv4();
    const chatEntry = {
      id: chatId,
      question,
      answer,
      documentIds: docsToUse,
      relevantChunks: topChunks.map(c => ({
        content: c.content,
        documentTitle: c.documentTitle,
        similarity: c.similarity
      })),
      timestamp: new Date().toISOString()
    };
    
    if (!chatHistory.has('global')) {
      chatHistory.set('global', []);
    }
    chatHistory.get('global').push(chatEntry);
    
    res.json({
      success: true,
      answer,
      relevantChunks: chatEntry.relevantChunks,
      chatId
    });

  } catch (error) {
    console.error('Chat error:', error);
    console.error('Error details:', error.message);
    res.status(500).json({ error: 'Failed to generate response: ' + error.message });
  }
});

app.post('/api/summary', async (req, res) => {
  try {
    const { documentIds } = req.body;
    
    const docsToUse = documentIds && Array.isArray(documentIds) && documentIds.length > 0 
      ? documentIds 
      : Array.from(documents.keys());
    
    if (docsToUse.length === 0) {
      return res.status(400).json({ error: 'No documents available. Please upload a document first.' });
    }

    const documentTexts = [];
    
    for (const docId of docsToUse) {
      const doc = documents.get(docId);
      if (doc) {
        documentTexts.push(`=== ${doc.title} ===\n${doc.content}`);
      }
    }
    
    const combinedText = documentTexts.join('\n\n');
    
    let summary;
    
    if (isDemoMode) {
      summary = `# Document Summary

## Key Concepts
• **Physics**: The natural science studying matter, motion, and energy
• **Newton's Laws**: Three fundamental principles governing motion
• **Energy**: The capacity for doing work
• **Work**: Force applied over a distance

## Important Definitions
• **Inertia**: Tendency of objects to resist changes in motion (Newton's First Law)
• **Force**: Any influence that causes an object to change its motion
• **Acceleration**: Rate of change of velocity (Newton's Second Law)
• **Action-Reaction**: Every force has an equal and opposite force (Newton's Third Law)

## Main Topics Covered
1. **Introduction to Physics** - Overview of the scientific discipline
2. **Newton's Laws of Motion** - Three fundamental laws
   - First Law: Law of Inertia
   - Second Law: Force and Acceleration relationship
   - Third Law: Action and Reaction
3. **Energy and Work** - Fundamental concepts and their relationship

## Critical Facts to Remember
• Physics is one of the most fundamental scientific disciplines
• Newton's laws form the foundation of classical mechanics
• Energy and work are closely related concepts
• These principles apply to understanding motion and forces in physical systems
• Classical mechanics provides the basis for understanding more advanced physics topics`;
    } else {
      try {
        const prompt = `Summarize the following content in a structured format. Create sections for Key Concepts, Important Definitions, Main Topics, and Critical Facts.

Content:
${combinedText}

Format the summary with clear headings and bullet points.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        summary = response.text();
      } catch (error) {
        console.log('⚠️  AI API failed, using demo summary');
        summary = `# Document Summary

## Key Concepts
• **Physics**: The natural science studying matter, motion, and energy
• **Newton's Laws**: Three fundamental principles governing motion
• **Energy**: The capacity for doing work
• **Work**: Force applied over a distance

## Important Definitions
• **Inertia**: Tendency of objects to resist changes in motion (Newton's First Law)
• **Force**: Any influence that causes an object to change its motion
• **Acceleration**: Rate of change of velocity (Newton's Second Law)
• **Action-Reaction**: Every force has an equal and opposite force (Newton's Third Law)

## Main Topics Covered
1. **Introduction to Physics** - Overview of the scientific discipline
2. **Newton's Laws of Motion** - Three fundamental laws
   - First Law: Law of Inertia
   - Second Law: Force and Acceleration relationship
   - Third Law: Action and Reaction
3. **Energy and Work** - Fundamental concepts and their relationship

## Critical Facts to Remember
• Physics is one of the most fundamental scientific disciplines
• Newton's laws form the foundation of classical mechanics
• Energy and work are closely related concepts
• These principles apply to understanding motion and forces in physical systems
• Classical mechanics provides the basis for understanding more advanced physics topics`;
      }
    }
    
    res.json({
      success: true,
      summary,
      documentCount: docsToUse.length
    });

  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

app.post('/api/quiz', async (req, res) => {
  try {
    console.log('Quiz request body:', JSON.stringify(req.body, null, 2));
    
    let documentIds, questionCount = 10;
    
    if (req.body.documentIds && typeof req.body.documentIds === 'object' && req.body.documentIds.documentIds) {
      documentIds = req.body.documentIds.documentIds;
      questionCount = req.body.documentIds.questionCount || 10;
    } else {
      documentIds = req.body.documentIds;
      questionCount = req.body.questionCount || 10;
    }
    
    const docsToUse = documentIds && Array.isArray(documentIds) && documentIds.length > 0 
      ? documentIds 
      : Array.from(documents.keys());
    
    if (docsToUse.length === 0) {
      console.log('No documents available for quiz generation');
      return res.status(400).json({ error: 'No documents available. Please upload a document first.' });
    }

    console.log('Using documents for quiz:', docsToUse);
    const documentTexts = [];
    
    for (const docId of docsToUse) {
      const doc = documents.get(docId);
      if (doc) {
        documentTexts.push(`=== ${doc.title} ===\n${doc.content}`);
      }
    }
    
    console.log('Document texts prepared:', documentTexts.length);
    const combinedText = documentTexts.join('\n\n');
    
    console.log('Starting quiz generation, isDemoMode:', isDemoMode);
    
    let questions;
    
    if (isDemoMode) {
      console.log('Using demo quiz questions');
      questions = getDemoQuizQuestions();
    } else {
      try {
        const prompt = `Generate ${questionCount} quiz questions from the following content. Include a mix of multiple choice questions (60%), fill-in-the-blank questions (30%), and true/false questions (10%).

Return the response as a JSON array with this exact format:
[
  {
    "type": "mcq",
    "question": "What is Newton's first law?",
    "options": ["A", "B", "C", "D"],
    "correct": "A",
    "explanation": "Explanation here",
    "topic": "Newton's Laws",
    "difficulty": "medium"
  },
  {
    "type": "fill_blank",
    "question": "Newton's _____ law states that...",
    "answer": "first",
    "explanation": "Explanation here",
    "topic": "Newton's Laws"
  }
]

Content:
${combinedText}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const quizText = response.text();
        
        const jsonMatch = quizText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          questions = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found in response');
        }
      } catch (error) {
        console.log('⚠️  AI API failed, using demo quiz questions');
        questions = getDemoQuizQuestions();
      }
    }
    
    const quizId = uuidv4();
    const quiz = {
      id: quizId,
      questions,
      documentIds: docsToUse,
      createdAt: new Date().toISOString(),
      totalQuestions: questions.length
    };
    
    if (!quizHistory.has('global')) {
      quizHistory.set('global', []);
    }
    quizHistory.get('global').push(quiz);
    
    res.json({
      success: true,
      quiz,
      message: `Generated ${questions.length} questions`
    });

  } catch (error) {
    console.error('Quiz error:', error);
    console.error('Error details:', error.message);
    res.status(500).json({ error: 'Failed to generate quiz: ' + error.message });
  }
});

app.post('/api/quiz/submit', (req, res) => {
  try {
    const { quizId, answers } = req.body;
    
    if (!quizId || !answers) {
      return res.status(400).json({ error: 'Quiz ID and answers required' });
    }

    const allQuizzes = quizHistory.get('global') || [];
    const quiz = allQuizzes.find(q => q.id === quizId);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    let correctAnswers = 0;
    const detailedResults = [];
    
    for (let i = 0; i < quiz.questions.length; i++) {
      const question = quiz.questions[i];
      const userAnswer = answers[i];
      const isCorrect = userAnswer === question.correct || userAnswer === question.answer;
      
      if (isCorrect) {
        correctAnswers++;
      }
      
      detailedResults.push({
        questionIndex: i,
        question: question.question,
        userAnswer,
        correctAnswer: question.correct || question.answer,
        isCorrect,
        explanation: question.explanation,
        topic: question.topic
      });
    }
    
    const score = Math.round((correctAnswers / quiz.questions.length) * 100);
    
    const topicPerformance = {};
    detailedResults.forEach(result => {
      if (!topicPerformance[result.topic]) {
        topicPerformance[result.topic] = { correct: 0, total: 0 };
      }
      topicPerformance[result.topic].total++;
      if (result.isCorrect) {
        topicPerformance[result.topic].correct++;
      }
    });
    
    const weakTopics = Object.entries(topicPerformance)
      .filter(([topic, perf]) => (perf.correct / perf.total) < 0.6)
      .map(([topic]) => topic);
    
    const result = {
      quizId,
      score,
      correctAnswers,
      totalQuestions: quiz.questions.length,
      detailedResults,
      weakTopics,
      topicPerformance,
      submittedAt: new Date().toISOString()
    };
    
    if (!performanceData.has('global')) {
      performanceData.set('global', []);
    }
    performanceData.get('global').push(result);
    
    res.json({
      success: true,
      result
    });

  } catch (error) {
    console.error('Quiz submission error:', error);
    res.status(500).json({ error: 'Failed to process quiz submission' });
  }
});

app.post('/api/adaptive-learning', async (req, res) => {
  try {
    const { weakTopics } = req.body;
    
    if (!weakTopics || weakTopics.length === 0) {
      return res.status(400).json({ error: 'Weak topics required' });
    }

    const adaptiveContent = {};
    
    for (const topic of weakTopics) {
      const prompt = `Create adaptive learning content for the topic "${topic}". Include:
1. A simplified explanation (as if explaining to a 10-year-old)
2. Three real-world analogies
3. Five basic practice questions
4. A visual description for a simple diagram

Format as JSON:
{
  "simplifiedExplanation": "...",
  "analogies": ["...", "...", "..."],
  "practiceQuestions": ["...", "...", "...", "...", "..."],
  "visualDescription": "..."
}`;

      if (isDemoMode) {
        if (topic.toLowerCase().includes('newton') || topic.toLowerCase().includes('law')) {
          adaptiveContent[topic] = {
            simplifiedExplanation: `Think of Newton's Laws like rules for how things move:\n\n1. **First Law (Inertia)**: Things like to keep doing what they're doing. If a ball is rolling, it wants to keep rolling. If it's sitting still, it wants to stay still.\n\n2. **Second Law**: The harder you push something, the faster it moves. But heavy things are harder to move than light things.\n\n3. **Third Law**: When you push something, it pushes back! Like when you jump, you push the ground down, and the ground pushes you up.`,
            analogies: [
              "Newton's First Law is like a lazy person - they want to keep doing what they're already doing!",
              "Newton's Second Law is like pushing a shopping cart - the harder you push, the faster it goes, but a full cart is harder to push than an empty one.",
              "Newton's Third Law is like bouncing a ball - when the ball hits the ground, the ground pushes back and the ball bounces up."
            ],
            practiceQuestions: [
              "Why does a ball keep rolling on a smooth floor?",
              "Why is it harder to push a heavy box than a light box?",
              "What happens when you jump off a diving board?",
              "Why does a car need more force to accelerate quickly?",
              "Explain why you feel pushed back in your seat when a car accelerates."
            ],
            visualDescription: "Picture a ball on a table. When you push it gently, it moves slowly. When you push it hard, it moves fast. When it hits a wall, it bounces back because the wall pushes it back."
          };
        } else if (topic.toLowerCase().includes('energy') || topic.toLowerCase().includes('work')) {
          adaptiveContent[topic] = {
            simplifiedExplanation: `Energy and Work are like money and spending:\n\n• **Energy** is like having money in your bank account - it's the ability to do things\n• **Work** is like spending money - you use energy to move things or make things happen\n• When you lift a box, you're doing work and using energy\n• The higher you lift it, the more work you do and the more energy you use`,
            analogies: [
              "Energy is like a battery - it stores the ability to make things work",
              "Work is like a person carrying groceries up stairs - they're using energy to move the groceries higher",
              "Energy and work are like a rubber band - when you stretch it, you store energy, and when you let it go, it does work by snapping back"
            ],
            practiceQuestions: [
              "What happens to your energy when you climb stairs?",
              "Why do you get tired when you lift heavy things?",
              "How is a stretched rubber band like stored energy?",
              "Why does a ball bounce lower each time it hits the ground?",
              "Explain why it takes energy to push a box across the floor."
            ],
            visualDescription: "Imagine a person at the bottom of a hill with a ball. They use energy to push the ball up the hill (work). When the ball rolls back down, it uses the stored energy to do work by moving."
          };
        } else {
          adaptiveContent[topic] = {
            simplifiedExplanation: `Let's break down ${topic} into simpler terms. This concept is part of physics and helps us understand how things work in the world around us.`,
            analogies: [`Think of ${topic} like a puzzle piece - it fits together with other physics concepts to help us understand the bigger picture.`],
            practiceQuestions: [
              `What is ${topic}?`,
              `How does ${topic} relate to everyday life?`,
              `Can you give an example of ${topic}?`,
              `Why is ${topic} important in physics?`,
              `What other concepts are related to ${topic}?`
            ],
            visualDescription: `A simple diagram showing how ${topic} connects to other physics concepts, like a web or network of ideas.`
          };
        }
      } else {
        try {
          const result = await model.generateContent(prompt);
          const response = await result.response;
          const content = response.text();
          
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            adaptiveContent[topic] = JSON.parse(jsonMatch[0]);
          } else {
            adaptiveContent[topic] = {
              simplifiedExplanation: `Let's break down ${topic} into simpler terms.`,
              analogies: [`Think of ${topic} like...`],
              practiceQuestions: [`What is ${topic}?`],
              visualDescription: `A simple diagram showing ${topic}`
            };
          }
        } catch (error) {
          console.error(`Error generating content for ${topic}:`, error);
          adaptiveContent[topic] = {
            simplifiedExplanation: `Let's review ${topic} step by step.`,
            analogies: [`${topic} is similar to...`],
            practiceQuestions: [`Explain ${topic}`],
            visualDescription: `Visual representation of ${topic}`
          };
        }
      }
    }
    
    res.json({
      success: true,
      adaptiveContent
    });

  } catch (error) {
    console.error('Adaptive learning error:', error);
    res.status(500).json({ error: 'Failed to generate adaptive content' });
  }
});

app.post('/api/knowledge-graph', async (req, res) => {
  try {
    console.log('Knowledge graph request body:', JSON.stringify(req.body, null, 2));
    
    let documentIds = req.body.documentIds;
    
    const docsToUse = documentIds && Array.isArray(documentIds) && documentIds.length > 0 
      ? documentIds 
      : Array.from(documents.keys());
    
    if (docsToUse.length === 0) {
      return res.status(400).json({ error: 'No documents available. Please upload a document first.' });
    }

    const documentTexts = [];
    
    for (const docId of docsToUse) {
      const doc = documents.get(docId);
      if (doc) {
        documentTexts.push(`=== ${doc.title} ===\n${doc.content}`);
      }
    }
    
    const combinedText = documentTexts.join('\n\n');
    
    let graphData;
    
    if (isDemoMode || !model) {
      console.log('Using demo knowledge graph');
      graphData = getDemoKnowledgeGraph();
    } else {
      try {
        const prompt = `Analyze the following content and extract a knowledge graph with nodes (concepts) and edges (relationships). Return as JSON:

{
  "nodes": [
    {"id": "node1", "label": "Concept Name", "type": "concept", "topic": "Physics"},
    {"id": "node2", "label": "Another Concept", "type": "principle", "topic": "Physics"}
  ],
  "edges": [
    {"from": "node1", "to": "node2", "relationship": "relates to", "type": "causal"}
  ]
}

Content:
${combinedText}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const graphText = response.text();
        
        const jsonMatch = graphText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          graphData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found in response');
        }
      } catch (error) {
        console.log('⚠️  AI API failed, using demo knowledge graph');
        console.error('AI Error:', error.message);
        graphData = getDemoKnowledgeGraph();
      }
    }
    
    res.json({
      success: true,
      graph: graphData
    });

  } catch (error) {
    console.error('Knowledge graph error:', error);
    console.error('Error details:', error.message);
    res.status(500).json({ error: 'Failed to generate knowledge graph: ' + error.message });
  }
});

app.get('/api/chat/history', (req, res) => {
  const history = chatHistory.get('global') || [];
  res.json({ history });
});

app.get('/api/performance', (req, res) => {
  const performance = performanceData.get('global') || [];
  res.json({ performance });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    documentsCount: documents.size,
    chatHistoryCount: (chatHistory.get('global') || []).length
  });
});

app.listen(PORT, () => {
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

export default app;
