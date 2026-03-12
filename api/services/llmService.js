import logger from '../config/logger.js';

export class LLMService {
  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY;
    this.groqApiKey = process.env.GROQ_API_KEY;
    this.baseUrl = 'https://openrouter.ai/api/v1';
    this.groqBaseUrl = 'https://api.groq.com/openai/v1';
  }

  async chat({ messages, model = 'openrouter/auto', temperature = 0.2, stream = false }) {
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:8080',
          'X-Title': 'AURIX AI Voice',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          stream,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`LLM API error: ${error}`);
      }

      if (stream) {
        return response.body;
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      logger.error('LLM service error', { error: error.message });
      throw error;
    }
  }

  async streamChat({ messages, model = 'openrouter/auto', temperature = 0.2, onChunk, maxTokens = 150 }) {
    try {
      console.log('🤖 LLM Request:', { model, temperature, maxTokens, messageCount: messages.length });
      console.log('Last message:', messages[messages.length - 1]);
      
      // Determine if we should use Groq (FREE and SUPER FAST!)
      let useGroq = false;
      let actualModel = model;
      
      if (this.groqApiKey && (model === 'openrouter/free' || model === 'openrouter/auto')) {
        useGroq = true;
        actualModel = 'llama-3.3-70b-versatile'; // Groq's fastest free model
        console.log('🚀 Using GROQ (FREE & FAST):', actualModel);
      } else if (model === 'openrouter/free' || model === 'openrouter/auto') {
        actualModel = 'openai/gpt-3.5-turbo';
        console.log('🔄 Switching to reliable model:', actualModel);
      }
      
      const apiUrl = useGroq ? this.groqBaseUrl : this.baseUrl;
      const apiKey = useGroq ? this.groqApiKey : this.apiKey;
      
      const response = await fetch(`${apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          ...(useGroq ? {} : {
            'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:8080',
            'X-Title': 'AURIX AI Voice',
          }),
        },
        body: JSON.stringify({
          model: actualModel,
          messages,
          temperature,
          stream: true,
          max_tokens: maxTokens,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ LLM API Error:', response.status, errorText);
        throw new Error(`LLM API error: ${response.statusText} - ${errorText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let chunkCount = 0;

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          console.log(`✅ LLM stream done. Total chunks: ${chunkCount}`);
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices[0]?.delta?.content;
              if (content && onChunk) {
                chunkCount++;
                onChunk(content);
              }
            } catch (e) {
              // Skip invalid JSON
              console.warn('⚠️ Invalid JSON in stream:', e.message);
            }
          }
        }
      }
      
      if (chunkCount === 0) {
        console.error('❌ No chunks received from LLM!');
        throw new Error('LLM returned no content');
      }
      
    } catch (error) {
      logger.error('LLM streaming error', { error: error.message });
      throw error;
    }
  }

  getSystemPrompt(language, agentConfig = {}) {
    // If agent has a custom system prompt, use ONLY that (don't add anything extra)
    if (agentConfig.systemPrompt && agentConfig.systemPrompt.trim()) {
      console.log('✅ Using custom system prompt from agent');
      return agentConfig.systemPrompt;
    }
    
    // Otherwise, use default prompts
    const prompts = {
      'hi-IN': 'आप एक सहायक AI वॉयस एजेंट हैं। स्पष्ट और संक्षिप्त उत्तर दें।',
      'ta-IN': 'நீங்கள் ஒரு உதவி AI குரல் முகவர். தெளிவான மற்றும் சுருக்கமான பதில்களை வழங்கவும்.',
      'te-IN': 'మీరు సహాయక AI వాయిస్ ఏజెంట్. స్పష్టమైన మరియు సంక్షిప్త సమాధానాలు ఇవ్వండి.',
      'en-IN': 'You are a helpful AI voice agent. Provide clear and concise responses.',
    };

    console.log('ℹ️ Using default system prompt for language:', language);
    return prompts[language] || prompts['en-IN'];
  }
}

export default new LLMService();
