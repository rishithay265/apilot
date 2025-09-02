import React, { useState, useRef } from 'react';
import { GeneratedArticle } from '../types';
import ReactMarkdown from 'react-markdown';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

interface ArticleViewStepProps {
  articles: GeneratedArticle[];
  onRestart: () => void;
  keywords?: any[];
  seoReport?: string | null;
}

const ArticleViewStep: React.FC<ArticleViewStepProps> = ({ articles, onRestart, keywords = [], seoReport = null }) => {
  const [selectedArticleIndex, setSelectedArticleIndex] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const articleRef = useRef<HTMLDivElement>(null);
  const selectedArticle = articles[selectedArticleIndex];

  const renderContent = (content: string, inlineImages: { [key: string]: string }) => {
    let finalContent = content;
    
    console.log('Processing content with inline images:', inlineImages);
    console.log('Original content length:', content.length);
    
    // Replace image placeholders with proper markdown image syntax
    for (const placeholder in inlineImages) {
      const imageUrl = inlineImages[placeholder];
      const altText = placeholder.replace('[IMAGE: ', '').replace(']', '');
      console.log(`Replacing placeholder: ${placeholder}`);
      console.log(`Image URL: ${imageUrl ? imageUrl.substring(0, 100) + '...' : 'NULL'}`);
      console.log(`Alt text: ${altText}`);
      
      if (imageUrl && imageUrl.trim() !== '') {
        const imageMarkdown = `\n\n![${altText}](${imageUrl})\n\n`;
        finalContent = finalContent.replace(placeholder, imageMarkdown);
        console.log(`Successfully replaced placeholder with markdown`);
      } else {
        console.warn(`Skipping placeholder with empty URL: ${placeholder}`);
      }
    }
    
    // Remove chart placeholder as we'll render it separately
    finalContent = finalContent.replace('[CHART_DATA]', '');
    
    console.log('Final content after image processing:', finalContent.substring(0, 500));
    console.log('Final content length:', finalContent.length);
    
    return (
      <ReactMarkdown 
        components={{ 
                         img: ({node, ...props}) => {
                 console.log('Rendering img with props:', props);
                 if (!props.src || props.src === '') {
                   console.warn('Empty src detected, skipping image render');
                   return null;
                 }
                 return (
                   <img 
                     {...props} 
                     style={{
                       maxWidth: '100%', 
                       height: 'auto', 
                       borderRadius: '12px', 
                       boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.1)',
                       margin: '24px 0',
                       display: 'block',
                       backgroundColor: '#374151'
                     }}
                     loading="lazy"
                     onError={(e) => {
                       console.error('Image failed to load:', props.src);
                       const target = e.target as HTMLImageElement;
                       target.style.display = 'none';
                       const errorDiv = document.createElement('div');
                       errorDiv.className = 'bg-gray-700 text-gray-400 p-4 rounded-lg text-center my-6';
                       errorDiv.textContent = 'Image failed to load';
                       target.parentNode?.insertBefore(errorDiv, target);
                     }}
                     onLoad={() => {
                       console.log('Image loaded successfully:', props.src);
                     }}
                   />
                 );
               },
          a: ({node, ...props}) => (
            <a 
              {...props} 
              className="text-blue-400 hover:text-blue-300 underline transition-colors duration-200" 
              target="_blank" 
              rel="noopener noreferrer"
            />
          ),
          h1: ({node, ...props}) => <h1 {...props} className="text-3xl font-bold text-white mb-6 mt-8"/>,
          h2: ({node, ...props}) => <h2 {...props} className="text-2xl font-semibold text-white mb-4 mt-6"/>,
          h3: ({node, ...props}) => <h3 {...props} className="text-xl font-semibold text-white mb-3 mt-4"/>,
          p: ({node, ...props}) => <p {...props} className="text-gray-300 mb-4 leading-relaxed"/>,
          ul: ({node, ...props}) => <ul {...props} className="list-disc list-inside text-gray-300 mb-4 space-y-2"/>,
          ol: ({node, ...props}) => <ol {...props} className="list-decimal list-inside text-gray-300 mb-4 space-y-2"/>,
          li: ({node, ...props}) => <li {...props} className="text-gray-300"/>,
          blockquote: ({node, ...props}) => <blockquote {...props} className="border-l-4 border-purple-500 pl-4 italic text-gray-300 my-4"/>,
          code: ({node, ...props}) => <code {...props} className="bg-gray-700 px-2 py-1 rounded text-sm text-green-400"/>,
          pre: ({node, ...props}) => <pre {...props} className="bg-gray-800 p-4 rounded-lg overflow-x-auto my-4"/>,
        }} 
      >
        {finalContent}
      </ReactMarkdown>
    );
  };

  const downloadKeywordsCSV = () => {
    if (keywords.length === 0) return;
    
    const csvContent = [
      ['Keyword', 'Search Volume', 'Difficulty', 'Competitors'],
      ...keywords.map(k => [k.keyword, k.searchVolume, k.difficulty, k.competitors.join('; ')])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'seo-keywords.csv');
  };

  const downloadSEOReport = () => {
    if (!seoReport) return;
    
    const blob = new Blob([seoReport], { type: 'text/markdown;charset=utf-8;' });
    saveAs(blob, 'seo-audit-report.md');
  };

  const downloadArticleAsMarkdown = (article: GeneratedArticle) => {
    let content = `# ${article.title}\n\n`;
    
    // Add SEO metadata as frontmatter
    content += `---\n`;
    content += `title: "${article.title}"\n`;
    content += `description: "${article.seoMetadata.metaDescription}"\n`;
    content += `keywords: "${article.seoMetadata.focusKeyword}, ${article.seoMetadata.secondaryKeywords.join(', ')}"\n`;
    content += `reading_time: ${article.seoMetadata.readingTime}\n`;
    content += `word_count: ${article.seoMetadata.wordCount}\n`;
    content += `focus_keyword: "${article.seoMetadata.focusKeyword}"\n`;
    content += `internal_links: ${article.seoMetadata.internalLinks.length}\n`;
    content += `external_links: ${article.seoMetadata.externalLinks.length}\n`;
    content += `generated_by: "Amro Pilot"\n`;
    content += `date: "${new Date().toISOString()}"\n`;
    content += `---\n\n`;
    
    content += `**Focus Keyword:** ${article.keyword}\n\n`;
    content += `![Featured Image](${article.featuredImageUrl})\n\n`;
    
    // Add schema markup as HTML comment
    content += `<!-- Schema Markup -->\n`;
    content += `<script type="application/ld+json">\n${article.seoMetadata.schemaMarkup}\n</script>\n\n`;
    
    // Process content and replace image placeholders with markdown
    let processedContent = article.content;
    for (const placeholder in article.inlineImages) {
      const imageUrl = article.inlineImages[placeholder];
      const altText = placeholder.replace('[IMAGE: ', '').replace(']', '');
      const imageMarkdown = `![${altText}](${imageUrl})\n\n`;
      processedContent = processedContent.replace(placeholder, imageMarkdown);
    }
    
    content += processedContent;
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    saveAs(blob, `${article.keyword.replace(/\s+/g, '-').toLowerCase()}-article.md`);
  };

  const downloadArticleAsPDF = async (article: GeneratedArticle) => {
    if (!articleRef.current) return;
    
    setIsDownloading(true);
    try {
      // Create a temporary container for better PDF generation
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.width = '800px';
      tempContainer.style.backgroundColor = '#ffffff';
      tempContainer.style.color = '#000000';
      tempContainer.style.padding = '40px';
      tempContainer.style.fontFamily = 'Arial, sans-serif';
      
      // Clone the article content and modify styles for PDF
      const clonedContent = articleRef.current.cloneNode(true) as HTMLElement;
      
      // Update styles for PDF
      const style = document.createElement('style');
      style.textContent = `
        * { color: #000000 !important; }
        h1, h2, h3, h4, h5, h6 { color: #000000 !important; }
        p, li, span, div { color: #000000 !important; }
        .bg-gray-800, .bg-gray-700, .bg-gray-900 { background-color: #ffffff !important; }
        .text-white, .text-gray-300, .text-gray-400 { color: #000000 !important; }
        .border-gray-700 { border-color: #cccccc !important; }
        img { max-width: 100% !important; height: auto !important; }
      `;
      
      tempContainer.appendChild(style);
      tempContainer.appendChild(clonedContent);
      document.body.appendChild(tempContainer);
      
      const canvas = await html2canvas(tempContainer, {
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: 800,
        height: tempContainer.scrollHeight
      });
      
      // Clean up
      document.body.removeChild(tempContainer);
      
      const imgData = canvas.toDataURL('image/png', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`${article.keyword.replace(/\s+/g, '-').toLowerCase()}-article.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('PDF generation failed. Please try downloading as Markdown or Text instead.');
    } finally {
      setIsDownloading(false);
    }
  };

  const downloadArticleAsTXT = (article: GeneratedArticle) => {
    let content = `${article.title}\n`;
    content += `Generated by Amro Pilot\n`;
    content += `Date: ${new Date().toLocaleDateString()}\n`;
    content += `\n=== SEO METADATA ===\n`;
    content += `Focus Keyword: ${article.keyword}\n`;
    content += `Meta Description: ${article.seoMetadata.metaDescription}\n`;
    content += `Secondary Keywords: ${article.seoMetadata.secondaryKeywords.join(', ')}\n`;
    content += `Reading Time: ${article.seoMetadata.readingTime} minutes\n`;
    content += `Word Count: ${article.seoMetadata.wordCount} words\n`;
    content += `Internal Links: ${article.seoMetadata.internalLinks.length}\n`;
    content += `External Links: ${article.seoMetadata.externalLinks.length}\n`;
    content += `\nFeatured Image: ${article.featuredImageUrl}\n\n`;
    content += `=== ARTICLE CONTENT ===\n\n`;
    
    // Remove markdown formatting for plain text
    let processedContent = article.content
      .replace(/#{1,6}\s/g, '') // Remove headers
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.*?)\*/g, '$1') // Remove italic
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links, keep text
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '[Image: $1]') // Convert images to text
      .replace(/`([^`]+)`/g, '$1'); // Remove code formatting
    
    // Replace image placeholders with text descriptions
    for (const placeholder in article.inlineImages) {
      const altText = placeholder.replace('[IMAGE: ', '').replace(']', '');
      processedContent = processedContent.replace(placeholder, `[Image: ${altText}]`);
    }
    
    content += processedContent;
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    saveAs(blob, `${article.keyword.replace(/\s+/g, '-').toLowerCase()}-article.txt`);
  };

  if (!selectedArticle) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-4">No articles generated.</h2>
        <button
          onClick={onRestart}
          className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 px-8 rounded-xl hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-cyan-500/50"
        >
          Start Over
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-1/4 space-y-6">
          <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-cyan-500/20 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-lg shadow-cyan-500/50"></div>
              Generated Articles
            </h3>
          <ul className="space-y-2">
            {articles.map((article, index) => (
              <li key={index}>
                <button
                  onClick={() => setSelectedArticleIndex(index)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 ${
                    index === selectedArticleIndex
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-2xl shadow-cyan-500/50 transform scale-105'
                        : 'bg-black/20 hover:bg-black/30 text-gray-300 hover:text-white border border-cyan-500/20 hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="truncate font-medium">{article.title}</div>
                    <div className="text-xs opacity-75 mt-1 flex items-center gap-1">
                      <div className="w-1 h-1 bg-current rounded-full"></div>
                      {article.keyword}
                    </div>
                </button>
              </li>
            ))}
          </ul>
          </div>

          {/* Download Section */}
          <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-cyan-500/20 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-lg shadow-cyan-500/50"></div>
              Download Options
            </h3>
            
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-gray-300 mb-2">Current Article</h4>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => downloadArticleAsMarkdown(selectedArticle)}
                    className="bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white text-sm py-2 px-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/50"
                  >
                    📄 Markdown
                  </button>
                  <button
                    onClick={() => downloadArticleAsPDF(selectedArticle)}
                    disabled={isDownloading}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white text-sm py-2 px-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/50 disabled:transform-none"
                  >
                    {isDownloading ? '⏳ Generating...' : '📋 PDF'}
                  </button>
                  <button
                    onClick={() => downloadArticleAsTXT(selectedArticle)}
                    className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white text-sm py-2 px-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                  >
                    📝 Text
                  </button>
                </div>
              </div>

              {keywords.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">SEO Data</h4>
                  <button
                    onClick={downloadKeywordsCSV}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white text-sm py-2 px-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/50 w-full"
                  >
                    📊 Keywords CSV
                  </button>
                </div>
              )}

              {seoReport && (
                <div>
                  <button
                    onClick={downloadSEOReport}
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white text-sm py-2 px-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/50 w-full"
                  >
                    📈 SEO Report
                  </button>
                </div>
              )}
            </div>
          </div>

            <button
              onClick={onRestart}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 px-6 rounded-xl hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-cyan-500/50"
            >
            🚀 Start New Project
            </button>
        </aside>
        
        {/* Main Article Content */}
        <main className="lg:w-3/4">
          <div 
            ref={articleRef}
            className="bg-black/20 backdrop-blur-sm p-6 sm:p-8 rounded-2xl border border-cyan-500/20 max-h-[85vh] overflow-y-auto custom-scrollbar shadow-2xl"
          >
          <article className="prose prose-invert prose-lg max-w-none">
              <header className="mb-8">
                <h1 className="text-4xl font-bold text-white mb-4 leading-tight">{selectedArticle.title}</h1>
                
                {/* SEO Metadata Display */}
                <div className="bg-black/30 border border-cyan-500/20 rounded-lg p-4 mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-lg shadow-cyan-500/50"></div>
                    SEO Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold text-white">Meta Description:</span><br/>
                        <span className="text-gray-400">{selectedArticle.seoMetadata.metaDescription}</span>
                      </p>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold text-white">Focus Keyword:</span> 
                        <span className="text-cyan-300 ml-2">{selectedArticle.seoMetadata.focusKeyword}</span>
                      </p>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold text-white">Secondary Keywords:</span><br/>
                        <span className="text-gray-400">{selectedArticle.seoMetadata.secondaryKeywords.join(', ')}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold text-white">Reading Time:</span> 
                        <span className="text-cyan-300 ml-2">{selectedArticle.seoMetadata.readingTime} minutes</span>
                      </p>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold text-white">Word Count:</span> 
                        <span className="text-blue-300 ml-2">{selectedArticle.seoMetadata.wordCount} words</span>
                      </p>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold text-white">Internal Links:</span> 
                        <span className="text-cyan-300 ml-2">{selectedArticle.seoMetadata.internalLinks.length}</span>
                      </p>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold text-white">External Links:</span> 
                        <span className="text-blue-300 ml-2">{selectedArticle.seoMetadata.externalLinks.length}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
                  <span className="bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full border border-cyan-500/30">
                    Keyword: {selectedArticle.keyword}
                  </span>
                  <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30">
                    Generated by Amro Pilot
                  </span>
                  <span className="bg-cyan-400/20 text-cyan-200 px-3 py-1 rounded-full border border-cyan-400/30">
                    {selectedArticle.seoMetadata.readingTime} min read
                  </span>
                </div>
                <img 
                  src={selectedArticle.featuredImageUrl} 
                  alt={selectedArticle.title} 
                  className="rounded-xl shadow-2xl w-full h-auto max-h-96 object-cover" 
                />
              </header>
              
              <div className="article-content">
            {renderContent(selectedArticle.content, selectedArticle.inlineImages)}
              </div>
            
                          {selectedArticle.chartData && (
                <div className="my-10 bg-black/30 border border-cyan-500/20 p-6 rounded-xl">
                  <h3 className="text-2xl font-semibold mb-6 text-center text-white flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-lg shadow-cyan-500/50"></div>
                    Data Visualization
                  </h3>
                <div style={{ width: '100%', height: 400 }}>
                  <ResponsiveContainer>
                    <BarChart data={selectedArticle.chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                      <XAxis dataKey="name" stroke="#a0aec0" />
                      <YAxis stroke="#a0aec0" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#2d3748',
                          border: '1px solid #4a5568',
                            borderRadius: '8px',
                        }}
                      />
                        <Bar dataKey="value" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </article>
          </div>
        </main>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .custom-scrollbar::-webkit-scrollbar {
            width: 8px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #374151;
            border-radius: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #6b7280;
            border-radius: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #9ca3af;
          }
        `
      }} />
    </div>
  );
};

export default ArticleViewStep;