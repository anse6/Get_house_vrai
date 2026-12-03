// Palette extraite des maquettes Figma
export const COLORS = {
  primary: '#22006f', // indigo (titres, boutons, footer)
  primaryDark: '#0e0628', // barre supérieure
  gold: '#e2a507', // boutons d'action
  goldLight: '#eac75f', // titres italiques sur images
  cream: '#f6fbe9', // fonds de section
  text: '#5f5d70',
  border: '#e6e6ee',
}

export const antdTheme = {
  token: {
    colorPrimary: COLORS.primary,
    colorLink: COLORS.primary,
    colorText: '#2b2840',
    colorTextSecondary: COLORS.text,
    fontFamily: "'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
    borderRadius: 4,
    controlHeight: 42,
    fontSize: 15,
  },
  components: {
    Button: { fontWeight: 500, primaryShadow: 'none', defaultShadow: 'none' },
    Tabs: { itemColor: '#8a879a', itemSelectedColor: '#1b1730', inkBarColor: COLORS.gold, titleFontSize: 14 },
    Steps: { colorPrimary: COLORS.primary },
  },
}
