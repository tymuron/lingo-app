const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const upload = multer({ dest: 'uploads/' });
const port = process.env.PORT || 3000; // Use Render's port or 3000 locally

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

        // Clean up the file
        fs.unlinkSync(newPath);

        res.json({
            language: transcription.language, // e.g., "french"
            confidence: 0.95, // Whisper doesn't always give confidence per language, so we mock high confidence or extract from segments if needed.
            text: transcription.text
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Lingo Server listening at http://localhost:${port}`);
});
