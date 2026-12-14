/**
 * Client-side and hybrid PDF/text extractor.
 * 
 * Strategy:
 * 1. Plain text files (.txt, .md, text/*) are read instantaneously in the browser with zero network latency.
 * 2. PDF files are sent to the backend `/api/ai/parse-jd` which uses pdf-parse + server-side zlib stream extraction.
 * 3. If the backend is unreachable (offline, server restarting, or network issue), the browser's native
 *    DecompressionStream API parses the PDF's content streams client-side.
 */

function sanitizeDocumentText(rawText) {
  if (!rawText) return '';
  return rawText
    // Common PDF font ligatures
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl')
    .replace(/\uFB05/g, 'ft')
    .replace(/\uFB06/g, 'st')
    // Quotes & dashes
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015]/g, '-')
    // Bullets & list markers
    .replace(/[\u2022\u25CF\u25A0\u25AA\u25BA\u25E6\u2219\u2023\u2043]/g, '\n- ')
    // Non-breaking spaces and irregular Unicode whitespace
    .replace(/[\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]/g, ' ')
    // Stray glyphs
    .replace(/\s[ƒï§¶†‡•]\s/g, ' ')
    // Extra spaces and empty lines
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

/**
 * Searches for a byte sequence within a Uint8Array.
 */
function findByteSequence(arr, seq, fromIndex = 0) {
  outer: for (let i = fromIndex; i <= arr.length - seq.length; i++) {
    for (let j = 0; j < seq.length; j++) {
      if (arr[i + j] !== seq[j]) continue outer;
    }
    return i;
  }
  return -1;
}

/**
 * Decompresses raw Deflate stream chunks using native browser DecompressionStream.
 */
async function decompressDeflateStream(data, format = 'deflate') {
  if (typeof DecompressionStream === 'undefined') return '';
  try {
    const ds = new DecompressionStream(format);
    const writer = ds.writable.getWriter();
    writer.write(data);
    writer.close();
    const reader = ds.readable.getReader();
    const chunks = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    const total = chunks.reduce((acc, c) => acc + c.length, 0);
    const combined = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      combined.set(c, offset);
      offset += c.length;
    }
    return new TextDecoder('latin1').decode(combined);
  } catch {
    return '';
  }
}

/**
 * Native browser fallback to extract text from a PDF's FlateDecode content streams.
 */
export async function extractTextFromPdfInBrowser(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const u8 = new Uint8Array(arrayBuffer);

    const streamKey = [115, 116, 114, 101, 97, 109]; // 'stream'
    const endstreamKey = [101, 110, 100, 115, 116, 114, 101, 97, 109]; // 'endstream'

    let text = '';
    let idx = 0;

    while ((idx = findByteSequence(u8, streamKey, idx)) !== -1) {
      let start = idx + streamKey.length;
      if (u8[start] === 13 && u8[start + 1] === 10) start += 2;
      else if (u8[start] === 10 || u8[start] === 13) start += 1;

      const end = findByteSequence(u8, endstreamKey, start);
      if (end === -1) break;

      const slice = u8.subarray(start, end);
      idx = end + endstreamKey.length;

      let decStr = await decompressDeflateStream(slice, 'deflate');
      if (!decStr) {
        decStr = await decompressDeflateStream(slice, 'deflate-raw');
      }
      if (!decStr) {
        decStr = new TextDecoder('latin1').decode(slice);
      }

      // Literal strings: (text) Tj
      const tjRegex = /\(([\s\S]*?)\)\s*T[j*]/g;
      let m;
      while ((m = tjRegex.exec(decStr)) !== null) {
        text += m[1].replace(/\\([()\\])/g, '$1') + ' ';
      }

      // Array strings: [ (text1) 10 (text2) ] TJ
      const tjArrRegex = /\[([\s\S]*?)\]\s*TJ/g;
      while ((m = tjArrRegex.exec(decStr)) !== null) {
        const inner = m[1];
        const innerRegex = /\(([\s\S]*?)\)/g;
        let im;
        while ((im = innerRegex.exec(inner)) !== null) {
          text += im[1].replace(/\\([()\\])/g, '$1');
        }
        text += ' ';
      }

      // Hex strings: <48656c6c6f> Tj
      const hexTjRegex = /<([0-9a-fA-F]+)>\s*T[j*]/g;
      while ((m = hexTjRegex.exec(decStr)) !== null) {
        const hex = m[1].length % 2 === 0 ? m[1] : m[1] + '0';
        try {
          const hexBytes = new Uint8Array(hex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
          text += new TextDecoder('utf-8').decode(hexBytes) + ' ';
        } catch {
          // ignore malformed hex byte sequence
        }
      }
    }

    return sanitizeDocumentText(text);
  } catch (err) {
    console.warn('extractTextFromPdfInBrowser encountered an error:', err);
    return '';
  }
}

/**
 * Universal file text extractor.
 * Handles .txt, .md, .pdf with automatic backend + client fallback.
 */
export async function extractTextFromDocument(file) {
  if (!file) return { text: '', source: 'none' };

  // 1. Plain text or markdown
  const isPlainText = (
    file.type.startsWith('text/') ||
    file.name.toLowerCase().endsWith('.txt') ||
    file.name.toLowerCase().endsWith('.md')
  );

  if (isPlainText) {
    try {
      const text = await file.text();
      return { text: sanitizeDocumentText(text), source: 'client-txt' };
    } catch (e) {
      console.warn('Failed reading text file client-side:', e);
    }
  }

  // 2. Try Backend PDF Parser Endpoint
  try {
    const formData = new FormData();
    formData.append('jdFile', file);

    const headers = {};
    const token = typeof window !== 'undefined'
      ? (localStorage.getItem('amie_token') || sessionStorage.getItem('amie_token'))
      : null;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch('/api/ai/parse-jd', {
      method: 'POST',
      headers,
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      if (data.text && data.text.trim().length > 0) {
        return { text: data.text.trim(), source: 'backend' };
      }
    } else {
      console.warn(`Backend /api/ai/parse-jd returned status ${res.status}`);
    }
  } catch (backendError) {
    console.warn('Backend parse-jd unavailable, falling back to browser parser:', backendError.message);
  }

  // 3. Fallback: Browser native stream extractor
  try {
    const fallbackText = await extractTextFromPdfInBrowser(file);
    if (fallbackText && fallbackText.trim().length > 0) {
      return { text: fallbackText.trim(), source: 'client-pdf' };
    }
  } catch (clientError) {
    console.warn('Browser-side PDF fallback failed:', clientError);
  }

  return { text: '', source: 'failed' };
}

