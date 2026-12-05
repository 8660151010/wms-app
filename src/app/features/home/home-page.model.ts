export interface HomeNavItem {
  label: string;
  icon: string;
  category: string | null;
  children?: Array<{
    label: string;
    icon: string;
    route: string;
  }>;
}

export interface HomeNavGroup {
  title: string;
  items: HomeNavItem[];
}

export interface HomePageContent {
  brand: {
    name: string;
    tagline: string;
  };
  header: {
    links: Array<{ label: string; href: string }>;
    signOutLabel: string;
    upgradeLabel: string;
    upgradeHref: string;
  };
  sidebarGroups: HomeNavGroup[];
  sidebar: {
    searchPlaceholder: string;
    exploreLabel: string;
    upgradeTitle: string;
    upgradeDescription: string;
  };
  hero: {
    badge: string;
    heading: string;
    highlight: string;
    description: string;
    searchPlaceholder: string;
    popularLabel: string;
    searches: string[];
    leadersLabel: string;
    leaders: string[];
  };
  referencesSection: {
    title: string;
    description: string;
    viewAllLabel: string;
    emptyMessage: string;
  };
  references: Array<{
    title: string;
    category: string;
    description: string;
    theme: string;
    badge: string;
  }>;
  footer: {
    description: string;
    links: Array<{ label: string; href: string }>;
    copyright: string;
  };
}
