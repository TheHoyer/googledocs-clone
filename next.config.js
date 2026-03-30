const outputDir = process.env.NEXT_OUTPUT_DIR;

module.exports = {
  reactStrictMode: true,
  distDir: outputDir || ".next",
};
