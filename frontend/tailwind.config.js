const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: { page: c('page'), card: c('card'), mist: c('mist'), ink: c('ink'), body: c('body'), line: c('line'),
        brand: c('brand'), sky: c('sky'), navy: '#0B1B45', ok: c('ok'), warn: c('warn'), bad: c('bad') },
      fontFamily: { sans: ['"Archivo Variable"', 'system-ui', 'sans-serif'] },
      maxWidth: { site: '1160px' },
    },
  },
};
