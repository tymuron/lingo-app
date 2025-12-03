const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const upload = multer({ dest: 'uploads/' });
const port = process.env.PORT || 3000; // Use Render's port or 3000 locally

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Enable CORS
app.use(cors());

// Serve frontend files (HTML, CSS, JS)
app.use(express.static('public'));

// Initialize OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Route: Identify Language
app.post('/api/identify', upload.single('audio'), async (req, res) => {
    if (!req.file) {
        return res.status(400).send('No audio file uploaded.');
    }

    try {
        console.log('Received audio file:', req.file.path);

        // OpenAI requires a file extension to determine the format. 
        // We know the frontend sends 'audio/webm', so we append .webm.
        const newPath = req.file.path + '.webm';
        fs.renameSync(req.file.path, newPath);

        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(newPath),
            model: "whisper-1",
            response_format: "verbose_json"
        });

        console.log('Detected Language:', transcription.language);
        console.log('Transcribed Text:', transcription.text);

        // Clean up the file
        fs.unlinkSync(newPath);

        // Step 2: Translate and get Metadata using GPT-4o-mini
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are a helpful translator. You will receive a text and a language code. Your task is to: 1. Translate the text to English. 2. Provide the name of the original language in English. 3. Provide the name of the original language in its native script (Native Name). Return JSON only: { \"english_translation\": \"...\", \"language_english\": \"...\", \"language_native\": \"...\" }"
                },
                {
                    role: "user",
                    content: `Text: "${transcription.text}"\nLanguage Code: "${transcription.language}"`
                }
            ],
            response_format: { type: "json_object" }
        });

        const translationData = JSON.parse(completion.choices[0].message.content);

        res.json({
            language: translationData.language_english, // e.g., "French"
            language_native: translationData.language_native, // e.g., "Français"
            text: transcription.text, // Original text
            translation: translationData.english_translation, // English translation
            confidence: 0.95
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Lingo Server listening at http://localhost:${port}`);
});
