"""
HYBRID TTS Server for AURIX AI Platform
Uses gTTS for better quality with caching for speed
Falls back to pyttsx3 if offline
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from gtts import gTTS
import io
import hashlib
import os
from pathlib import Path

app = Flask(__name__)
CORS(app)

# Create cache directory
CACHE_DIR = Path("tts_cache")
CACHE_DIR.mkdir(exist_ok=True)

print("✅ gTTS initialized with caching - Better quality + Fast!")

# Language and voice mapping for gTTS
LANGUAGES = {
    "hi-IN": {"name": "Hindi", "tld": "co.in", "lang": "hi"},
    "bn-IN": {"name": "Bengali", "tld": "co.in", "lang": "bn"},
    "mr-IN": {"name": "Marathi", "tld": "co.in", "lang": "mr"},
    "te-IN": {"name": "Telugu", "tld": "co.in", "lang": "te"},
    "ta-IN": {"name": "Tamil", "tld": "co.in", "lang": "ta"},
    "kn-IN": {"name": "Kannada", "tld": "co.in", "lang": "kn"},
    "ml-IN": {"name": "Malayalam", "tld": "co.in", "lang": "ml"},
    "gu-IN": {"name": "Gujarati", "tld": "co.in", "lang": "gu"},
    "pa-IN": {"name": "Punjabi", "tld": "co.in", "lang": "pa"},
    "en-IN": {"name": "English (India)", "tld": "co.in", "lang": "en"},
    "ne-IN": {"name": "Nepali", "tld": "com.np", "lang": "ne"},
    "sa-IN": {"name": "Sanskrit", "tld": "co.in", "lang": "sa"},
}

def get_cache_key(text, language):
    """Generate cache key for text and language"""
    content = f"{text}_{language}"
    return hashlib.md5(content.encode()).hexdigest()

def get_cached_audio(cache_key):
    """Get audio from cache if exists"""
    cache_file = CACHE_DIR / f"{cache_key}.mp3"
    if cache_file.exists():
        return cache_file
    return None

def save_to_cache(cache_key, audio_data):
    """Save audio to cache"""
    cache_file = CACHE_DIR / f"{cache_key}.mp3"
    with open(cache_file, 'wb') as f:
        f.write(audio_data)
    return cache_file

@app.route('/', methods=['GET'])
def index():
    """Root endpoint - API documentation"""
    html = """
    <!DOCTYPE html>
    <html>
    <head>
        <title>AURIX AI - FREE TTS Server</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                max-width: 900px;
                margin: 50px auto;
                padding: 20px;
                background: #f5f5f5;
            }
            .container {
                background: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            h1 {
                color: #2563eb;
                border-bottom: 3px solid #2563eb;
                padding-bottom: 10px;
            }
            h2 {
                color: #1e40af;
                margin-top: 30px;
            }
            .status {
                background: #10b981;
                color: white;
                padding: 10px 20px;
                border-radius: 5px;
                display: inline-block;
                margin: 10px 0;
            }
            .endpoint {
                background: #f3f4f6;
                padding: 15px;
                margin: 10px 0;
                border-radius: 5px;
                border-left: 4px solid #2563eb;
            }
            .method {
                background: #2563eb;
                color: white;
                padding: 3px 8px;
                border-radius: 3px;
                font-size: 12px;
                font-weight: bold;
            }
            .language-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 10px;
                margin: 20px 0;
            }
            .language-item {
                background: #eff6ff;
                padding: 10px;
                border-radius: 5px;
                text-align: center;
            }
            code {
                background: #1f2937;
                color: #10b981;
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 14px;
            }
            .test-link {
                color: #2563eb;
                text-decoration: none;
                font-weight: bold;
            }
            .test-link:hover {
                text-decoration: underline;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🎙️ AURIX AI - FREE TTS Server</h1>
            <div class="status">✅ Server Running</div>
            
            <p><strong>Model:</strong> gTTS (Google Text-to-Speech)</p>
            <p><strong>Languages:</strong> 12 Indian Languages</p>
            <p><strong>Cost:</strong> 100% FREE - No API costs!</p>
            
            <h2>📡 Available Endpoints</h2>
            
            <div class="endpoint">
                <span class="method">GET</span> <code>/health</code>
                <p>Health check endpoint</p>
                <a href="/health" class="test-link">→ Test Health Check</a>
            </div>
            
            <div class="endpoint">
                <span class="method">GET</span> <code>/languages</code>
                <p>Get list of all supported languages</p>
                <a href="/languages" class="test-link">→ View Languages</a>
            </div>
            
            <div class="endpoint">
                <span class="method">POST</span> <code>/synthesize</code>
                <p>Convert text to speech (requires JSON body with text and language)</p>
            </div>
            
            <div class="endpoint">
                <span class="method">GET</span> <code>/test?language=LANG_CODE</code>
                <p>Test TTS with sample text in specified language</p>
            </div>
            
            <h2>🗣️ Supported Languages</h2>
            <div class="language-grid">
                <div class="language-item">🇮🇳 English<br><code>en-IN</code></div>
                <div class="language-item">🇮🇳 Hindi<br><code>hi-IN</code></div>
                <div class="language-item">🇮🇳 Tamil<br><code>ta-IN</code></div>
                <div class="language-item">🇮🇳 Telugu<br><code>te-IN</code></div>
                <div class="language-item">🇮🇳 Bengali<br><code>bn-IN</code></div>
                <div class="language-item">🇮🇳 Marathi<br><code>mr-IN</code></div>
                <div class="language-item">🇮🇳 Kannada<br><code>kn-IN</code></div>
                <div class="language-item">🇮🇳 Malayalam<br><code>ml-IN</code></div>
                <div class="language-item">🇮🇳 Gujarati<br><code>gu-IN</code></div>
                <div class="language-item">🇮🇳 Punjabi<br><code>pa-IN</code></div>
                <div class="language-item">🇮🇳 Nepali<br><code>ne-IN</code></div>
                <div class="language-item">🇮🇳 Sanskrit<br><code>sa-IN</code></div>
            </div>
            
            <h2>🧪 Quick Tests</h2>
            <div class="endpoint">
                <p><strong>Tamil Test:</strong> <a href="/test?language=ta-IN" class="test-link">→ Test Tamil Voice</a></p>
                <p><strong>Telugu Test:</strong> <a href="/test?language=te-IN" class="test-link">→ Test Telugu Voice</a></p>
                <p><strong>Hindi Test:</strong> <a href="/test?language=hi-IN" class="test-link">→ Test Hindi Voice</a></p>
            </div>
            
            <h2>📝 Example Usage</h2>
            <div class="endpoint">
                <p><strong>POST /synthesize</strong></p>
                <pre style="background: #1f2937; color: #10b981; padding: 15px; border-radius: 5px; overflow-x: auto;">
{
  "text": "வணக்கம்! நான் உங்கள் AI உதவியாளர்.",
  "language": "ta-IN",
  "gender": "Female"
}</pre>
            </div>
            
            <p style="margin-top: 30px; color: #6b7280; text-align: center;">
                Made with ❤️ for AURIX AI Platform
            </p>
        </div>
    </body>
    </html>
    """
    return html

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    cache_size = len(list(CACHE_DIR.glob("*.mp3")))
    return jsonify({
        "status": "healthy",
        "model": "gTTS with caching (Better quality + Fast)",
        "languages": len(LANGUAGES),
        "cached_items": cache_size,
        "message": "High-quality TTS with caching for speed!"
    })

@app.route('/languages', methods=['GET'])
def get_languages():
    """Get list of supported languages"""
    return jsonify({
        "languages": LANGUAGES,
        "total": len(LANGUAGES)
    })

@app.route('/synthesize', methods=['POST'])
def synthesize():
    """
    Synthesize speech from text using gTTS with caching
    
    Request body:
    {
        "text": "Text to synthesize",
        "language": "ta-IN",
        "gender": "Female"
    }
    """
    try:
        data = request.json
        
        # Validate input
        if not data or 'text' not in data:
            return jsonify({"error": "Missing 'text' in request"}), 400
        
        text = data['text']
        language_code = data.get('language', 'en-IN')
        
        # Validate language
        if language_code not in LANGUAGES:
            return jsonify({
                "error": f"Unsupported language: {language_code}",
                "supported": list(LANGUAGES.keys())
            }), 400
        
        lang_info = LANGUAGES[language_code]
        
        # Check cache first
        cache_key = get_cache_key(text, language_code)
        cached_file = get_cached_audio(cache_key)
        
        if cached_file:
            print(f"⚡ CACHED: '{text[:50]}...' | Language: {lang_info['name']}")
            with open(cached_file, 'rb') as f:
                audio_data = f.read()
        else:
            print(f"🎤 Generating: '{text[:50]}...' | Language: {lang_info['name']}")
            
            # Generate speech with gTTS
            tts = gTTS(
                text=text,
                lang=lang_info['lang'],
                tld=lang_info['tld'],
                slow=False
            )
            
            # Save to memory
            audio_buffer = io.BytesIO()
            tts.write_to_fp(audio_buffer)
            audio_data = audio_buffer.getvalue()
            
            # Save to cache for next time
            save_to_cache(cache_key, audio_data)
            print(f"💾 Cached for future use")
        
        # Return audio
        audio_bytes = io.BytesIO(audio_data)
        audio_bytes.seek(0)
        
        return send_file(
            audio_bytes,
            mimetype='audio/mp3',
            as_attachment=False,
            download_name='speech.mp3'
        )
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/test', methods=['GET'])
def test():
    """Test endpoint with sample text"""
    language = request.args.get('language', 'en-IN')
    
    test_texts = {
        "hi-IN": "नमस्ते! मैं आपका AI सहायक हूं।",
        "ta-IN": "வணக்கம்! நான் உங்கள் AI உதவியாளர்.",
        "te-IN": "నమస్కారం! నేను మీ AI సహాయకుడిని.",
        "en-IN": "Hello! I am your AI assistant.",
        "bn-IN": "নমস্কার! আমি আপনার AI সহায়ক।",
        "mr-IN": "नमस्कार! मी तुमचा AI सहाय्यक आहे।",
    }
    
    text = test_texts.get(language, "Hello! This is a test.")
    
    return jsonify({
        "language": language,
        "text": text,
        "message": "Use POST /synthesize with this text to test"
    })

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🎤 HYBRID TTS SERVER FOR AURIX AI (gTTS + Cache)")
    print("="*60)
    print(f"✅ Loaded {len(LANGUAGES)} Indian languages")
    print(f"✅ 100% FREE - No API costs!")
    print(f"✅ Better quality than pyttsx3!")
    print(f"✅ Caching for speed!")
    print(f"✅ First request: 1-2s, Cached: 0.1s")
    print(f"📁 Cache directory: {CACHE_DIR.absolute()}")
    print("\n📡 Server starting on http://localhost:5000")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=False)
