# Install Svara-TTS - All 19 Indian Languages

## Step-by-Step Installation on Windows

### Step 1: Install Python (if not installed)

1. Download Python 3.10 or 3.11 from https://www.python.org/downloads/
2. During installation, CHECK "Add Python to PATH"
3. Verify installation:
```bash
python --version
```

### Step 2: Install PyTorch

Open PowerShell and run:
```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
```

For GPU support (if you have NVIDIA GPU):
```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

### Step 3: Install Transformers and Dependencies

```bash
pip install transformers
pip install soundfile
pip install scipy
pip install flask
pip install flask-cors
```

### Step 4: Download Svara-TTS Model

The model will auto-download on first use (~2GB), or pre-download:
```bash
python -c "from transformers import pipeline; pipeline('text-to-speech', model='kenpath/svara-tts-v1')"
```

### Step 5: Create TTS Server

I'll create a Flask server that your AURIX platform can call.

## Installation Complete!

Now you have access to ALL 19 Indian languages:
1. Hindi, Bengali, Marathi, Telugu, Tamil
2. Kannada, Malayalam, Gujarati, Punjabi
3. Assamese, Bodo, Dogri, Bhojpuri
4. Magahi, Chhattisgarhi, Maithili
5. Nepali, Sanskrit, English (Indian)

Each with Male & Female voices!
