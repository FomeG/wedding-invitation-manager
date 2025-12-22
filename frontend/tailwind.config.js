/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Font hiện tại
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],

        // Font chữ ký / thiệp cưới
        script: ['"Great Vibes"', 'cursive'],
        scriptSoft: ['Allura', 'cursive'],
        scriptModern: ['"Dancing Script"', 'cursive'],

        serifLuxury: ['"Cormorant Garamond"', 'serif'],

      },
      colors: {
        'wedding-gold': '#D4AF37',
        'wedding-rose': '#FFB6C1',
        'wedding-navy': '#1C2A48',
      },
      animation: {
        'fade-in': 'fadeIn 1s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}