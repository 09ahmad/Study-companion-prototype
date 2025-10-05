import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { FileText, Download, RefreshCw } from 'lucide-react';
import { summaryApi } from '../utils/api';
import { Document } from '../types';

interface SummaryViewProps {
  selectedDocuments: string[];
  documents: Document[];
}

const SummaryView: React.FC<SummaryViewProps> = ({
  selectedDocuments,
  documents,
}) => {
  const summaryMutation = useMutation({
    mutationFn: summaryApi.generate,
  });

  const handleGenerateSummary = () => {
    if (selectedDocuments.length > 0) {
      summaryMutation.mutate(selectedDocuments);
    }
  };

  const getDocumentTitle = (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    return doc?.title || 'Unknown Document';
  };

  const downloadSummary = () => {
    if (summaryMutation.data?.summary) {
      const blob = new Blob([summaryMutation.data.summary], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'summary.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Document Summary</h2>
          <p className="text-gray-600">
            Generate AI-powered summaries of your selected documents.
          </p>
        </div>
        
        <div className="flex space-x-3">
          {summaryMutation.data?.summary && (
            <button
              onClick={downloadSummary}
              className="btn btn-secondary px-4 py-2 flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
          )}
          
          <button
            onClick={handleGenerateSummary}
            disabled={selectedDocuments.length === 0 || summaryMutation.isPending}
            className="btn btn-primary px-6 py-2 flex items-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${summaryMutation.isPending ? 'animate-spin' : ''}`} />
            <span>
              {summaryMutation.isPending ? 'Generating...' : 'Generate Summary'}
            </span>
          </button>
        </div>
      </div>

      {/* Document Selection Status */}
      {selectedDocuments.length === 0 ? (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">
            Please select at least one document from the sidebar to generate a summary.
          </p>
        </div>
      ) : (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 mb-2">
            Generating summary for {selectedDocuments.length} document(s):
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

      {/* Summary Content */}
      {summaryMutation.isPending && (
        <div className="border rounded-lg p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-primary-600 animate-spin" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Generating Summary</h3>
              <p className="text-gray-500">AI is analyzing your documents...</p>
            </div>
          </div>
        </div>
      )}

      {summaryMutation.isError && (
        <div className="border border-red-200 rounded-lg p-6 bg-red-50">
          <h3 className="font-medium text-red-800 mb-2">Error Generating Summary</h3>
          <p className="text-red-700">
            Failed to generate summary. Please try again.
          </p>
        </div>
      )}

      {summaryMutation.data?.summary && (
        <div className="border rounded-lg p-6 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Generated Summary</h3>
            <div className="text-sm text-gray-500">
              {summaryMutation.data.documentCount} document(s) summarized
            </div>
          </div>
          
          <div className="prose max-w-none">
            <pre className="whitespace-pre-wrap text-gray-800 leading-relaxed">
              {summaryMutation.data.summary}
            </pre>
          </div>
        </div>
      )}

      {!summaryMutation.isPending && !summaryMutation.data?.summary && selectedDocuments.length > 0 && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Ready to Generate Summary</h3>
              <p className="text-gray-500">
                Click "Generate Summary" to create an AI-powered summary of your selected documents.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SummaryView;
