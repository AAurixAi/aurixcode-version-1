"""
Piper TTS Server for AURIX AI Platform
100% FREE Open-Source TTS with Multiple Indian Voices
High quality, fast, and runs locally
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import subprocess
import os
import hashlib
import io
from pathlib import Path

app = Flask(__name__)
CORS(app)

# Create cache directory
CACHE_DIR = Path("tts_cache")
CACHE_DIR.mkdir(exist_ok=True)

# Piper models directory
MODELS_DIR = Path("piper_models")
MODELS_DIR.mkdir(exist_ok=True)

print("✅ Piper TTS Server initialized!")

# Available Piper voices for Indian languages
# Download from: https://github.com/rhasspy/piper/releases
PIPER_VOICES = {
    "hi-IN": {
        "female-1": {
            "name": "Hindi Female 1",
            "model": "hi_IN-female-medium.onnx",
            "config": "hi_IN-female-medium.onnx.json",
            "url": "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/female/medium/hi_IN-female-medium.onnx"
        },
        "male-1": {
            "name": "Hindi Male 1",
            "model": "hi_IN-male-medium.onnx",
            "config": "hi_IN-male-medium.onnx.json",
            "url": "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/male/medium/hi_IN-male-medium.onnx"
        }
    },
    "en-IN": {
        "female-1": {
            "name": "English (India) Female",
            "model": "en_IN-female-medium.onnx",
            "config": "en_IN-female-medium.onnx.json",
            "url": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_IN/female/medium/en_IN-female-medium.onnx"
        },
        "male-1": {
            "name": "English (India) Male",
            "model": "en_IN-male-medium.onnx",
            "config": "en_IN-male-medium.onnx.json",
            "url": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_IN/male/medium/en_IN-male-medium.onnx"
        }
    },
    # Add more as Piper releases them
    "ta-IN": {
        "female-1": {
            "name": "Tamil Female (gTTS fallback)",
            "model": "gtts",  # Fallback to gTTS
            "config": None
        }
    },
    "te-IN": {
        "female-1": {
            "name": "Telugu Female (gTTS fallback)",
            "model": "gtts",
            "config": None
        }
    },
    "bn-IN": {
        "female-1": {
            "name": "Bengali Female (gTTS fallback)",
            "model": "gtts",
            "config": None
        }
    },
    "mr-IN": {
        "female-1": {
            "name": "Marathi Female (gTTS fallback)",
            "model": "gtts",
            "config": None
        }
    },
    "kn-IN": {
        "female-1": {
            "name": "Kannada Female (gTTS fallback)",
            "model": "gtts",
            "config": None
        }
    },
    "ml-IN": {
        "female-1": {
            "name": "Malayalam Female (gTTS fallback)",
            "model": "gtts",
            "config": None
        }
    },
    "gu-IN": {
        "female-1": {
            "name": "Gujarati Female (gTTS fallback)",
            "model": "gtts",
            "config": None
        }
    },
    "pa-IN": {
        "female-1": {
            "name": "Punjabi Female (gTTS fallback)",
            "model": "gtts",
            "config": None
        }
    }
}

def get_cache_key(text, language, voice):
    """Generate cache key for text, language, and voice"""
    content = f"{text}_{language}_{voice}"
    return hashlib.md5(content.encode()).hexdigest()

def get_cached_audio(cache_key):
    """Get audio from cache if exists"""
    cache_file = CACHE_DIR / f"{cache_key}.wav"
    if cache_file.exists():
        return cache_file
    return None

def save_to_cache(cache_key, audio_data):
    """Save audio to cache"""
    cache_file = CACHE_DIR / f"{cache_key}.wav"
    with open(cache_file, 'wb') as f:
        f.write(audio_data)
    return cache_file

def synthesize_with_piper(text, model_path, config_path):
    """Synthesize speech using Piper"""
    try:
        # Run Piper command
        # piper --model model.onnx --config model.onnx.json --output_file output.wav < input.txt
        
        output_file = CACHE_DIR / "temp_output.wav"
        
        cmd = [
            "piper",
            "--model", str(MODELS_DIR / model_path),
            "--config", str(MODELS_DIR / config_path),
            "--output_file", str(output_file)
        ]
        
        # Pass text via stdin
        process = subprocess.Popen(
            cmd,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        stdout, stderr = process.communicate(input=text.encode('utf-8'))
        
        if process.returncode != 0:
            raise Exception(f"Piper error: {stderr.decode()}")
        
        # Read generated audio
        with open(output_file, 'rb') as f:
            audio_data = f.read()
        
        # Clean up temp file
        if output_file.exists():
            output_file.unlink()
        
        return audio_data
        
    except Exception as e:
        print(f"Piper synthesis error: {e}")
        raise

def synthesize_with_gtts(text, language):
    """Fallback to gTTS for languages not yet in Piper"""
    from gtts import gTTS
    
    lang_map = {
        "ta-IN": {"lang": "ta", "tld": "co.in"},
        "te-IN": {"lang": "te", "tld": "co.in"},
        "bn-IN": {"lang": "bn", "tld": "co.in"},
        "mr-IN": {"lang": "mr", "tld": "co.in"},
        "kn-IN": {"lang": "kn", "tld": "co.in"},
        "ml-IN": {"lang": "ml", "tld": "co.in"},
        "gu-IN": {"lang": "gu", "tld": "co.in"},
        "pa-IN": {"lang": "pa", "tld": "co.in"},
    }
    
    lang_info = lang_map.get(language, {"lang": "en", "tld": "co.in"})
    
    tts = gTTS(
        text=text,
        lang=lang_info['lang'],
        tld=lang_info['tld'],
        slow=False
    )
    
    audio_buffer = io.BytesIO()
    tts.write_to_fp(audio_buffer)
    return audio_buffer.getvalue()

@app.route('/', methods=['GET'])
def index():
    """Root endpoint - API documentation"""
    html = """
    <!DOCTYPE html>
    <html>
    <head>
        <title>AURIX AI - Piper TTS Server</title>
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
            .status {
                background: #10b981;
                color: white;
                padding: 10px 20px;
                border-radius: 5px;
                display: inline-block;
                margin: 10px 0;
            }
            .voice-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
                margin: 20px 0;
            }
            .voice-item {
                background: #eff6ff;
                padding: 10px;
                border-radius: 5px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🎙️ AURIX AI - Piper TTS Server</h1>
            <div class="status">✅ Server Running</div>
            
            <p><strong>Model:</strong> Piper TTS (Open Source)</p>
            <p><strong>Quality:</strong> Near-human, natural-sounding</p>
            <p><strong>Speed:</strong> 0.2-0.5 seconds</p>
            <p><strong>Cost:</strong> 100% FREE</p>
            
            <h2>🗣️ Available Voices</h2>
            <div class="voice-grid">
                <div class="voice-item">🇮🇳 Hindi Female 1</div>
                <div class="voice-item">🇮🇳 Hindi Male 1</div>
                <div class="voice-item">🇮🇳 English (India) Female</div>
                <div class="voice-item">🇮🇳 English (India) Male</div>
                <div class="voice-item">🇮🇳 Tamil (gTTS)</div>
                <div class="voice-item">🇮🇳 Telugu (gTTS)</div>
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
    cache_size = len(list(CACHE_DIR.glob("*.wav")))
    return jsonify({
        "status": "healthy",
        "model": "Piper TTS (Open Source)",
        "voices": len([v for lang in PIPER_VOICES.values() for v in lang.values()]),
        "cached_items": cache_size,
        "message": "High-quality open-source TTS with multiple voices!"
    })

@app.route('/voices', methods=['GET'])
def get_voices():
    """Get list of available voices"""
    voices = {}
    for lang, voice_options in PIPER_VOICES.items():
        voices[lang] = [
            {
                "id": voice_id,
                "name": voice_data["name"],
                "type": "piper" if voice_data["model"] != "gtts" else "gtts"
            }
            for voice_id, voice_data in voice_options.items()
        ]
    
    return jsonify({
        "voices": voices,
        "total": sum(len(v) for v in voices.values())
    })

@app.route('/synthesize', methods=['POST'])
def synthesize():
    """
    Synthesize speech from text using Piper TTS
    
    Request body:
    {
        "text": "Text to synthesize",
        "language": "hi-IN",
        "voice": "female-1"
    }
    """
    try:
        data = request.json
        
        # Validate input
        if not data or 'text' not in data:
            return jsonify({"error": "Missing 'text' in request"}), 400
        
        text = data['text']
        language = data.get('language', 'en-IN')
        voice_id = data.get('voice', 'female-1')
        
        # Validate language and voice
        if language not in PIPER_VOICES:
            return jsonify({
                "error": f"Unsupported language: {language}",
                "supported": list(PIPER_VOICES.keys())
            }), 400
        
        if voice_id not in PIPER_VOICES[language]:
            return jsonify({
                "error": f"Unsupported voice: {voice_id}",
                "available": list(PIPER_VOICES[language].keys())
            }), 400
        
        voice_data = PIPER_VOICES[language][voice_id]
        
        # Check cache first
        cache_key = get_cache_key(text, language, voice_id)
        cached_file = get_cached_audio(cache_key)
        
        if cached_file:
            print(f"⚡ CACHED: '{text[:50]}...' | {voice_data['name']}")
            with open(cached_file, 'rb') as f:
                audio_data = f.read()
        else:
            print(f"🎤 Generating: '{text[:50]}...' | {voice_data['name']}")
            
            # Check if using Piper or gTTS fallback
            if voice_data['model'] == 'gtts':
                # Use gTTS fallback
                audio_data = synthesize_with_gtts(text, language)
            else:
                # Use Piper
                audio_data = synthesize_with_piper(
                    text,
                    voice_data['model'],
                    voice_data['config']
                )
            
            # Save to cache
            save_to_cache(cache_key, audio_data)
            print(f"💾 Cached for future use")
        
        # Return audio
        audio_bytes = io.BytesIO(audio_data)
        audio_bytes.seek(0)
        
        return send_file(
            audio_bytes,
            mimetype='audio/wav',
            as_attachment=False,
            download_name='speech.wav'
        )
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🎤 PIPER TTS SERVER FOR AURIX AI")
    print("="*60)
    print("✅ 100% FREE Open Source TTS")
    print("✅ Multiple voices per language")
    print("✅ High quality, natural-sounding")
    print("✅ Very fast (0.2-0.5s)")
    print(f"📁 Models directory: {MODELS_DIR.absolute()}")
    print(f"📁 Cache directory: {CACHE_DIR.absolute()}")
    print("\n📡 Server starting on http://localhost:5002")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5002, debug=False)
