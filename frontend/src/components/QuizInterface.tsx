import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Brain, Play, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { quizApi } from '../utils/api';
import { Document, Quiz, QuizQuestion, QuizResult } from '../types';

interface QuizInterfaceProps {
  selectedDocuments: string[];
  documents: Document[];
}

type QuizState = 'idle' | 'generating' | 'active' | 'completed';

const QuizInterface: React.FC<QuizInterfaceProps> = ({
  selectedDocuments,
  documents,
}) => {
  const [quizState, setQuizState] = useState<QuizState>('idle');
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);

  const quizMutation = useMutation({
    mutationFn: quizApi.generate,
    onSuccess: (data) => {
      setCurrentQuiz(data.quiz);
      setAnswers(new Array(data.quiz.totalQuestions).fill(''));
      setCurrentQuestionIndex(0);
      setQuizState('active');
      setTimeLeft(20 * 60); // 20 minutes
    },
  });

  const submitMutation = useMutation({
    mutationFn: quizApi.submit,
    onSuccess: (data) => {
      setQuizResult(data.result);
      setQuizState('completed');
    },
  });

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (quizState === 'active' && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && quizState === 'active') {
      handleSubmitQuiz();
    }
    return () => clearTimeout(timer);
  }, [timeLeft, quizState]);

  const handleGenerateQuiz = () => {
    if (selectedDocuments.length > 0) {
      quizMutation.mutate({
        documentIds: selectedDocuments,
        questionCount: 10,
      });
    }
  };

  const handleAnswerSelect = (answer: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answer;
    setAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < currentQuiz!.totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = () => {
    if (currentQuiz) {
      submitMutation.mutate({
        quizId: currentQuiz.id,
        answers,
      });
    }
  };

  const handleRestart = () => {
    setQuizState('idle');
    setCurrentQuiz(null);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setQuizResult(null);
    setTimeLeft(0);
  };

  const getDocumentTitle = (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    return doc?.title || 'Unknown Document';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderQuestion = (question: QuizQuestion, index: number) => {
    const isAnswered = answers[index] !== '';
    const isCurrentQuestion = index === currentQuestionIndex;

    return (
      <div
        key={index}
        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
          isCurrentQuestion
            ? 'border-primary-500 bg-primary-50'
            : isAnswered
            ? 'border-green-300 bg-green-50'
            : 'border-gray-200 hover:border-gray-300'
        }`}
        onClick={() => setCurrentQuestionIndex(index)}
      >
        <div className="flex items-center justify-between">
          <span className="font-medium">Question {index + 1}</span>
          <div className="flex items-center space-x-2">
            {isAnswered && <CheckCircle className="w-4 h-4 text-green-500" />}
            <span className="text-sm text-gray-500">{question.type}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderCurrentQuestion = () => {
    if (!currentQuiz || !currentQuiz.questions[currentQuestionIndex]) return null;

    const question = currentQuiz.questions[currentQuestionIndex];

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold">
            Question {currentQuestionIndex + 1} of {currentQuiz.totalQuestions}
          </h3>
          <div className="text-sm text-gray-500">
            {question.topic} • {question.difficulty}
          </div>
        </div>

        <div className="p-6 bg-gray-50 rounded-lg">
          <p className="text-lg mb-4">{question.question}</p>

          {question.type === 'mcq' && question.options && (
            <div className="space-y-3">
              {question.options.map((option, idx) => (
                <label
                  key={idx}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    answers[currentQuestionIndex] === option
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={option}
                    checked={answers[currentQuestionIndex] === option}
                    onChange={(e) => handleAnswerSelect(e.target.value)}
                    className="mr-3 text-primary-600"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}

          {question.type === 'fill_blank' && (
            <input
              type="text"
              value={answers[currentQuestionIndex] || ''}
              onChange={(e) => handleAnswerSelect(e.target.value)}
              placeholder="Type your answer here..."
              className="input w-full"
            />
          )}

          {question.type === 'true_false' && (
            <div className="space-y-3">
              {['True', 'False'].map((option) => (
                <label
                  key={option}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    answers[currentQuestionIndex] === option
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={option}
                    checked={answers[currentQuestionIndex] === option}
                    onChange={(e) => handleAnswerSelect(e.target.value)}
                    className="mr-3 text-primary-600"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderQuizResult = () => {
    if (!quizResult) return null;

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h3>
          <div className="text-4xl font-bold text-primary-600 mb-2">
            {quizResult.score}%
          </div>
          <p className="text-gray-600">
            You got {quizResult.correctAnswers} out of {quizResult.totalQuestions} questions correct.
          </p>
        </div>

        {quizResult.weakTopics.length > 0 && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">Areas for Improvement:</h4>
            <div className="flex flex-wrap gap-2">
              {quizResult.weakTopics.map((topic) => (
                <span
                  key={topic}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleRestart}
            className="btn btn-primary px-6 py-3 flex items-center justify-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Take Another Quiz</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Interactive Quiz</h2>
          <p className="text-gray-600">
            Test your knowledge with AI-generated questions from your documents.
          </p>
        </div>
        
        {quizState === 'idle' && (
          <button
            onClick={handleGenerateQuiz}
            disabled={selectedDocuments.length === 0 || quizMutation.isPending}
            className="btn btn-primary px-6 py-2 flex items-center space-x-2"
          >
            <Brain className="w-4 h-4" />
            <span>
              {quizMutation.isPending ? 'Generating...' : 'Generate Quiz'}
            </span>
          </button>
        )}
      </div>

      {/* Document Selection Status */}
      {selectedDocuments.length === 0 ? (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">
            Please select at least one document from the sidebar to generate a quiz.
          </p>
        </div>
      ) : (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 mb-2">
            Generating quiz from {selectedDocuments.length} document(s):
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedDocuments.map(docId => (
              <span
                key={docId}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
              >
                {getDocumentTitle(docId)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Timer */}
      {quizState === 'active' && (
        <div className="flex justify-center">
          <div className={`px-4 py-2 rounded-lg font-mono text-lg ${
            timeLeft < 300 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
          }`}>
            Time: {formatTime(timeLeft)}
          </div>
        </div>
      )}

      {/* Quiz Content */}
      {quizState === 'generating' && (
        <div className="border rounded-lg p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary-600 animate-pulse" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Generating Quiz</h3>
              <p className="text-gray-500">Creating questions from your documents...</p>
            </div>
          </div>
        </div>
      )}

      {quizState === 'active' && currentQuiz && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigation */}
          <div className="lg:col-span-1">
            <div className="card p-4">
              <h3 className="font-semibold mb-3">Questions</h3>
              <div className="space-y-2">
                {currentQuiz.questions.map((_, index) => renderQuestion(currentQuiz.questions[index], index))}
              </div>
              
              <div className="mt-6 space-y-2">
                <button
                  onClick={handlePreviousQuestion}
                  disabled={currentQuestionIndex === 0}
                  className="btn btn-secondary w-full py-2"
                >
                  Previous
                </button>
                <button
                  onClick={handleNextQuestion}
                  disabled={currentQuestionIndex === currentQuiz.totalQuestions - 1}
                  className="btn btn-secondary w-full py-2"
                >
                  Next
                </button>
                <button
                  onClick={handleSubmitQuiz}
                  className="btn btn-primary w-full py-2 flex items-center justify-center space-x-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Submit Quiz</span>
                </button>
              </div>
            </div>
          </div>

          {/* Current Question */}
          <div className="lg:col-span-3">
            <div className="card p-6">
              {renderCurrentQuestion()}
            </div>
          </div>
        </div>
      )}

      {quizState === 'completed' && renderQuizResult()}
    </div>
  );
};

export default QuizInterface;
