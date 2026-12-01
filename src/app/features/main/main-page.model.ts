export interface MainPageNavItem {
  label: string;
  icon: string;
  category: string | null;
}

export interface MainPageNavGroup {
  title: string;
  items: MainPageNavItem[];
}

export interface MainPageContent {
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
  sidebarGroups: MainPageNavGroup[];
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
