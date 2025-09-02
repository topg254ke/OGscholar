import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const openaiApiKey = Deno.env.get('OPENAI_API_KEY')!;

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ProcessingRequest {
  text_content: string;
  processing_type: 'summary' | 'detailed' | 'keywords' | 'analysis';
  paper_title?: string;
  authors?: string[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text_content, processing_type = 'summary', paper_title, authors }: ProcessingRequest = await req.json();
    
    console.log(`Processing request: ${processing_type} for "${paper_title}"`);

    // Simulate 0G Compute processing - in real implementation, this would call 0G Network APIs
    let prompt = '';
    let maxTokens = 1500;

    switch (processing_type) {
      case 'summary':
        prompt = `Analyze this research paper and provide a comprehensive summary. Include:
        1. Main research question/objective
        2. Key methodology
        3. Primary findings
        4. Significance and implications
        
        Paper: "${paper_title || 'Research Paper'}"
        Content: ${text_content.substring(0, 8000)}`;
        break;
        
      case 'detailed':
        prompt = `Provide a detailed analysis of this research paper with:
        1. Abstract/Executive Summary (2-3 sentences)
        2. Background and Context
        3. Methodology and Approach
        4. Key Findings and Results
        5. Discussion and Implications
        6. Limitations and Future Work
        7. Keywords (5-10 terms)
        8. Field Category
        
        Format as JSON with these sections clearly labeled.
        
        Paper: "${paper_title || 'Research Paper'}"
        Content: ${text_content.substring(0, 12000)}`;
        maxTokens = 2500;
        break;
        
      case 'keywords':
        prompt = `Extract 10-15 relevant keywords and keyphrases from this research paper. Focus on:
        - Technical terms and concepts
        - Methodological approaches
        - Subject matter domains
        - Key findings descriptors
        
        Return as a JSON array of strings.
        
        Content: ${text_content.substring(0, 6000)}`;
        maxTokens = 500;
        break;
        
      case 'analysis':
        prompt = `Perform deep content analysis of this research paper:
        1. Research domain and field classification
        2. Innovation level and contribution assessment
        3. Methodology robustness evaluation
        4. Citation potential and impact prediction
        5. Key strengths and weaknesses
        6. Related research areas
        
        Content: ${text_content.substring(0, 10000)}`;
        maxTokens = 2000;
        break;
    }

    // Call OpenAI API (fallback for 0G Compute)
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          {
            role: 'system',
            content: 'You are an expert academic researcher and AI analyst specializing in processing and summarizing research papers. Provide thorough, accurate, and insightful analysis.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_completion_tokens: maxTokens,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const result = data.choices[0].message.content;

    // Parse result if it's JSON format (for detailed analysis)
    let parsedResult;
    try {
      parsedResult = JSON.parse(result);
    } catch (e) {
      parsedResult = { content: result, type: processing_type };
    }

    console.log(`Processing completed for ${processing_type}`);

    return new Response(JSON.stringify({
      success: true,
      processing_type,
      result: parsedResult,
      metadata: {
        paper_title,
        authors,
        processed_at: new Date().toISOString(),
        processing_engine: '0G_Compute_Fallback_OpenAI'
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in 0G compute processing:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      details: 'Failed to process content with 0G Compute'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});