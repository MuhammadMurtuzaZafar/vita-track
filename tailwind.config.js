/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: [
    "./app/**/*.{js,jsx,ts,tsx}", 
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7ff',
          100: '#bae7ff',
          200: '#91d5ff',
          300: '#69c0ff',
          400: '#40a9ff',
          500: '#1890ff', // Primary color
          600: '#096dd9',
          700: '#0050b3',
          800: '#003a8c',
          900: '#002766',
          DEFAULT: '#1890ff',
        },
        secondary: {
          50: '#f0f5ff',
          100: '#d6e4ff',
          200: '#adc6ff',
          300: '#85a5ff',
          400: '#597ef7',
          500: '#2f54eb', // Secondary color
          600: '#1d39c4',
          700: '#10239e',
          800: '#061178',
          900: '#030852',
          DEFAULT: '#2f54eb',
        },
        success: {
          500: '#52c41a',
          DEFAULT: '#52c41a',
        },
        warning: {
          500: '#faad14',
          DEFAULT: '#faad14',
        },
        error: {
          500: '#f5222d',
          DEFAULT: '#f5222d',
        },
        light: {
          background: '#FFFFFF',
          card: '#FFFFFF',
          text: '#111827',
          border: '#e5e7eb',
          input: '#f3f4f6',
          iconBackground:"#363d36"
        },
        dark: {
          background: '#1f271f',
          card: '#111827',
          text: '#FFFFFF',
          border: '#374151',
          input: '#374151',
        },
        night: {
          background: '#121212',
          card: '#1E1E1E',
          text: '#E1E1E1',
          border: '#2C2C2C',
          input: '#2C2C2C',
        },
        accent: '#40a9ff',
        iconBackground:"#373e36"

      },
    },
  },
  plugins: [],
}