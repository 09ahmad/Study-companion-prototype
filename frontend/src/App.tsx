import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, MessageSquare, FileText, Brain, BarChart3, Upload } from 'lucide-react';
import DocumentUpload from './components/DocumentUpload';
import ChatInterface from './components/ChatInterface';
import SummaryView from './components/SummaryView';
import QuizInterface from './components/QuizInterface';
import AdaptiveLearning from './components/AdaptiveLearning';
import KnowledgeGraph from './components/KnowledgeGraph';
import PerformanceDashboard from './components/PerformanceDashboard';
import { documentApi } from './utils/api';
import { Document } from './types';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);

  const { data: documentsData, refetch: refetchDocuments } = useQuery({
    queryKey: ['documents'],
    queryFn: documentApi.getAll,
  });

  const documents = documentsData?.documents || [];

  const handleDocumentSelect = (docId: string, selected: boolean) => {
    if (selected) {
      setSelectedDocuments(prev => [...prev, docId]);
    } else {
      setSelectedDocuments(prev => prev.filter(id => id !== docId));
    }
  };

  const handleDocumentUpload = () => {
    refetchDocuments();
  };

  const tabs = [
    { id: 'upload', label: 'Upload PDFs', icon: Upload },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'summary', label: 'Summary', icon: FileText },
    { id: 'quiz', label: 'Quiz', icon: Brain },
    { id: 'adaptive', label: 'Adaptive Learning', icon: BarChart3 },
    { id: 'graph', label: 'Knowledge Graph', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">AI Study Companion</h1>
            </div>
            <div className="text-sm text-gray-500">
              {documents.length} document(s) uploaded
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-4">
              <h2 className="font-semibold text-gray-900 mb-4">Navigation</h2>
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-50 text-primary-700 border border-primary-200'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>

              {documents.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Documents</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {documents.map((doc: Document) => (
                      <label
                        key={doc.id}
                        className="flex items-center space-x-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedDocuments.includes(doc.id)}
                          onChange={(e) => handleDocumentSelect(doc.id, e.target.checked)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {doc.title}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="card p-6">
              {activeTab === 'upload' && (
                <DocumentUpload onUpload={handleDocumentUpload} />
              )}
              
              {activeTab === 'chat' && (
                <ChatInterface 
                  selectedDocuments={selectedDocuments}
                  documents={documents}
                />
              )}
              
              {activeTab === 'summary' && (
                <SummaryView 
                  selectedDocuments={selectedDocuments}
                  documents={documents}
                />
              )}
              
              {activeTab === 'quiz' && (
                <QuizInterface 
                  selectedDocuments={selectedDocuments}
                  documents={documents}
                />
              )}
              
              {activeTab === 'adaptive' && (
                <AdaptiveLearning />
              )}
              
              {activeTab === 'graph' && (
                <KnowledgeGraph 
                  selectedDocuments={selectedDocuments}
                  documents={documents}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
