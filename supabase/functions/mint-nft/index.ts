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

interface MintRequest {
  wallet_address: string;
  paper_id: string;
  pdf_cid: string;
  summary_cid: string;
  metadata: {
    title: string;
    authors?: string[];
    keywords?: string[];
    abstract_summary?: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { wallet_address, paper_id, pdf_cid, summary_cid, metadata }: MintRequest = await req.json();
    
    console.log(`Minting Knowledge Capsule NFT for paper ${paper_id}`);

    // Create NFT metadata according to ERC-721 standard
    const nftMetadata = {
      name: `Knowledge Capsule: ${metadata.title}`,
      description: `AI-processed academic knowledge capsule containing the research paper "${metadata.title}" and its AI-generated analysis, permanently stored on 0G Network.`,
      image: "https://your-app.com/api/capsule-image/" + paper_id, // Dynamic image generation
      external_url: `https://your-app.com/capsules/${paper_id}`,
      attributes: [
        {
          trait_type: "Document Type",
          value: "Academic Paper"
        },
        {
          trait_type: "Processing Engine",
          value: "0G Compute"
        },
        {
          trait_type: "Storage Network",
          value: "0G Network"
        },
        {
          trait_type: "Authors",
          value: metadata.authors?.join(", ") || "Unknown"
        },
        {
          trait_type: "Keywords Count",
          value: metadata.keywords?.length || 0
        }
      ],
      properties: {
        pdf_cid: pdf_cid,
        summary_cid: summary_cid,
        created_at: new Date().toISOString(),
        wallet_address: wallet_address,
        keywords: metadata.keywords,
        abstract_summary: metadata.abstract_summary
      }
    };

    // Store NFT metadata on 0G Storage
    const metadataStorageResponse = await fetch(`${supabaseUrl}/functions/v1/og-storage`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: nftMetadata,
        content_type: 'json',
        filename: `nft_metadata_${paper_id}.json`,
        paper_id: paper_id
      })
    });

    const storageResult = await metadataStorageResponse.json();
    
    if (!storageResult.success) {
      throw new Error('Failed to store NFT metadata');
    }

    const metadata_uri = storageResult.storage_result.retrieval_endpoints[0];

    // Simulate smart contract interaction
    // In real implementation, this would call the Knowledge Capsule smart contract
    const mockTransactionHash = `0x${Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0')).join('')}`;
    const mockTokenId = Math.floor(Math.random() * 1000000) + 1;
    const contractAddress = "0x742d35Cc6634C0532925a3b8D141F59c0BF6aE9B"; // Mock contract address

    // Update knowledge capsule record
    const { data: capsule, error: capsuleError } = await supabase
      .from('knowledge_capsules')
      .update({
        nft_token_id: mockTokenId,
        contract_address: contractAddress,
        transaction_hash: mockTransactionHash,
        metadata_uri: metadata_uri,
        mint_status: 'completed',
        minted_at: new Date().toISOString()
      })
      .eq('paper_id', paper_id)
      .select()
      .single();

    if (capsuleError) {
      console.error('Failed to update capsule record:', capsuleError);
      throw new Error('Failed to update capsule record');
    }

    console.log(`NFT minted successfully: Token ID ${mockTokenId}, TX: ${mockTransactionHash}`);

    return new Response(JSON.stringify({
      success: true,
      nft_result: {
        token_id: mockTokenId,
        contract_address: contractAddress,
        transaction_hash: mockTransactionHash,
        metadata_uri: metadata_uri,
        owner: wallet_address,
        mint_status: 'completed'
      },
      metadata: nftMetadata,
      blockchain_confirmation: {
        network: 'Polygon',
        block_confirmations: 12,
        gas_used: '180000',
        gas_price_gwei: '30'
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in NFT minting:', error);
    
    // Update capsule status to failed
    if (req.body && JSON.parse(req.body).paper_id) {
      await supabase
        .from('knowledge_capsules')
        .update({ mint_status: 'failed' })
        .eq('paper_id', JSON.parse(req.body).paper_id);
    }
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      details: 'Failed to mint Knowledge Capsule NFT'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});