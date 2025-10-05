import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { Network, RefreshCw, Download } from 'lucide-react';
import { knowledgeGraphApi } from '../utils/api';
import { Document, KnowledgeGraph as KnowledgeGraphType } from '../types';

interface KnowledgeGraphProps {
  selectedDocuments: string[];
  documents: Document[];
}

const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({
  selectedDocuments,
  documents,
}) => {
  const graphMutation = useMutation({
    mutationFn: knowledgeGraphApi.generate,
  });

  const handleGenerateGraph = () => {
    if (selectedDocuments.length > 0) {
      graphMutation.mutate(selectedDocuments);
    }
  };

  const getDocumentTitle = (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    return doc?.title || 'Unknown Document';
  };

  const downloadGraph = () => {
    if (graphMutation.data?.graph) {
      const dataStr = JSON.stringify(graphMutation.data.graph, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'knowledge-graph.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const renderSimpleGraph = (graph: KnowledgeGraphType) => {
    return (
      <div className="space-y-6">
        {/* Nodes */}
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Concepts</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {graph.nodes.map((node) => (
              <div
                key={node.id}
                className={`p-3 rounded-lg border-2 ${
                  node.type === 'concept' 
                    ? 'border-blue-300 bg-blue-50' 
                    : node.type === 'principle'
                    ? 'border-green-300 bg-green-50'
                    : 'border-purple-300 bg-purple-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h5 className="font-medium text-gray-900">{node.label}</h5>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    node.type === 'concept' 
                      ? 'bg-blue-100 text-blue-800' 
                      : node.type === 'principle'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-purple-100 text-purple-800'
                  }`}>
                    {node.type}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{node.topic}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Relationships */}
        {graph.edges.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Relationships</h4>
            <div className="space-y-2">
              {graph.edges.map((edge, index) => {
                const fromNode = graph.nodes.find(n => n.id === edge.from);
                const toNode = graph.nodes.find(n => n.id === edge.to);
                
                return (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded-lg border-l-4 border-gray-400"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">
                        {fromNode?.label || edge.from}
                      </span>
                      <span className="text-gray-500">
                        {edge.relationship}
                      </span>
                      <span className="font-medium text-gray-900">
                        {toNode?.label || edge.to}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700`}>
                        {edge.type}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Knowledge Graph</h2>
          <p className="text-gray-600">
            Visualize the relationships between concepts in your documents.
          </p>
        </div>
        
        <div className="flex space-x-3">
          {graphMutation.data?.graph && (
            <button
              onClick={downloadGraph}
              className="btn btn-secondary px-4 py-2 flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          )}
          
          <button
            onClick={handleGenerateGraph}
            disabled={selectedDocuments.length === 0 || graphMutation.isPending}
            className="btn btn-primary px-6 py-2 flex items-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${graphMutation.isPending ? 'animate-spin' : ''}`} />
            <span>
              {graphMutation.isPending ? 'Generating...' : 'Generate Graph'}
            </span>
          </button>
        </div>
      </div>

      {/* Document Selection Status */}
      {selectedDocuments.length === 0 ? (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">
            Please select at least one document from the sidebar to generate a knowledge graph.
          </p>
        </div>
      ) : (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 mb-2">
            Generating knowledge graph from {selectedDocuments.length} document(s):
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

      {/* Graph Generation */}
      {graphMutation.isPending && (
        <div className="border rounded-lg p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <Network className="w-6 h-6 text-primary-600 animate-pulse" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Generating Knowledge Graph</h3>
              <p className="text-gray-500">Analyzing concepts and relationships...</p>
            </div>
          </div>
        </div>
      )}

      {graphMutation.isError && (
        <div className="border border-red-200 rounded-lg p-6 bg-red-50">
          <h3 className="font-medium text-red-800 mb-2">Error Generating Graph</h3>
          <p className="text-red-700">
            Failed to generate knowledge graph. Please try again.
          </p>
        </div>
      )}

      {/* Knowledge Graph Display */}
      {graphMutation.data?.graph && (
        <div className="border rounded-lg p-6 bg-white">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Generated Knowledge Graph</h3>
            <div className="text-sm text-gray-500">
              {graphMutation.data.graph.nodes.length} concepts, {graphMutation.data.graph.edges.length} relationships
            </div>
          </div>
          
          {renderSimpleGraph(graphMutation.data.graph)}
        </div>
      )}

      {!graphMutation.isPending && !graphMutation.data?.graph && selectedDocuments.length > 0 && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Network className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Ready to Generate Knowledge Graph</h3>
              <p className="text-gray-500">
                Click "Generate Graph" to create a visual representation of concepts and their relationships.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      {graphMutation.data?.graph && (
        <div className="card p-4">
          <h4 className="font-medium text-gray-900 mb-3">Legend</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-100 border-2 border-blue-300 rounded"></div>
              <span className="text-sm text-gray-700">Concepts</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-100 border-2 border-green-300 rounded"></div>
              <span className="text-sm text-gray-700">Principles</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-purple-100 border-2 border-purple-300 rounded"></div>
              <span className="text-sm text-gray-700">Other</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeGraph;
