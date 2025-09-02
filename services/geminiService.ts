import { GoogleGenAI, Type } from "@google/genai";
import { KeywordMetric, GeneratedArticle, ChartData } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const keywordSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      keyword: {
        type: Type.STRING,
        description: "The extracted SEO keyword.",
      },
      searchVolume: {
        type: Type.INTEGER,
        description: "A fictional but realistic monthly search volume.",
      },
      difficulty: {
        type: Type.INTEGER,
        description: "A fictional keyword difficulty score from 0 to 100.",
      },
      competitors: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
        },
        description: "A list of 3 fictional top competing URLs.",
      },
    },
    required: ["keyword", "searchVolume", "difficulty", "competitors"],
  },
};

const chartDataSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            name: { type: Type.STRING },
            value: { type: Type.NUMBER },
        },
        required: ["name", "value"],
    },
};

export async function extractKeywordsAndMetrics(url: string): Promise<KeywordMetric[]> {
  const prompt = `You are an expert SEO analysis tool. Given the URL '${url}', conceptually analyze its content and purpose. Generate a list of 10-15 relevant primary and long-tail keywords. For each keyword, provide a fictional but realistic monthly search volume (as an integer), a keyword difficulty score (integer from 0 to 100), and a list of 3 fictional top competing URLs. Respond ONLY with JSON matching the provided schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: keywordSchema,
    },
  });

  const jsonString = response.text.trim();
  return JSON.parse(jsonString) as KeywordMetric[];
}

export async function generateSeoAudit(url: string, keywords: KeywordMetric[]): Promise<string> {
  const keywordSummary = keywords.map(k => `- ${k.keyword} (Volume: ${k.searchVolume}, Difficulty: ${k.difficulty})`).join('\n');
  
  const prompt = `You are an expert SEO auditor. Based on the URL '${url}' and the following keyword analysis data:\n${keywordSummary}\n\nGenerate a comprehensive, visually appealing SEO audit report in Markdown format. The report should be professional, insightful, and detailed. Cover the following sections:\n\n1.  **On-Page SEO Analysis**: (Title Tags, Meta Descriptions, Header Tags (H1, H2s), Content Quality & Relevance).\n2.  **Keyword Opportunities**: (Analysis of the provided keywords, identifying high-potential targets).\n3.  **Competitive Landscape**: (A brief overview of the competitive space based on the conceptual content).\n4.  **Actionable Recommendations**: (A prioritized list of concrete steps to improve SEO performance).

Use Markdown for formatting (headings, bold text, lists, etc.).`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text;
}

async function generateImage(prompt: string): Promise<string> {
    try {
        console.log(`Generating image with prompt: ${prompt}`);
        
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `Create a visually stunning, high-quality image for a blog post. Style: cinematic, professional photography. Prompt: ${prompt}`,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
            },
        });

        console.log('Image generation response:', response);

        if (response.generatedImages && response.generatedImages.length > 0) {
            const imageData = response.generatedImages[0];
            console.log('Image data received:', imageData);
            
            if (imageData.image && imageData.image.imageBytes) {
                const base64ImageBytes = imageData.image.imageBytes;
                console.log('Successfully generated image with base64 data');
                return `data:image/jpeg;base64,${base64ImageBytes}`;
            } else {
                throw new Error('No image bytes in response');
            }
        } else {
            throw new Error('No images generated in response');
        }
    } catch (error) {
        console.error('Image generation failed:', error);
        console.error('Error details:', error);
        // Return a placeholder image URL as fallback
        return `https://via.placeholder.com/800x450/374151/9CA3AF?text=Image+Generation+Failed`;
    }
}


export async function generateArticleForKeyword(keyword: string, userUrl?: string): Promise<GeneratedArticle> {
  const baseUrl = userUrl ? new URL(userUrl).origin : 'https://example.com';
  
  const articlePrompt = `You are a world-class SEO content writer. Your task is to write a comprehensive, engaging, and 'rank 1 able' article on the topic: '${keyword}'.

MANDATORY WORD COUNT REQUIREMENT: The article MUST be at least 2500 words. This is absolutely critical. Count your words and ensure you reach this minimum. Write extensively, thoroughly, and in great detail.

STRUCTURE REQUIREMENTS:
- Start with a compelling H1 title
- Create at least 8-10 H2 subheadings for comprehensive coverage
- Include multiple H3 subheadings under each H2
- Use bullet points and numbered lists extensively
- Provide detailed explanations for every point
- Include multiple examples and case studies
- Add comprehensive analysis and insights

CONTENT DEPTH REQUIREMENTS:
- Provide in-depth analysis of every aspect of the topic
- Include detailed explanations with multiple examples
- Cover all relevant subtopics and related areas
- Add comprehensive coverage that thoroughly explores the subject
- Include practical applications and real-world scenarios
- Provide extensive background information and context

CRITICAL LINKING REQUIREMENTS:
1. Include 3-4 internal links using proper markdown format: [Link Text](${baseUrl}/relevant-page) - these should link to relevant pages on the user's website like services, blog posts, or product pages
2. Include 3-4 external links to REAL, authoritative sources using proper markdown format: [Link Text](https://www.real-domain.com/page) - use actual working websites like:
   - Wikipedia articles
   - Government websites (.gov)
   - Educational institutions (.edu)
   - Industry authority sites
   - Major news outlets
   - Professional organizations

Examples of good external links:
- [According to Wikipedia](https://en.wikipedia.org/wiki/RelevantTopic)
- [As reported by the New York Times](https://www.nytimes.com/relevant-article)
- [Research from Harvard University](https://www.harvard.edu/relevant-research)
- [Industry data from Statista](https://www.statista.com/relevant-data)

Strategically place three placeholders for images using the format \`[IMAGE: a detailed, descriptive prompt for an image relevant to this section of the article]\`. The prompt should be creative and specific.
Place one placeholder for a data visualization using the format \`[CHART_DATA]\`.
Ensure the tone is authoritative yet accessible. The content should be high-quality, well-researched, and provide real value to the reader.`;

  const articleResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: articlePrompt,
  });
  let articleContent = articleResponse.text;

  // Extract H1 as title
  const titleMatch = articleContent.match(/^#\s(.+)/);
  const title = titleMatch ? titleMatch[1] : keyword;
  if (titleMatch) {
      articleContent = articleContent.substring(titleMatch[0].length).trim();
  }

  // Validate word count
  const wordCount = articleContent.split(/\s+/).length;
  console.log(`Generated article word count: ${wordCount}`);
  
  if (wordCount < 2500) {
    console.warn(`Article is only ${wordCount} words, regenerating with emphasis on length...`);
    
    // Regenerate with stronger emphasis on length
    const extendedPrompt = `${articlePrompt}

CRITICAL: The previous article was only ${wordCount} words. You MUST generate an article that is at least 2500 words. This is non-negotiable. Write much more extensively and in greater detail.`;

    const extendedResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: extendedPrompt,
    });
    
    articleContent = extendedResponse.text;
    
    // Extract title again
    const newTitleMatch = articleContent.match(/^#\s(.+)/);
    if (newTitleMatch) {
      articleContent = articleContent.substring(newTitleMatch[0].length).trim();
    }
    
    const newWordCount = articleContent.split(/\s+/).length;
    console.log(`Regenerated article word count: ${newWordCount}`);
  }

  // Generate Featured Image
  console.log('Generating featured image...');
  const featuredImageUrl = await generateImage(`Featured image for a blog post titled "${title}"`);
  console.log('Featured image generated:', featuredImageUrl);

  // Generate Inline Images
  const inlineImages: { [key: string]: string } = {};
  const imagePlaceholders = [...articleContent.matchAll(/\[IMAGE:\s([^\]]+)\]/g)];
  
  console.log(`Found ${imagePlaceholders.length} image placeholders to generate`);
  
  const imageGenerationPromises = imagePlaceholders.map(async (match, index) => {
    const placeholder = match[0];
    const prompt = match[1];
    console.log(`Generating image ${index + 1}: ${prompt}`);
    try {
      const imageUrl = await generateImage(prompt);
      inlineImages[placeholder] = imageUrl;
      console.log(`Successfully generated image ${index + 1}`);
    } catch (error) {
      console.error(`Failed to generate image ${index + 1}:`, error);
      // Use a fallback placeholder
      inlineImages[placeholder] = `https://via.placeholder.com/800x450/374151/9CA3AF?text=Image+${index + 1}`;
    }
  });

  await Promise.all(imageGenerationPromises);
  console.log('All images generated:', Object.keys(inlineImages).length);

  // Generate Chart Data
  let chartData: ChartData[] | null = null;
  if (articleContent.includes('[CHART_DATA]')) {
      const chartPrompt = `You are a data generation assistant. For an article about '${keyword}', create a simple JSON array of objects suitable for a bar chart. Each object should have a 'name' (string) and a 'value' (number). The data should be relevant to the keyword. Provide 5-7 data points. Respond ONLY with the JSON array matching the provided schema.`;
      
      const chartResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: chartPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: chartDataSchema,
        },
      });

      try {
        chartData = JSON.parse(chartResponse.text.trim());
      } catch (e) {
        console.error("Failed to parse chart data JSON:", e);
        chartData = null;
      }
  }

  // Generate SEO Metadata
  const seoMetadataPrompt = `You are an SEO expert. For the article titled "${title}" about the keyword "${keyword}", generate comprehensive SEO metadata. Provide a JSON response with the following structure:
{
  "metaDescription": "A compelling 150-160 character meta description that includes the focus keyword",
  "focusKeyword": "${keyword}",
  "secondaryKeywords": ["keyword1", "keyword2", "keyword3", "keyword4"],
  "readingTime": 5,
  "wordCount": 1200,
  "internalLinks": ["/internal-page-1", "/internal-page-2", "/internal-page-3"],
  "externalLinks": ["https://authoritative-source1.com", "https://authoritative-source2.com"],
  "schemaMarkup": "JSON-LD structured data for the article"
}

Make the meta description compelling and click-worthy. Choose 4 relevant secondary keywords. Estimate realistic reading time and word count. Provide 3 relevant internal link suggestions and 2 authoritative external sources. Include proper JSON-LD schema markup for an article.`;

  const seoResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: seoMetadataPrompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  let seoMetadata;
  try {
    seoMetadata = JSON.parse(seoResponse.text.trim());
  } catch (e) {
    console.error("Failed to parse SEO metadata JSON:", e);
    // Fallback metadata
    seoMetadata = {
      metaDescription: `Learn everything about ${keyword} in this comprehensive guide. Expert insights, tips, and strategies to help you succeed.`,
      focusKeyword: keyword,
      secondaryKeywords: [keyword + " guide", keyword + " tips", keyword + " strategies", keyword + " best practices"],
      readingTime: 5,
      wordCount: 1200,
      internalLinks: ["/blog/related-topic-1", "/blog/related-topic-2", "/blog/related-topic-3"],
      externalLinks: ["https://www.example.com/authoritative-source-1", "https://www.example.com/authoritative-source-2"],
      schemaMarkup: `{
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "${title}",
        "description": "Learn everything about ${keyword} in this comprehensive guide.",
        "author": {
          "@type": "Organization",
          "name": "Amro Pilot"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Amro Pilot"
        },
        "datePublished": "${new Date().toISOString()}",
        "dateModified": "${new Date().toISOString()}"
      }`
    };
  }

  return {
    keyword,
    title,
    content: articleContent,
    featuredImageUrl,
    inlineImages,
    chartData,
    seoMetadata,
  };
}
