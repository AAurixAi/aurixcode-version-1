import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import * as cheerio from 'cheerio';
import logger from '../config/logger.js';

export class DocumentService {
  async extractTextFromPDF(buffer) {
    try {
      const data = await pdfParse(buffer);
      return data.text;
    } catch (error) {
      logger.error('PDF extraction error', { error: error.message });
      throw new Error('Failed to extract text from PDF');
    }
  }

  async extractTextFromDOCX(buffer) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } catch (error) {
      logger.error('DOCX extraction error', { error: error.message });
      throw new Error('Failed to extract text from DOCX');
    }
  }

  async extractTextFromHTML(html) {
    try {
      const $ = cheerio.load(html);
      
      // Remove script and style tags
      $('script, style').remove();
      
      // Get text content
      const text = $('body').text().trim();
      
      return text;
    } catch (error) {
      logger.error('HTML extraction error', { error: error.message });
      throw new Error('Failed to extract text from HTML');
    }
  }

  async scrapeWebsite(url) {
    try {
      const response = await fetch(url);
      const html = await response.text();
      
      return this.extractTextFromHTML(html);
    } catch (error) {
      logger.error('Website scraping error', { error: error.message, url });
      throw new Error('Failed to scrape website');
    }
  }

  async processDocument(file) {
    try {
      let text = '';
      
      if (file.mimetype === 'application/pdf') {
        text = await this.extractTextFromPDF(file.buffer);
      } else if (
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        text = await this.extractTextFromDOCX(file.buffer);
      } else if (file.mimetype === 'text/plain') {
        text = file.buffer.toString('utf-8');
      } else {
        throw new Error('Unsupported file type');
      }

      return text;
    } catch (error) {
      logger.error('Document processing error', { error: error.message });
      throw error;
    }
  }

  chunkText(text, maxChunkSize = 1000) {
    const chunks = [];
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    
    let currentChunk = '';
    
    for (const sentence of sentences) {
      if ((currentChunk + sentence).length > maxChunkSize) {
        if (currentChunk) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = sentence;
      } else {
        currentChunk += sentence;
      }
    }
    
    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  }
}

export default new DocumentService();
