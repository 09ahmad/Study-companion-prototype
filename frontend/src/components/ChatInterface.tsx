import React, { useState, useRef, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Send, MessageSquare, FileText, Bot } from 'lucide-react';
import { chatApi } from '../utils/api';
import { Document, ChatMessage } from '../types';

interface ChatInterfaceProps {
  selectedDocuments: string[];
  documents: Document[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  selectedDocuments,
  documents,
}) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: chatHistory } = useQuery({
    queryKey: ['chat-history'],
    queryFn: chatApi.getHistory,
  });

  const chatMutation = useMutation({
    mutationFn: chatApi.sendMessage,
    onSuccess: (data) => {
      const newMessage: ChatMessage = {
        id: data.chatId,
        question: message,
        answer: data.answer,
        documentIds: selectedDocuments,
        relevantChunks: data.relevantChunks,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, newMessage]);
      setMessage('');
    },
  });

  useEffect(() => {
    if (chatHistory?.history) {
      setMessages(chatHistory.history);
    }
  }, [chatHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && selectedDocuments.length > 0) {
      chatMutation.mutate({
        question: message.trim(),
        documentIds: selectedDocuments,
      });
    }
  };

  const getDocumentTitle = (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    return doc?.title || 'Unknown Document';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Chat with Your Documents</h2>
        <p className="text-gray-600">
          Ask questions about your uploaded documents and get AI-powered answers.
        </p>
      </div>

      {/* Document Selection Status */}
      {selectedDocuments.length === 0 ? (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">
            Please select at least one document from the sidebar to start chatting.
          </p>
        </div>
      ) : (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 mb-2">
            Chatting with {selectedDocuments.length} document(s):
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedDocuments.map(docId => (
              <span
                key={docId}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
              >
                <FileText className="w-3 h-3 mr-1" />
                {getDocumentTitle(docId)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="border rounded-lg h-96 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Start a conversation by asking a question about your documents.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="space-y-3">
              {/* User Question */}
              <div className="flex justify-end">
                <div className="bg-primary-600 text-white rounded-lg px-4 py-2 max-w-3xl">
                  <p>{msg.question}</p>
                </div>
              </div>

              {/* AI Response */}
              <div className="flex justify-start">
                <div className="bg-white border rounded-lg px-4 py-2 max-w-3xl shadow-sm">
                  <div className="flex items-center space-x-2 mb-2">
                    <Bot className="w-4 h-4 text-primary-600" />
                    <span className="text-sm font-medium text-gray-700">AI Assistant</span>
                  </div>
                  <p className="text-gray-900 whitespace-pre-wrap">{msg.answer}</p>
                  
                  {/* Relevant Sources */}
                  {msg.relevantChunks && msg.relevantChunks.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs font-medium text-gray-500 mb-2">Sources:</p>
                      <div className="space-y-1">
                        {msg.relevantChunks.slice(0, 2).map((chunk, idx) => (
                          <div key={idx} className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                            <span className="font-medium">{chunk.documentTitle}:</span>
                            <span className="ml-1">{chunk.content.slice(0, 100)}...</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        
        {chatMutation.isPending && (
          <div className="flex justify-start">
            <div className="bg-white border rounded-lg px-4 py-2 shadow-sm">
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-primary-600" />
                <span className="text-sm font-medium text-gray-700">AI Assistant</span>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSubmit} className="flex space-x-3">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask a question about your documents..."
          className="input flex-1"
          disabled={selectedDocuments.length === 0 || chatMutation.isPending}
        />
        <button
          type="submit"
          disabled={!message.trim() || selectedDocuments.length === 0 || chatMutation.isPending}
          className="btn btn-primary px-6 py-2 flex items-center space-x-2"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </form>

      {/* Example Questions */}
      {selectedDocuments.length > 0 && messages.length === 0 && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 font-medium mb-2">Try asking:</p>
          <div className="space-y-1">
            <button
              onClick={() => setMessage("What are the main topics covered in this document?")}
              className="block text-left text-blue-700 hover:text-blue-900 text-sm"
            >
              • What are the main topics covered in this document?
            </button>
            <button
              onClick={() => setMessage("Can you explain the key concepts?")}
              className="block text-left text-blue-700 hover:text-blue-900 text-sm"
            >
              • Can you explain the key concepts?
            </button>
            <button
              onClick={() => setMessage("Summarize the important points")}
              className="block text-left text-blue-700 hover:text-blue-900 text-sm"
            >
              • Summarize the important points
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;
