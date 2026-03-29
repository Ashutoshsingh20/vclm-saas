module.exports = [{ 
  files: ['**/*.js'], 
  languageOptions: { 
    parserOptions: { ecmaVersion: 2018 }, 
    globals: { 
      window: 'readonly', 
      document: 'readonly', 
      require: 'readonly', 
      module: 'readonly' 
    } 
  }, 
  rules: { 
    'strict': 'off', 
    'no-unused-vars': 'warn', 
    'no-console': 'warn' 
  }, 
}];
