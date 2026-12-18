export default {
  source: ["tokens/**/*.json"],
  platforms: {
    css: {
      transformGroup: "css",
      buildPath: "dist/css/",
      files: [
        {
          destination: "neutral.css",
          format: "css/variables"
        }
      ]
    }
  }
};
