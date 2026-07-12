module.exports = {
  testEnvironment: 'node',
  transformIgnorePatterns: [
    "/node_modules/(?!(@exodus/bytes|jsdom|html-encoding-sniffer|whatwg-encoding|iconv-lite|safer-buffer)/)"
  ]
};
