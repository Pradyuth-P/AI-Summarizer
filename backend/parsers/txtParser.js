const fs = require('fs').promises;

/**
 * Extracts text from a TXT file.
 * @param {string} filePath - Absolute path to the file.
 * @returns {Promise<string>} Extracted text content.
 */
const parseTXT = async (filePath) => {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return data;
  } catch (error) {
    throw new Error(`Failed to parse TXT file: ${error.message}`);
  }
};

module.exports = parseTXT;
