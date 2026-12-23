if (!process.env.CARDASH_API_KEY) {
  throw new Error('CARDASH_API_KEY is not set: export it before npm start');
}

module.exports = {
  '/api': {
    headers: {
      Authorization: `Bearer ${process.env.CARDASH_API_KEY}`,
    },
    target: 'http://localhost:8080',
    secure: false,
  },
};
