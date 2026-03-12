"""
Custom Voice Cloning Setup using Coqui XTTS v2
100% Free, No External APIs Needed
"""

import os
import torch
from TTS.api import TTS

class CustomVoiceCloner:
    def __init__(self):
        """Initialize XTTS v2 model for voice cloning"""
        print("🎙️ Loading XTTS v2 model...")
        
        # Use GPU if available, otherwise CPU
        device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"📱 Using device: {device}")
        
        # Load the multilingual XTTS v2 model
        self.tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(device)
        print("✅ Model loaded successfully!")
    
    def clone_voice(self, text, speaker_wav_path, output_path="output.wav", language="en"):
        """
        Clone a voice and generate speech
        
        Args:
            text: Text to speak
            speaker_wav_path: Path to reference audio (6-30 seconds)
            output_path: Where to save the generated audio
            language: Language code (en, hi, ta, te, etc.)
        """
        print(f"🎤 Cloning voice from: {speaker_wav_path}")
        print(f"💬 Text: {text[:50]}...")
        
        # Generate speech with cloned voice
        self.tts.tts_to_file(
            text=text,
            file_path=output_path,
            speaker_wav=speaker_wav_path,
            language=language,
            split_sentences=True  # Better quality for long text
        )
        
        print(f"✅ Audio saved to: {output_path}")
        return output_path
    
    def test_voice(self, speaker_wav_path, language="en"):
        """Test the voice clone with a sample sentence"""
        test_text = {
            "en": "Hello! This is a test of my cloned voice. How does it sound?",
            "hi": "नमस्ते! यह मेरी क्लोन की गई आवाज़ का परीक्षण है। यह कैसा लगता है?",
            "ta": "வணக்கம்! இது எனது குளோன் செய்யப்பட்ட குரலின் சோதனை. இது எப்படி இருக்கிறது?",
            "te": "నమస్కారం! ఇది నా క్లోన్ చేసిన వాయిస్ యొక్క పరీక్ష. ఇది ఎలా ఉంది?",
        }
        
        text = test_text.get(language, test_text["en"])
        output = f"test_voice_{language}.wav"
        
        return self.clone_voice(text, speaker_wav_path, output, language)


def setup_voice_clone():
    """Setup and test voice cloning"""
    print("=" * 60)
    print("🎙️ CUSTOM VOICE CLONING SETUP")
    print("=" * 60)
    
    # Check if TTS is installed
    try:
        import TTS
        print("✅ TTS library found")
    except ImportError:
        print("❌ TTS library not found")
        print("📦 Installing TTS...")
        os.system("pip install TTS")
    
    # Initialize cloner
    cloner = CustomVoiceCloner()
    
    print("\n" + "=" * 60)
    print("✅ SETUP COMPLETE!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Place your voice sample in: ./voice_samples/reference.wav")
    print("2. Run: python voice_clone_test.py")
    print("3. Listen to the generated audio")
    print("4. If good, integrate into your platform")
    
    return cloner


if __name__ == "__main__":
    # Run setup
    cloner = setup_voice_clone()
    
    # Example usage (uncomment when you have a voice sample)
    # cloner.test_voice("./voice_samples/reference.wav", language="en")
