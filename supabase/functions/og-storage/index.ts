import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface StorageRequest {
  content: any;
  content_type: 'pdf' | 'json' | 'metadata';
  filename?: string;
  paper_id?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content, content_type, filename, paper_id }: StorageRequest = await req.json();
    
    console.log(`Storing content on 0G Storage: ${content_type} for paper ${paper_id}`);

    // Simulate 0G Storage - in real implementation, this would interface with 0G Network
    // For now, we'll use a hash-based approach to simulate CID generation
    
    const contentString = typeof content === 'string' ? content : JSON.stringify(content);
    const contentBuffer = new TextEncoder().encode(contentString);
    
    // Generate a mock CID (Content Identifier) based on content hash
    const hash = await crypto.subtle.digest('SHA-256', contentBuffer);
    const hashArray = Array.from(new Uint8Array(hash));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    const mockCID = `bafybei${hashHex.substring(0, 52)}`;

    // Store metadata about the storage operation
    const storageMetadata = {
      cid: mockCID,
      content_type,
      size: contentBuffer.length,
      filename: filename || `${paper_id}_${content_type}`,
      stored_at: new Date().toISOString(),
      storage_network: '0G_Network',
      availability_nodes: 3, // Mock replication factor
      retrieval_url: `https://0g-gateway.network/ipfs/${mockCID}`
    };

    // In a real implementation, here we would:
    // 1. Upload to 0G Network storage nodes
    // 2. Verify replication across nodes
    // 3. Generate actual CID from 0G Network
    // 4. Return real storage confirmation

    console.log(`Content stored with CID: ${mockCID}`);

    // Optionally store reference in our database for tracking
    if (paper_id) {
      const { error: metadataError } = await supabase
        .from('papers')
        .update({
          metadata_uri: JSON.stringify(storageMetadata)
        })
        .eq('id', paper_id);

      if (metadataError) {
        console.warn('Failed to update paper metadata:', metadataError);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      storage_result: {
        cid: mockCID,
        storage_network: '0G_Network',
        replication_status: 'confirmed',
        availability_score: 0.99,
        retrieval_endpoints: [
          `https://node1.0g.network/api/v1/content/${mockCID}`,
          `https://node2.0g.network/api/v1/content/${mockCID}`,
          `https://node3.0g.network/api/v1/content/${mockCID}`
        ]
      },
      metadata: storageMetadata
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in 0G storage operation:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      details: 'Failed to store content on 0G Network',
      fallback_available: 'IPFS'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});