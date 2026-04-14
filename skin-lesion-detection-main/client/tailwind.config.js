/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                apple: {
                    blue: '#0071e3',
                    'blue-hover': '#0077ed',
                    gray: {
                        50: '#fbfbfd',
                        100: '#f5f5f7',
                        200: '#e8e8ed',
                        300: '#d2d2d7',
                        400: '#86868b',
                        500: '#6e6e73',
                        600: '#1d1d1f',
                    },
                    success: '#34c759',
                    warning: '#ff9f0a',
                    error: '#ff3b30',
                }
            },
            fontFamily: {
                sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
            },
            borderRadius: {
                'apple': '12px',
                'apple-lg': '16px',
                'apple-xl': '24px',
            },
            boxShadow: {
                'apple-sm': '0 1px 2px rgba(0, 0, 0, 0.04)',
                'apple': '0 4px 12px rgba(0, 0, 0, 0.08)',
                'apple-lg': '0 8px 30px rgba(0, 0, 0, 0.12)',
                'apple-xl': '0 20px 60px rgba(0, 0, 0, 0.15)',
            }
        },
    },
    plugins: [],
}
