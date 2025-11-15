const axios = require('axios');

const executeCode = async (sourceCode, language, input) => {
  try {
    const languageMap = {
      javascript: 63,
      python: 71,
      java: 62,
      cpp: 54,
      c: 50,
    };

    const languageId = languageMap[language] || 63;

    const response = await axios.post(
      `${process.env.JUDGE0_BASE_URL}/submissions?base64_encoded=false&wait=true`,
      {
        source_code: sourceCode,
        language_id: languageId,
        stdin: input,
      },
      {
        headers: {
          'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Code execution error:', error);
    throw error;
  }
};

module.exports = { executeCode };
