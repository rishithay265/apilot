import React, { useState, useCallback } from 'react';
import { AppStep, KeywordMetric, GeneratedArticle, ChartData } from './types';
import { extractKeywordsAndMetrics, generateSeoAudit, generateArticleForKeyword } from './services/geminiService';
import UrlInputStep from './components/UrlInputStep';
import AnalysisStep from './components/AnalysisStep';
import ArticleViewStep from './components/ArticleViewStep';
import Loader from './components/Loader';
import { MagicWandIcon } from './components/icons/MagicWandIcon';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.URL_INPUT);
  const [url, setUrl] = useState<string>('');
  const [keywords, setKeywords] = useState<KeywordMetric[]>([]);
  const [seoReport, setSeoReport] = useState<string | null>(null);
  const [selectedKeywords, setSelectedKeywords] = useState<Set<string>>(new Set());
  const [generatedArticles, setGeneratedArticles] = useState<GeneratedArticle[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleUrlSubmit = async (submittedUrl: string) => {
    if (!submittedUrl) {
      setError('Please enter a valid URL.');
      return;
    }
    setUrl(submittedUrl);
    setIsLoading(true);
    setError(null);

    try {
      setLoadingMessage('Analyzing URL and extracting keywords...');
      const keywordData = await extractKeywordsAndMetrics(submittedUrl);
      setKeywords(keywordData);

      setLoadingMessage('Generating comprehensive SEO audit report...');
      const report = await generateSeoAudit(submittedUrl, keywordData);
      setSeoReport(report);

      setStep(AppStep.ANALYSIS);
    } catch (e) {
      console.error(e);
      setError('Failed to analyze the URL. Please check the console for details and ensure your API key is configured.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleArticleGeneration = async () => {
    if (selectedKeywords.size === 0) {
      setError('Please select at least one keyword to generate articles.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedArticles([]);
    const articles: GeneratedArticle[] = [];

    try {
      const keywordsToGenerate = Array.from(selectedKeywords);
      for (let i = 0; i < keywordsToGenerate.length; i++) {
        const keyword = keywordsToGenerate[i];
        setLoadingMessage(`Generating article ${i + 1}/${keywordsToGenerate.length}: "${keyword}"...`);
        const article = await generateArticleForKeyword(keyword, url);
        articles.push(article);
        setGeneratedArticles([...articles]);
      }
      setStep(AppStep.ARTICLE_VIEW);
    } catch (e) {
      console.error(e);
      setError('An error occurred during article generation. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = () => {
    setStep(AppStep.URL_INPUT);
    setUrl('');
    setKeywords([]);
    setSeoReport(null);
    setSelectedKeywords(new Set());
    setGeneratedArticles([]);
    setError(null);
  };
  
  const renderContent = () => {
    if (isLoading) {
      return <Loader message={loadingMessage} />;
    }

    switch (step) {
      case AppStep.URL_INPUT:
        return <UrlInputStep onSubmit={handleUrlSubmit} error={error} />;
      case AppStep.ANALYSIS:
        return (
          <AnalysisStep
            url={url}
            keywords={keywords}
            seoReport={seoReport}
            selectedKeywords={selectedKeywords}
            setSelectedKeywords={setSelectedKeywords}
            onGenerateArticles={handleArticleGeneration}
            error={error}
          />
        );
      case AppStep.ARTICLE_VIEW:
        return <ArticleViewStep articles={generatedArticles} onRestart={handleRestart} keywords={keywords} seoReport={seoReport} />;
      default:
        return <UrlInputStep onSubmit={handleUrlSubmit} error={error} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-gray-100 font-sans relative overflow-hidden">
      {/* Neon Background Effects */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2300ffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
      }}></div>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-cyan-500/5 via-transparent to-blue-500/5"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      
      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-6 mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full blur-lg opacity-60 animate-pulse shadow-2xl shadow-cyan-500/50"></div>
              <img 
                src="/images/amro-pilot-logo.png" 
                alt="Amro Pilot Logo" 
                className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-cyan-400/50 shadow-2xl shadow-cyan-500/30"
              />
            </div>
            <div className="text-left">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-300 leading-tight drop-shadow-2xl" style={{textShadow: '0 0 30px rgba(6, 182, 212, 0.5)'}}>
                AMRO PILOT
              </h1>
              <div className="h-1 w-32 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full mt-2 shadow-lg shadow-cyan-500/50"></div>
            </div>
          </div>
          <div className="max-w-4xl mx-auto">
            <p className="text-xl sm:text-2xl text-gray-300 font-light leading-relaxed mb-4">
              Transform Any URL Into 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 font-bold drop-shadow-lg" style={{textShadow: '0 0 20px rgba(6, 182, 212, 0.3)'}}> Rank-Dominating Content</span>
            </p>
            <p className="text-lg text-gray-400 font-medium">
              AI-Powered SEO Content Generation • 2500+ Word Articles • Professional Images • Complete SEO Optimization
            </p>
          </div>
        </header>
        
        <main className="bg-black/20 backdrop-blur-xl rounded-3xl shadow-2xl border border-cyan-500/20 p-6 sm:p-10 min-h-[65vh] relative overflow-hidden">
          {/* Neon Glass Effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent rounded-3xl"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 shadow-lg shadow-cyan-500/50"></div>
          
          <div className="relative z-10">
            {renderContent()}
          </div>
        </main>
        
        <footer className="text-center mt-12">
          <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
            <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-pulse shadow-lg shadow-cyan-500/50"></div>
            <p>Powered by <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 font-semibold">Amro Pilot</span> • Professional SEO Content Generation</p>
            <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-pulse shadow-lg shadow-cyan-500/50"></div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
