import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Target, Award, BookOpen } from 'lucide-react';
import { performanceApi } from '../utils/api';

const PerformanceDashboard: React.FC = () => {
  const { data: performanceData, isLoading } = useQuery({
    queryKey: ['performance'],
    queryFn: performanceApi.getData,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const performance = performanceData?.performance || [];

  if (performance.length === 0) {
    return (
      <div className="text-center p-8">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Performance Data</h3>
        <p className="text-gray-500">Take some quizzes to see your performance analytics here.</p>
      </div>
    );
  }

  // Calculate overall statistics
  const totalQuizzes = performance.length;
  const averageScore = Math.round(performance.reduce((sum, quiz) => sum + quiz.score, 0) / totalQuizzes);
  const bestScore = Math.max(...performance.map(quiz => quiz.score));
  const improvementRate = totalQuizzes > 1 
    ? performance[totalQuizzes - 1].score - performance[0].score 
    : 0;

  // Prepare chart data
  const scoreHistory = performance.map((quiz, index) => ({
    quiz: `Quiz ${index + 1}`,
    score: quiz.score,
    date: new Date(quiz.submittedAt).toLocaleDateString()
  }));

  // Topic performance data
  const topicPerformance: Record<string, { correct: number; total: number }> = {};
  performance.forEach(quiz => {
    Object.entries(quiz.topicPerformance || {}).forEach(([topic, stats]) => {
      if (!topicPerformance[topic]) {
        topicPerformance[topic] = { correct: 0, total: 0 };
      }
      topicPerformance[topic].correct += stats.correct;
      topicPerformance[topic].total += stats.total;
    });
  });

  const topicData = Object.entries(topicPerformance).map(([topic, stats]) => ({
    topic,
    accuracy: Math.round((stats.correct / stats.total) * 100),
    attempts: stats.total
  }));

  const pieData = [
    { name: 'Strong Topics', value: topicData.filter(t => t.accuracy >= 80).length, color: '#10B981' },
    { name: 'Average Topics', value: topicData.filter(t => t.accuracy >= 60 && t.accuracy < 80).length, color: '#F59E0B' },
    { name: 'Weak Topics', value: topicData.filter(t => t.accuracy < 60).length, color: '#EF4444' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Performance Dashboard</h2>
        <p className="text-gray-600">
          Track your learning progress and identify areas for improvement.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Quizzes</p>
              <p className="text-2xl font-bold text-gray-900">{totalQuizzes}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Average Score</p>
              <p className="text-2xl font-bold text-gray-900">{averageScore}%</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Best Score</p>
              <p className="text-2xl font-bold text-gray-900">{bestScore}%</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Improvement</p>
              <p className={`text-2xl font-bold ${improvementRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {improvementRate >= 0 ? '+' : ''}{improvementRate}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score History */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Score History</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={scoreHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="quiz" />
              <YAxis domain={[0, 100]} />
              <Tooltip 
                formatter={(value: number) => [`${value}%`, 'Score']}
                labelStyle={{ color: '#374151' }}
              />
              <Bar 
                dataKey="score" 
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Topic Distribution */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Topic Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number, name: string) => [value, name]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-4 mt-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Performance Details */}
      {topicData.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Detailed Topic Performance</h3>
          <div className="space-y-3">
            {topicData
              .sort((a, b) => b.accuracy - a.accuracy)
              .map((topic) => (
                <div key={topic.topic} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium text-gray-900">{topic.topic}</span>
                    <span className="text-sm text-gray-500">{topic.attempts} attempts</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          topic.accuracy >= 80 
                            ? 'bg-green-500' 
                            : topic.accuracy >= 60 
                            ? 'bg-yellow-500' 
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${topic.accuracy}%` }}
                      />
                    </div>
                    <span className={`font-medium w-12 text-right ${
                      topic.accuracy >= 80 
                        ? 'text-green-600' 
                        : topic.accuracy >= 60 
                        ? 'text-yellow-600' 
                        : 'text-red-600'
                    }`}>
                      {topic.accuracy}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Recent Quiz Results */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Quiz Results</h3>
        <div className="space-y-3">
          {performance.slice(-5).reverse().map((quiz, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium text-gray-900">
                  Quiz {performance.length - index}
                </p>
                <p className="text-sm text-gray-500">
                  {new Date(quiz.submittedAt).toLocaleDateString()}
                </p>
                {quiz.weakTopics && quiz.weakTopics.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {quiz.weakTopics.slice(0, 3).map((topic, topicIndex) => (
                      <span
                        key={topicIndex}
                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800"
                      >
                        {topic}
                      </span>
                    ))}
                    {quiz.weakTopics.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{quiz.weakTopics.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className={`text-xl font-bold ${
                  quiz.score >= 80 
                    ? 'text-green-600' 
                    : quiz.score >= 60 
                    ? 'text-yellow-600' 
                    : 'text-red-600'
                }`}>
                  {quiz.score}%
                </p>
                <p className="text-sm text-gray-500">
                  {quiz.correctAnswers}/{quiz.totalQuestions}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;
