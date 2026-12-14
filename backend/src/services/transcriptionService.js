const Groq = require('groq-sdk');
const fs = require('fs');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Transcribes an audio file or buffer using Groq Whisper.
 * Supports whisper-large-v3 with automatic fallback to whisper-large-v3-turbo.
 *
 * @param {Buffer|string} fileInput - Buffer or absolute file path to audio
 * @param {string} [originalName='answer.webm'] - Filename for Whisper API
 * @param {string} [mimeType='audio/webm'] - Mime type of the audio
 * @returns {Promise<string>} The transcribed text
 */
const transcribeAudio = async (fileInput, originalName = 'answer.webm', mimeType = 'audio/webm') => {
  const models = ['whisper-large-v3', 'whisper-large-v3-turbo'];
  let lastError = null;

  for (const model of models) {
    try {
      let fileObj;

      if (Buffer.isBuffer(fileInput)) {
        fileObj = await Groq.toFile(fileInput, originalName || 'answer.webm', {
          type: mimeType || 'audio/webm',
        });
      } else if (typeof fileInput === 'string') {
        fileObj = fs.createReadStream(fileInput);
      } else {
        fileObj = fileInput;
      }

      const transcription = await groq.audio.transcriptions.create({
        file: fileObj,
        model,
        prompt: 'Interview candidate answering a technical software engineering question.',
        response_format: 'json',
        language: 'en',
        temperature: 0.0,
      });

      return transcription.text || '';
    } catch (error) {
      console.warn(`Groq Whisper ${model} failed (${error.message}). Trying fallback...`);
      lastError = error;
    }
  }

  console.error('All Groq Whisper transcription attempts failed:', lastError);
  throw lastError || new Error('Failed to transcribe audio file');
};

module.exports = {
  transcribeAudio,
};
