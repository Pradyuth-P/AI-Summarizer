const fs = require('fs');
const pdf = require('pdf-parse');

/**
 * Extracts text from a PDF file.
 * @param {string} filePath - Absolute path to the file.
 * @returns {Promise<string>} Extracted text content.
 */
const parsePDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    return data.text || '';
  } catch (error) {
    throw new Error(`Failed to parse PDF file: ${error.message}`);
  }
};

module.exports = parsePDF;
