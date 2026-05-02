/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#0D1117',
          light: '#161B22',
          lighter: '#21262D'
        },
        surface: {
          DEFAULT: '#151A21',
          raised: '#1B222B',
          border: '#2C3440',
          admin: '#211B17'
        },
        primary: '#238636',
        'primary-hover': '#2EA043',
        accent: '#58A6FF',
        muted: '#484F58',
        success: '#3FB950',
        error: '#F85149',
        warning: '#D29922',
        admin: '#F0883E'
      }
    }
  },
  plugins: []
};
