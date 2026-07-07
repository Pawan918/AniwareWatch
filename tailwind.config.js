import plugin from 'tailwindcss/plugin'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{vue,js,ts}',
    './app.vue',
    './error.vue'
  ],
  theme: {
    extend: {
      colors: {
        am: {
          bg: 'oklch(0.16 0.025 285)',
          surface: 'oklch(0.185 0.03 285)',
          tile: 'oklch(0.21 0.03 290)',
          tile2: 'oklch(0.23 0.03 290)',
          search: 'oklch(0.22 0.03 285)',
          ink: 'oklch(0.15 0.02 285)',
          text: 'oklch(0.96 0.01 285)',
          text2: 'oklch(0.72 0.03 285)',
          text3: 'oklch(0.6 0.03 285)',
          muted: 'oklch(0.55 0.03 285)',
          cyan: 'oklch(0.86 0.16 200)',
          magenta: 'oklch(0.72 0.21 350)',
          magenta2: 'oklch(0.78 0.18 350)',
          green: 'oklch(0.88 0.19 135)',
          amber: 'oklch(0.82 0.12 70)',
          line: 'oklch(0.42 0.05 285 / 0.22)', // card + divider border
          line2: 'oklch(0.45 0.05 285 / 0.4)', // control border (buttons, inputs, chips)
          row: 'oklch(0.2 0.03 290)', // sunken list-row bg + dark skeleton
          row2: 'oklch(0.24 0.03 290)', // row hover bg + light skeleton
          inset: 'oklch(0.17 0.025 290)', // deep panel bg (episode browser, discussion inner)
          player: 'oklch(0.08 0.02 285)' // near-black stage: watch theater strip, player overlays
        }
      },
      fontFamily: {
        grotesk: ['Space Grotesk', 'sans-serif'],
        smono: ['Space Mono', 'monospace'],
        hanken: ['Hanken Grotesk', 'system-ui', 'sans-serif'],
        jp: ['Noto Sans JP', 'sans-serif']
      },
      borderRadius: {
        card: '22px'
      },
      boxShadow: {
        card: '0 24px 60px rgba(10,8,30,.5), 0 0 0 1px oklch(0.55 0.1 285/.22)',
        pop: '0 26px 55px rgba(4,3,18,.65), 0 0 30px oklch(0.86 0.16 200/.14)',
        'glow-green': '0 0 12px oklch(0.88 0.19 135/.6)',
        'glow-cyan': '0 0 16px oklch(0.86 0.16 200/.5)',
        'glow-amber': '0 0 12px oklch(0.82 0.12 70/.5)',
        'glow-ring': '0 0 26px oklch(0.88 0.19 135/.3)',
        'inset-cover': 'inset 0 0 0 1px oklch(0.6 0.1 285/.2)'
      },
      backgroundImage: {
        'stripe-cover': 'repeating-linear-gradient(135deg, oklch(0.27 0.05 288) 0 9px, oklch(0.21 0.04 288) 9px 18px)',
        'stripe-more': 'repeating-linear-gradient(135deg, oklch(0.27 0.05 288) 0 8px, oklch(0.21 0.04 288) 8px 16px)',
        'stripe-pop': 'repeating-linear-gradient(118deg, oklch(0.28 0.055 288) 0 12px, oklch(0.21 0.04 288) 12px 24px)',
        'stripe-hero': 'repeating-linear-gradient(118deg, oklch(0.25 0.06 295) 0 15px, oklch(0.19 0.045 292) 15px 30px)',
        'fade-pop': 'linear-gradient(180deg, transparent 26%, oklch(0.185 0.03 285) 97%)',
        'fade-hero': 'linear-gradient(185deg, transparent 28%, oklch(0.15 0.03 288/.95) 92%)',
        'avatar-grad': 'linear-gradient(135deg, oklch(0.72 0.21 350), oklch(0.86 0.16 200))'
      },
      keyframes: {
        amBlink: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '.3' }
        },
        amShimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' }
        }
      },
      animation: {
        amBlink: 'amBlink 1.4s ease-in-out infinite',
        amShimmer: 'amShimmer 1.3s linear infinite'
      }
    }
  },
  plugins: [
    // Cross-cutting Neon Arcade recipes used by several components/pages — kept
    // here (not as string constants) so Tailwind scanning and grep stay simple.
    plugin(({ addUtilities, addComponents, theme }) => {
      addUtilities({
        '.no-scrollbar': {
          'scrollbar-width': 'none',
          '-ms-overflow-style': 'none',
          '&::-webkit-scrollbar': { display: 'none' }
        }
      })
      addComponents({
        // Page-level card shell (index/compare/schedule/detail/watch wrappers):
        // rounded-card bg-am-bg font-grotesk text-am-text shadow-card
        '.page-shell': {
          borderRadius: theme('borderRadius.card'),
          backgroundColor: theme('colors.am.bg'),
          fontFamily: [].concat(theme('fontFamily.grotesk')).join(', '),
          color: theme('colors.am.text'),
          boxShadow: theme('boxShadow.card')
        },
        // Glowing cyan active-row treatment (schedule rows, watch episode rail):
        // border-l-2 border-am-cyan bg-[oklch(0.86_0.16_200/0.15)] shadow-glow-cyan
        '.row-active-glow': {
          borderLeftWidth: '2px',
          borderLeftColor: theme('colors.am.cyan'),
          backgroundColor: 'oklch(0.86 0.16 200/0.15)',
          boxShadow: theme('boxShadow.glow-cyan')
        }
      })
    })
  ]
}
