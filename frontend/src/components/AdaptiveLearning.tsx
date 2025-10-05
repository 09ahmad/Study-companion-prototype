import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Target, BookOpen, Lightbulb, TrendingUp, Brain } from 'lucide-react';
import { adaptiveLearningApi, performanceApi } from '../utils/api';
import { AdaptiveContent } from '../types';

const AdaptiveLearning: React.FC = () => {
  const [weakTopics, setWeakTopics] = useState<string[]>([]);
  const [adaptiveContent, setAdaptiveContent] = useState<Record<string, AdaptiveContent>>({});

  const { data: performanceData } = useQuery({
    queryKey: ['performance'],
    queryFn: performanceApi.getData,
  });

  const adaptiveMutation = useMutation({
    mutationFn: adaptiveLearningApi.getContent,
    onSuccess: (data) => {
      setAdaptiveContent(data.adaptiveContent);
    },
  });

  const handleGenerateAdaptiveContent = () => {
    if (weakTopics.length > 0) {
      adaptiveMutation.mutate(weakTopics);
    }
  };

  const addWeakTopic = (topic: string) => {
    if (topic.trim() && !weakTopics.includes(topic.trim())) {
      setWeakTopics([...weakTopics, topic.trim()]);
    }
  };

  const removeWeakTopic = (topic: string) => {
    setWeakTopics(weakTopics.filter(t => t !== topic));
  };

  // Extract weak topics from performance data
  React.useEffect(() => {
    if (performanceData?.performance) {
      const allWeakTopics = performanceData.performance
        .flatMap(result => result.weakTopics || [])
        .filter((topic, index, arr) => arr.indexOf(topic) === index); // Remove duplicates
      
      if (allWeakTopics.length > 0) {
        setWeakTopics(allWeakTopics);
      }
    }
  }, [performanceData]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Adaptive Learning</h2>
        <p className="text-gray-600">
          Get personalized learning content for topics you find challenging.
        </p>
      </div>

      {/* Weak Topics Input */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Identify Weak Topics</h3>
        
        <div className="space-y-4">
          <div className="flex space-x-3">
            <input
              type="text"
              placeholder="Enter a topic you're struggling with..."
              className="input flex-1"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addWeakTopic(e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
            />
            <button
              onClick={() => {
                const input = document.querySelector('input[placeholder*="struggling"]') as HTMLInputElement;
                if (input?.value) {
                  addWeakTopic(input.value);
                  input.value = '';
                }
              }}
              className="btn btn-primary px-4 py-2"
            >
              Add Topic
            </button>
          </div>

          {weakTopics.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Weak Topics:</p>
              <div className="flex flex-wrap gap-2">
                {weakTopics.map((topic) => (
                  <span
                    key={topic}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"
                  >
                    {topic}
                    <button
                      onClick={() => removeWeakTopic(topic)}
                      className="ml-2 text-red-600 hover:text-red-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {weakTopics.length > 0 && (
            <button
              onClick={handleGenerateAdaptiveContent}
              disabled={adaptiveMutation.isPending}
              className="btn btn-primary px-6 py-2 flex items-center space-x-2"
            >
              <Brain className="w-4 h-4" />
              <span>
                {adaptiveMutation.isPending ? 'Generating Content...' : 'Generate Adaptive Content'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Performance Overview */}
      {performanceData?.performance && performanceData.performance.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Performance Overview</h3>
          
          <div className="space-y-4">
            {performanceData.performance.slice(-3).map((result, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">Quiz {performanceData.performance.length - index}</span>
                  <span className={`font-bold ${
                    result.score >= 80 ? 'text-green-600' :
                    result.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {result.score}%
                  </span>
                </div>
                
                {result.weakTopics && result.weakTopics.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 mb-1">Weak areas:</p>
                    <div className="flex flex-wrap gap-1">
                      {result.weakTopics.map((topic, topicIndex) => (
                        <span
                          key={topicIndex}
                          className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Adaptive Content */}
      {adaptiveMutation.isPending && (
        <div className="card p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary-600 animate-pulse" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Generating Adaptive Content</h3>
              <p className="text-gray-500">Creating personalized learning materials...</p>
            </div>
          </div>
        </div>
      )}

      {Object.keys(adaptiveContent).length > 0 && (
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-900">Personalized Learning Content</h3>
          
          {Object.entries(adaptiveContent).map(([topic, content]) => (
            <div key={topic} className="card p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Target className="w-5 h-5 text-red-500" />
                <span>{topic}</span>
              </h4>

              <div className="space-y-6">
                {/* Simplified Explanation */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-blue-500" />
                    <span>Simplified Explanation</span>
                  </h5>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-gray-800">{content.simplifiedExplanation}</p>
                  </div>
                </div>

                {/* Analogies */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                    <Lightbulb className="w-4 h-4 text-yellow-500" />
                    <span>Real-World Analogies</span>
                  </h5>
                  <div className="space-y-2">
                    {content.analogies.map((analogy, index) => (
                      <div key={index} className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                        <p className="text-gray-800">{analogy}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Practice Questions */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span>Practice Questions</span>
                  </h5>
                  <div className="space-y-2">
                    {content.practiceQuestions.map((question, index) => (
                      <div key={index} className="p-3 bg-green-50 rounded-lg">
                        <p className="text-gray-800">{index + 1}. {question}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Visual Description */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Visual Learning Aid</h5>
                  <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-purple-400">
                    <p className="text-gray-800 italic">{content.visualDescription}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!adaptiveMutation.isPending && Object.keys(adaptiveContent).length === 0 && weakTopics.length === 0 && (
        <div className="card p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Target className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">No Weak Topics Identified</h3>
              <p className="text-gray-500">
                Take some quizzes to identify areas for improvement, or manually add topics you're struggling with.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdaptiveLearning;
