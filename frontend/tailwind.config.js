const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: { page: c('page'), card: c('card'), mist: c('mist'), ink: c('ink'), body: c('body'), line: c('line'),
        brand: c('brand'), sky: c('sky'), navy: '#0A1B33', panel: '#162B4B', lime: '#D6F35B', ok: c('ok'), warn: c('warn'), bad: c('bad') },
      fontFamily: { sans: ['"Hanken Grotesk Variable"', 'Mukta', 'system-ui', 'sans-serif'], logo: ['Eczar', 'serif'] },
      maxWidth: { site: '1340px' },
    },
  },
};
