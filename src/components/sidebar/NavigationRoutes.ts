export interface INavigationRoute {
  name: string
  displayName: string
  meta: { icon: string }
  children?: INavigationRoute[]
}

export default {
  root: {
    name: '/',
    displayName: 'navigationRoutes.home',
  },
  routes: [
    {
      name: 'home',
      displayName: 'wof.admin.nav.public',
      meta: {
        icon: 'home',
      },
    },
    {
      name: 'admin-dashboard',
      displayName: 'taifa.admin.dashboardNav',
      meta: {
        icon: 'dashboard',
      },
    },
    {
      name: 'admin-applications',
      displayName: 'taifa.admin.applicationsTitle',
      meta: {
        icon: 'how_to_reg',
      },
    },
    {
      name: 'admin-voting-batches',
      displayName: 'taifa.admin.batches.nav',
      meta: {
        icon: 'how_to_vote',
      },
    },
    {
      name: 'admin-vote-stats',
      displayName: 'taifa.voteStats.nav',
      meta: {
        icon: 'how_to_vote',
      },
    },
    {
      name: 'admin-universities',
      displayName: 'taifa.admin.universitiesNav',
      meta: {
        icon: 'school',
      },
    },
    {
      name: 'admin-categories',
      displayName: 'taifa.admin.categoriesNav',
      meta: {
        icon: 'category',
      },
    },
    {
      name: 'admin-vote-packages',
      displayName: 'taifa.admin.votePackagesNav',
      meta: {
        icon: 'inventory_2',
      },
    },
    {
      name: 'admin-alerts',
      displayName: 'taifa.admin.alertsNav',
      meta: {
        icon: 'campaign',
      },
    },
    {
      name: 'admin-site-config',
      displayName: 'taifa.admin.siteConfig.nav',
      meta: {
        icon: 'tune',
      },
    },
    {
      name: 'admin-nani-ni-nani',
      displayName: 'taifa.layout.naniNiNani',
      meta: {
        icon: 'sports_kabaddi',
      },
    },
    {
      name: 'admin-wall-of-fame',
      displayName: 'taifa.layout.wallOfFame',
      meta: {
        icon: 'emoji_events',
      },
    },
    {
      name: 'admin-campaigns',
      displayName: 'taifa.admin.campaigns.nav',
      meta: {
        icon: 'campaign',
      },
    },
    {
      name: 'users',
      displayName: 'wof.admin.nav.users',
      meta: {
        icon: 'group',
      },
    },
    {
      name: 'preferences',
      displayName: 'wof.admin.nav.profile',
      meta: {
        icon: 'badge',
      },
    },
    {
      name: 'settings',
      displayName: 'wof.admin.nav.settings',
      meta: {
        icon: 'settings',
      },
    },
    {
      name: 'faq',
      displayName: 'wof.admin.nav.faq',
      meta: {
        icon: 'help_outline',
      },
    },
  ] as INavigationRoute[],
}
