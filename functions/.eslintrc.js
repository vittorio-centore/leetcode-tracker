module.exports = {
  root: true,
  env: {
    es6: true,
    node: true,
  },
  extends: [
    "eslint:recommended",
    "google",
  ],
  rules: {
    "quotes": ["error", "double"],
    "indent": ["error", 2],
    "max-len": ["error", { "code": 120 }],
    "object-curly-spacing": ["error", "always"],
    "require-jsdoc": "off",
    "camelcase": "off",
    "no-var": "off",
    "no-invalid-this": "off",
    "space-before-function-paren": "off",
    "comma-dangle": "off",
    "brace-style": "off",
    "block-spacing": "off",
    "spaced-comment": "off",
    "eol-last": "off"
  },
  parserOptions: {
    ecmaVersion: 2018,
  },
  ignorePatterns: [
    "/lib/**/*", // Ignore built files.
    "/node_modules/**/*", // Ignore node_modules.
  ],
};
