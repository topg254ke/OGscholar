import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker properly
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

export interface ExtractedPDFContent {
  text: string;
  metadata: {
    title?: string;
    author?: string;
    pages: number;
  };
}

export async function extractPDFContent(file: File): Promise<ExtractedPDFContent> {
  try {
    console.log('Starting PDF extraction for file:', file.name);
    
    const arrayBuffer = await file.arrayBuffer();
    console.log('File loaded, size:', arrayBuffer.byteLength, 'bytes');
    
    // Configure PDF.js with options for better reliability
    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      useSystemFonts: true,
      disableFontFace: true,
      verbosity: pdfjsLib.VerbosityLevel.ERRORS
    });
    
    console.log('PDF loading task created, waiting for document...');
    const pdf = await loadingTask.promise;
    console.log('PDF loaded successfully, pages:', pdf.numPages);
    
    let fullText = '';
    const numPages = pdf.numPages;
    
    // Extract text from all pages with progress logging
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      console.log(`Processing page ${pageNum}/${numPages}...`);
      
      try {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => {
            if (typeof item.str === 'string') {
              return item.str;
            }
            return '';
          })
          .filter(str => str.trim().length > 0)
          .join(' ');
        
        if (pageText.trim()) {
          fullText += pageText + '\n\n';
        }
        
        // Clean up page resources
        page.cleanup();
      } catch (pageError) {
        console.warn(`Error processing page ${pageNum}:`, pageError);
        // Continue with other pages even if one fails
      }
    }

    console.log('Text extraction completed, total length:', fullText.length);

    // Get document metadata safely
    let metadata;
    try {
      metadata = await pdf.getMetadata();
      console.log('Metadata extracted successfully');
    } catch (metaError) {
      console.warn('Could not extract metadata:', metaError);
      metadata = { info: {} };
    }
    
    // Clean up document resources
    pdf.destroy();
    
    const result = {
      text: fullText.trim(),
      metadata: {
        title: (metadata.info as any)?.Title || file.name.replace('.pdf', ''),
        author: (metadata.info as any)?.Author || 'Unknown',
        pages: numPages,
      },
    };
    
    console.log('PDF extraction completed successfully');
    return result;
    
  } catch (error) {
    console.error('Error extracting PDF content:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to extract PDF content';
    if (error instanceof Error) {
      if (error.message.includes('Invalid PDF')) {
        errorMessage = 'The uploaded file appears to be corrupted or not a valid PDF';
      } else if (error.message.includes('password')) {
        errorMessage = 'This PDF is password protected and cannot be processed';
      } else if (error.message.includes('network') || error.message.includes('fetch')) {
        errorMessage = 'Network error while processing PDF. Please try again';
      } else {
        errorMessage = `PDF processing failed: ${error.message}`;
      }
    }
    
    throw new Error(errorMessage);
  }
}

export function chunkText(text: string, maxTokens: number = 2000): string[] {
  // Rough estimation: 1 token ≈ 4 characters
  const maxChars = maxTokens * 4;
  const chunks: string[] = [];
  
  let currentChunk = '';
  const sentences = text.split(/[.!?]+/);
  
  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChars) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence;
      } else {
        // If single sentence is too long, split by words
        const words = sentence.split(' ');
        let wordChunk = '';
        for (const word of words) {
          if ((wordChunk + word).length > maxChars) {
            if (wordChunk) {
              chunks.push(wordChunk.trim());
              wordChunk = word;
            }
          } else {
            wordChunk += ' ' + word;
          }
        }
        if (wordChunk) {
          currentChunk = wordChunk.trim();
        }
      }
    } else {
      currentChunk += sentence + '.';
    }
  }
  
  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks.filter(chunk => chunk.length > 0);
}