/**
 * roleTheme.js
 *
 * Tema warna dinamis berdasarkan role akun:
 *   - ketua_umum / sekretaris  → Biru (blue / sky)
 *   - kerohanian               → Ungu (violet / purple)
 *   - anggota_pmv / lainnya    → Kuning (amber / yellow)
 */
export function isPengurusRole(role) {
  return role === 'ketua_umum' || role === 'sekretaris';
}

export function isKerohanianRole(role) {
  return role === 'kerohanian';
}

export function getRoleTheme(role) {
  if (isPengurusRole(role)) {
    return {
      isBlue: true,
      coverGradient:  'from-blue-600/45 via-sky-500/25 to-slate-900',
      coverGlow:      'bg-blue-400/20',
      coverDotColor:  '#60a5fa',
      coverText:      'text-sky-200/80',
      avatarGradient: 'from-blue-500 to-sky-400',
      avatarText:     'text-white',
      accentText:     'text-sky-400',
      accentTextSoft: 'text-blue-300',
      accentHover:    'hover:text-sky-300',
      accentBgSoft:   'bg-blue-500/15',
      accentBorder:   'border-blue-500/25',
      accentHoverBorder: 'hover:border-blue-500/45',
      primaryBtn:     'bg-blue-600 hover:bg-blue-500 text-white',
      navActive:      'bg-blue-500/15 text-sky-400',
      sidebarAvatarBg:'bg-blue-500/20 text-sky-300',
      sidebarAccent:  'from-blue-500 to-sky-400',
      spinner:        'border-blue-500/20 border-t-blue-500',
      highlightCard:  'bg-blue-500/[0.08] border-blue-500/25',
      radioActive:    'border-blue-500/60 bg-blue-500/15 text-sky-300',
      inputFocus:     'focus:border-blue-500 focus:ring-blue-500',
    };
  }

  if (isKerohanianRole(role)) {
    return {
      isBlue: false,
      coverGradient:  'from-violet-600/45 via-purple-500/25 to-slate-900',
      coverGlow:      'bg-violet-400/20',
      coverDotColor:  '#a78bfa',
      coverText:      'text-violet-200/80',
      avatarGradient: 'from-violet-500 to-purple-400',
      avatarText:     'text-white',
      accentText:     'text-violet-400',
      accentTextSoft: 'text-purple-300',
      accentHover:    'hover:text-violet-300',
      accentBgSoft:   'bg-violet-500/15',
      accentBorder:   'border-violet-500/25',
      accentHoverBorder: 'hover:border-violet-500/45',
      primaryBtn:     'bg-violet-600 hover:bg-violet-500 text-white',
      navActive:      'bg-violet-500/15 text-violet-400',
      sidebarAvatarBg:'bg-violet-500/20 text-violet-300',
      sidebarAccent:  'from-violet-500 to-purple-400',
      spinner:        'border-violet-500/20 border-t-violet-500',
      highlightCard:  'bg-violet-500/[0.08] border-violet-500/25',
      radioActive:    'border-violet-500/60 bg-violet-500/15 text-violet-300',
      inputFocus:     'focus:border-violet-500 focus:ring-violet-500',
    };
  }

  return {
    isBlue: false,
    coverGradient:  'from-amber-600/45 via-yellow-500/25 to-stone-900',
    coverGlow:      'bg-amber-400/20',
    coverDotColor:  '#fbbf24',
    coverText:      'text-amber-200/80',
    avatarGradient: 'from-amber-500 to-yellow-400',
    avatarText:     'text-neutral-900',
    accentText:     'text-amber-400',
    accentTextSoft: 'text-amber-300',
    accentHover:    'hover:text-amber-300',
    accentBgSoft:   'bg-amber-500/15',
    accentBorder:   'border-amber-500/25',
    accentHoverBorder: 'hover:border-amber-500/45',
    primaryBtn:     'bg-amber-500 hover:bg-amber-400 text-neutral-900',
    navActive:      'bg-amber-500/15 text-amber-400',
    sidebarAvatarBg:'bg-amber-500/20 text-amber-400',
    sidebarAccent:  'from-amber-500 to-yellow-400',
    spinner:        'border-amber-500/20 border-t-amber-500',
    highlightCard:  'bg-amber-500/[0.07] border-amber-500/20',
    radioActive:    'border-amber-500/60 bg-amber-500/15 text-amber-300',
    inputFocus:     'focus:border-amber-500 focus:ring-amber-500',
  };
}
