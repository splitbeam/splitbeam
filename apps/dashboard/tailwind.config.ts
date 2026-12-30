import type { Config } from 'tailwindcss';

export default {
    darkMode: ['class'],
    content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
  	extend: {
  		// One type scale for the whole app, in px so the 14px root (globals.css) doesn't shrink it.
  		// caption = xs, small = sm, body = base, title = lg, page = 2xl, display = 3xl/4xl (auth only)
  		fontSize: {
  			xs: ['12px', { lineHeight: '16px' }],
  			sm: ['13px', { lineHeight: '20px' }],
  			base: ['14px', { lineHeight: '20px' }],
  			lg: ['16px', { lineHeight: '24px' }],
  			xl: ['18px', { lineHeight: '26px' }],
  			'2xl': ['22px', { lineHeight: '30px' }],
  			'3xl': ['26px', { lineHeight: '34px' }],
  			'4xl': ['36px', { lineHeight: '42px' }]
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))',
  				border: 'hsl(var(--popover-border))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))',
  				fill: 'hsl(var(--destructive-fill))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			'input-background': 'hsl(var(--input-background))',
  			ring: 'hsl(var(--ring))',
  			sidebar: 'hsl(var(--sidebar))',
  			link: 'hsl(var(--link))',
  			success: {
  				DEFAULT: 'hsl(var(--success))',
  				foreground: 'hsl(var(--success-foreground))'
  			},
  			warning: {
  				DEFAULT: 'hsl(var(--warning))',
  				foreground: 'hsl(var(--warning-foreground))'
  			},
  			neutral: {
  				DEFAULT: 'hsl(var(--neutral))',
  				foreground: 'hsl(var(--neutral-foreground))'
  			},
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
