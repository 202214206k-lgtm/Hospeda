import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';

// Design tokens taken from /design/stitch-export (Stitch prototypes).
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        coral: '#E85D4A',
        'verde-azulado': '#2A9D8F',
        success: '#238479',
        warning: '#B36205',
        error: '#BA1A1A',
        'light-primary': '#C9402E',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#FFEDEA',
        'light-on-primary-container': '#680100',
        'light-secondary': '#1B7A6E',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#E0F5F2',
        'light-on-secondary-container': '#003731',
        'light-surface': '#FFFFFF',
        'light-on-surface': '#1F2933',
        'light-surface-container-low': '#F8F9FA',
        'light-surface-container': '#F1F3F5',
        'light-surface-container-high': '#E5E7EB',
        'light-on-surface-variant': '#4B5563',
        'light-outline': '#9CA3AF',
        'light-outline-variant': '#E5E7EB',
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        md: '16px',
        lg: '20px',
        xl: '24px',
        full: '9999px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        section: '32px',
        'page-margin': '20px',
      },
      fontFamily: {
        display: ['"Poppins"', 'sans-serif'],
        headline: ['"Poppins"', 'sans-serif'],
        title: ['"Poppins"', 'sans-serif'],
        body: ['"Poppins"', 'sans-serif'],
        label: ['"Poppins"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['36px', { lineHeight: '42px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-lg-mobile': ['28px', { lineHeight: '34px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg': ['24px', { lineHeight: '30px', letterSpacing: '-0.2px', fontWeight: '600' }],
        'headline-md': ['20px', { lineHeight: '26px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'title-lg': ['18px', { lineHeight: '24px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '22px', fontWeight: '600' }],
        'body-lg': ['15px', { lineHeight: '22px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'body-sm': ['12px', { lineHeight: '16px', fontWeight: '400' }],
        'label-lg': ['15px', { lineHeight: '20px', fontWeight: '600' }],
        'label-md': ['13px', { lineHeight: '18px', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '14px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '220ms',
        'surface-exit': '150ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
  plugins: [forms],
};

export default config;
