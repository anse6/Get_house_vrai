// Thème Ant Design du back-office : même identité que le site (indigo + or), en version « application ».
export const C = {
  primary: '#3a1d9e',
  primaryDeep: '#22006f',
  sidebar: '#140a38',
  gold: '#e2a507',
  bg: '#eef0f5',
  text: '#1d1b2e',
  text2: '#4b4863',
  border: '#ebeaf2',
  good: '#138a52',
  bad: '#c92a2a',
  // Séries de graphiques (palette validée daltonisme, voir admin.css)
  s1: '#6250d6', // recettes
  s2: '#eb6834', // dépenses
  s3: '#1baf7a',
  s4: '#eda100',
  s5: '#2a78d6',
  s6: '#e87ba4',
}

export const SERIES = [C.s1, C.s4, C.s3, C.s2, C.s5, C.s6]

export const adminTheme = {
  token: {
    colorPrimary: C.primary,
    colorLink: C.primary,
    colorText: C.text,
    colorTextSecondary: C.text2,
    colorTextTertiary: '#5f5c75',
    colorTextDescription: '#55526b',
    colorTextPlaceholder: '#8e8ba3',
    colorBorder: '#e2e0ec',
    colorBorderSecondary: C.border,
    colorBgLayout: C.bg,
    colorSuccess: C.good,
    colorError: '#d9363e',
    colorWarning: '#d89614',
    fontFamily: "'Poppins', system-ui, -apple-system, 'Segoe UI', sans-serif",
    fontSize: 14,
    borderRadius: 8,
    borderRadiusLG: 14,
    controlHeight: 38,
    boxShadowTertiary: '0 1px 2px rgba(20, 10, 56, 0.04)',
  },
  components: {
    Button: { fontWeight: 600, primaryShadow: '0 6px 16px -8px rgba(58, 29, 158, .6)', defaultShadow: 'none' },
    Card: { paddingLG: 20, headerFontSize: 15 },
    Table: {
      headerBg: '#f7f7fb',
      headerColor: '#3d3a54',
      headerSplitColor: 'transparent',
      rowHoverBg: '#f7f5fe',
      cellPaddingBlock: 12,
      fontSize: 13.5,
    },
    Menu: {
      darkItemBg: 'transparent',
      darkSubMenuItemBg: 'transparent',
      darkItemSelectedBg: '#e2a507',
      darkItemColor: 'rgba(255,255,255,.86)',
      darkItemHoverColor: '#fff',
      darkItemHoverBg: 'rgba(255,255,255,.08)',
      darkItemSelectedColor: '#140a38',
      darkGroupTitleColor: 'rgba(255,255,255,.55)',
      itemHeight: 40,
      itemBorderRadius: 10,
      iconSize: 17,
    },
    Layout: { headerBg: '#ffffff', bodyBg: '#eef0f5', siderBg: '#140a38' },
    Segmented: { itemSelectedBg: '#fff', trackBg: '#ecebf4' },
    Tabs: { inkBarColor: C.primary, itemSelectedColor: C.primary },
    Tag: { defaultBg: '#f3f2f8' },
    Drawer: { paddingLG: 24 },
    Statistic: { contentFontSize: 26 },
  },
}
