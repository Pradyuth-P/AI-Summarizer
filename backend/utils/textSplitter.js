/**
 * Splits a text into chunks based on maximum character length and overlap.
 * Attempts to split at natural boundaries like double newlines, newlines, periods, or spaces.
 * 
 * @param {string} text - The input text to split.
 * @param {number} maxLength - Maximum character length per chunk (default: 25000 characters, ~4000-5000 words).
 * @param {number} overlap - Overlap size between adjacent chunks (default: 2500 characters, ~400-500 words).
 * @returns {string[]} Array of text chunks.
 */
const splitText = (text, maxLength = 25000, overlap = 2500) => {
  if (!text) return [];
  if (text.length <= maxLength) return [text.trim()];

  const chunks = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + maxLength;

    if (endIndex >= text.length) {
      chunks.push(text.substring(startIndex).trim());
      break;
    }

    // Look for split points in the overlap region
    const lookbackStart = Math.max(startIndex, endIndex - overlap);
    const lookbackRange = text.substring(lookbackStart, endIndex);
    
    let splitOffset = -1;

    // 1. Double newline (Paragraph end)
    const doubleNewlineIndex = lookbackRange.lastIndexOf('\n\n');
    if (doubleNewlineIndex !== -1) {
      splitOffset = doubleNewlineIndex + 2;
    } else {
      // 2. Single newline
      const newlineIndex = lookbackRange.lastIndexOf('\n');
      if (newlineIndex !== -1) {
        splitOffset = newlineIndex + 1;
      } else {
        // 3. Sentence end (period followed by space or newline)
        const periodIndex = lookbackRange.lastIndexOf('. ');
        if (periodIndex !== -1) {
          splitOffset = periodIndex + 2;
        } else {
          // 4. Word boundary (space)
          const spaceIndex = lookbackRange.lastIndexOf(' ');
          if (spaceIndex !== -1) {
            splitOffset = spaceIndex + 1;
          }
        }
      }
    }

    let splitPos;
    if (splitOffset !== -1) {
      splitPos = lookbackStart + splitOffset;
    } else {
      splitPos = endIndex; // Hard split if no boundary found
    }

    // Ensure forward progress
    if (splitPos <= startIndex) {
      splitPos = endIndex;
    }

    chunks.push(text.substring(startIndex, splitPos).trim());
    
    // Set next start index
    startIndex = splitPos - overlap;
    
    // Prevent infinite loop if we calculate same index
    if (startIndex >= text.length - overlap || splitPos === text.length) {
      break;
    }
  }

  return chunks.filter(c => c.length > 0);
};

module.exports = { splitText };
