import React from 'react';
import { KeywordMetric } from '../types';
import { ClipboardIcon } from './icons/ClipboardIcon';
import ReactMarkdown from 'react-markdown';

interface AnalysisStepProps {
  url: string;
  keywords: KeywordMetric[];
  seoReport: string | null;
  selectedKeywords: Set<string>;
  setSelectedKeywords: React.Dispatch<React.SetStateAction<Set<string>>>;
  onGenerateArticles: () => void;
  error: string | null;
}

const AnalysisStep: React.FC<AnalysisStepProps> = ({
  url,
  keywords,
  seoReport,
  selectedKeywords,
  setSelectedKeywords,
  onGenerateArticles,
  error,
}) => {

  const handleKeywordSelect = (keyword: string) => {
    const newSelection = new Set(selectedKeywords);
    if (newSelection.has(keyword)) {
      newSelection.delete(keyword);
    } else {
      newSelection.add(keyword);
    }
    setSelectedKeywords(newSelection);
  };
  
  const copyReportToClipboard = () => {
    if(seoReport) {
      navigator.clipboard.writeText(seoReport);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-3xl font-bold mb-2">Analysis for <span className="text-purple-400">{url}</span></h2>
        <p className="text-gray-400">Review the extracted keywords and the full SEO audit report below. Select keywords to generate articles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Keywords Section */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <h3 className="text-2xl font-semibold mb-4 text-pink-400">Keyword Opportunities</h3>
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left">
              <thead className="sticky top-0 bg-gray-800">
                <tr>
                  <th className="p-3">Select</th>
                  <th className="p-3">Keyword</th>
                  <th className="p-3 text-center">Volume</th>
                  <th className="p-3 text-center">Difficulty</th>
                </tr>
              </thead>
              <tbody>
                {keywords.map((kw, index) => (
                  <tr key={index} className="border-t border-gray-700 hover:bg-gray-700/50">
                    <td className="p-3">
                      <input
                        type="checkbox"
                        className="form-checkbox h-5 w-5 rounded bg-gray-700 border-gray-600 text-purple-500 focus:ring-purple-500"
                        checked={selectedKeywords.has(kw.keyword)}
                        onChange={() => handleKeywordSelect(kw.keyword)}
                      />
                    </td>
                    <td className="p-3 font-medium">{kw.keyword}</td>
                    <td className="p-3 text-center text-green-400">{kw.searchVolume.toLocaleString()}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${kw.difficulty < 40 ? 'bg-green-800 text-green-200' : kw.difficulty < 70 ? 'bg-yellow-800 text-yellow-200' : 'bg-red-800 text-red-200'}`}>
                        {kw.difficulty}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SEO Report Section */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
           <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-semibold text-pink-400">SEO Audit Report</h3>
              <button onClick={copyReportToClipboard} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition">
                <ClipboardIcon className="w-4 h-4" />
                Copy
              </button>
            </div>
          <div className="prose prose-invert prose-sm sm:prose-base max-w-none max-h-[550px] overflow-y-auto pr-2">
            {seoReport ? (
              <ReactMarkdown>{seoReport}</ReactMarkdown>
            ) : (
              <p>Generating report...</p>
            )}
          </div>
        </div>
      </div>
      
      <div className="text-center mt-8">
        {error && <p className="mb-4 text-red-400">{error}</p>}
        <button
          onClick={onGenerateArticles}
          disabled={selectedKeywords.size === 0}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-8 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-transform duration-200 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
        >
          Generate {selectedKeywords.size > 0 ? `${selectedKeywords.size} `: ''}Article{selectedKeywords.size !== 1 ? 's' : ''}
        </button>
      </div>
    </div>
  );
};

export default AnalysisStep;
