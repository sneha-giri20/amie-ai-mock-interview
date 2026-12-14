const zlib = require('zlib');
const pdfParse = require('pdf-parse');

/**
 * Normalizes and sanitizes text extracted from PDF streams.
 * Removes ligature misdecodings, stray symbol artifacts, and collapses whitespace.
 */
function sanitizeExtractedText(rawText) {
  if (!rawText) return '';
  return rawText
    // Common font ligatures that misdecode into symbols
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl')
    .replace(/\uFB05/g, 'ft')
    .replace(/\uFB06/g, 'st')
    // Smart quotes & dashes
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015]/g, '-')
    // Bullets & list markers -> standard clean dash
    .replace(/[\u2022\u25CF\u25A0\u25AA\u25BA\u25E6\u2219\u2023\u2043]/g, '\n- ')
    // Non-breaking spaces and irregular Unicode whitespace
    .replace(/[\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]/g, ' ')
    // Remove isolated stray garbage characters common in misdecoded PDF glyphs (like standalone ƒ, ï, etc.)
    .replace(/\s[ƒï§¶†‡•]\s/g, ' ')
    // Collapse excess spaces and blank lines
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

/**
 * Checks if an uploaded file object or buffer represents a PDF.
 */
function isPdfFile(file) {
  if (!file) return false;
  const mime = (file.mimetype || '').toLowerCase();
  const name = (file.originalname || '').toLowerCase();
  if (mime.includes('pdf') || name.endsWith('.pdf')) return true;
  if (file.buffer && file.buffer.length >= 4) {
    return file.buffer.slice(0, 4).toString() === '%PDF';
  }
  return false;
}

/**
 * Fallback: extracts text directly from FlateDecode streams in PDF buffer.
 */
function extractFromPdfStreams(buffer) {
  const streamKey = Buffer.from('stream');
  const endstreamKey = Buffer.from('endstream');
  let idx = 0;
  let text = '';

  while ((idx = buffer.indexOf(streamKey, idx)) !== -1) {
    let start = idx + streamKey.length;
    if (buffer[start] === 0x0d && buffer[start + 1] === 0x0a) start += 2;
    else if (buffer[start] === 0x0a || buffer[start] === 0x0d) start += 1;

    let end = buffer.indexOf(endstreamKey, start);
    if (end === -1) break;
    let streamBuf = buffer.subarray(start, end);
    idx = end + endstreamKey.length;

    let decompressed;
    try {
      decompressed = zlib.inflateSync(streamBuf);
    } catch {
      try {
        decompressed = zlib.inflateRawSync(streamBuf);
      } catch {
        continue;
      }
    }

    const decStr = decompressed.toString('latin1');

    // 1. Literal strings: (text) Tj or (text) ' or (text) "
    const tjRegex = /\(([\s\S]*?)\)\s*T[j*]/g;
    let match;
    while ((match = tjRegex.exec(decStr)) !== null) {
      text += match[1].replace(/\\([()\\])/g, '$1') + ' ';
    }

    // 2. Array strings: [ (text1) 10 (text2) ] TJ
    const tjArrRegex = /\[([\s\S]*?)\]\s*TJ/g;
    while ((match = tjArrRegex.exec(decStr)) !== null) {
      const inner = match[1];
      const innerRegex = /\(([\s\S]*?)\)/g;
      let im;
      while ((im = innerRegex.exec(inner)) !== null) {
        text += im[1].replace(/\\([()\\])/g, '$1');
      }
      text += ' ';
    }

    // 3. Hex strings: <48656c6c6f> Tj
    const hexTjRegex = /<([0-9a-fA-F]+)>\s*T[j*]/g;
    while ((match = hexTjRegex.exec(decStr)) !== null) {
      const hex = match[1].length % 2 === 0 ? match[1] : match[1] + '0';
      text += Buffer.from(hex, 'hex').toString('utf-8') + ' ';
    }
  }

  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Robustly extracts text from a PDF buffer using multiple strategies.
 * Strategy 1: pdf-parse
 * Strategy 2: Low-level FlateDecode stream extraction
 */
async function extractPdfText(buffer) {
  if (!buffer || buffer.length === 0) return '';

  let text = '';

  // Strategy 1: pdf-parse
  try {
    const pdfData = await pdfParse(buffer);
    if (pdfData && pdfData.text && pdfData.text.trim().length > 15) {
      text = pdfData.text;
    }
  } catch (err) {
    console.warn('pdf-parse encountered an error, falling back to stream parsing:', err.message);
  }

  // Strategy 2: Stream extraction fallback
  if (!text || text.trim().length < 15) {
    try {
      const streamText = extractFromPdfStreams(buffer);
      if (streamText && streamText.trim().length > text.trim().length) {
        text = streamText;
      }
    } catch (fallbackErr) {
      console.warn('Stream extraction fallback error:', fallbackErr.message);
    }
  }

  return sanitizeExtractedText(text);
}

module.exports = {
  isPdfFile,
  extractPdfText,
  extractFromPdfStreams,
  sanitizeExtractedText,
};

