const mammoth = require('mammoth');

/**
 * Extracts text from a DOCX file.
 * @param {string} filePath - Absolute path to the file.
 * @returns {Promise<string>} Extracted text content.
 */
const parseDOCX = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || '';
  } catch (error) {
    throw new Error(`Failed to parse DOCX file: ${error.message}`);
  }
};

module.exports = parseDOCX;
