export type RoleId = 1 | 2 | 3;

export type Permission =
    | 'admin.users.view'
    | 'admin.users.manage'
    | 'admin.categories.manage'
    | 'admin.news.moderate'
    | 'admin.editors.manage'
    | 'admin.journalists.manage'
    | 'admin.headlines.manage'
    | 'admin.polls.manage'
    | 'admin.seo.manage'
    | 'editor.news.review'
    | 'editor.news.publish'
    | 'journalist.news.write'
    | 'journalist.news.view_own'
    | 'public.news.view';

const rolePermissions: Record<RoleId, Permission[]> = {
    1: [
        'admin.users.view',
        'admin.users.manage',
        'admin.categories.manage',
        'admin.news.moderate',
        'admin.editors.manage',
        'admin.journalists.manage',
        'admin.headlines.manage',
        'admin.polls.manage',
        'admin.seo.manage',
        'editor.news.review',
        'editor.news.publish',
        'journalist.news.write',
        'journalist.news.view_own',
        'public.news.view'
    ],
    2: [
        'editor.news.review',
        'editor.news.publish',
        'public.news.view'
    ],
    3: [
        'journalist.news.write',
        'journalist.news.view_own',
        'public.news.view'
    ]
};

export const hasPermission = (
    roleId: number,
    permission: Permission
) => {
    const list = rolePermissions[roleId as RoleId] || [];
    return list.includes(permission);
};

export type NavItem = {
    label: string;
    href: string;
    icon?: 'home' | 'categories' | 'users' | 'editors' | 'journalists' | 'news' | 'create' | 'queue' | 'globe' | 'profile';
    permissions?: Permission[];
};

export const getSidebarItems = (roleId: number): NavItem[] => {
    const items: NavItem[] = [
        { label: 'Dashboard', href: '/dashboard', icon: 'home' },
        {
            label: 'Categories',
            href: '/dashboard/categories',
            icon: 'categories',
            permissions: ['admin.categories.manage']
        },
        {
            label: 'Users',
            href: '/dashboard/users',
            icon: 'users',
            permissions: ['admin.users.view']
        },
        {
            label: 'Editors',
            href: '/dashboard/editors',
            icon: 'editors',
            permissions: ['admin.editors.manage']
        },
        {
            label: 'Journalists',
            href: '/dashboard/journalists',
            icon: 'journalists',
            permissions: ['admin.journalists.manage']
        },
        {
            label: 'My News',
            href: '/dashboard/news/my',
            icon: 'news',
            permissions: ['journalist.news.view_own']
        },
        {
            label: 'Create News',
            href: '/dashboard/news/create',
            icon: 'create',
            permissions: ['journalist.news.write']
        },
        {
            label: 'Pending News',
            href: '/dashboard/news/pending',
            icon: 'queue',
            permissions: ['editor.news.review']
        },
        {
            label: 'Admin Queue',
            href: '/dashboard/news/review',
            icon: 'queue',
            permissions: ['admin.news.moderate']
        },
        {
            label: 'Published News',
            href: '/dashboard/news/published',
            icon: 'globe',
            permissions: ['public.news.view']
        },
        {
            label: 'Headlines',
            href: '/dashboard/headlines',
            icon: 'news',
            permissions: ['admin.headlines.manage']
        },
        {
            label: 'Polls',
            href: '/dashboard/polls',
            icon: 'queue',
            permissions: ['admin.polls.manage']
        },
        {
            label: 'SEO Keywords',
            href: '/dashboard/seo-keywords',
            icon: 'categories',
            permissions: ['admin.seo.manage']
        },
        {
            label: 'Profile',
            href: '/dashboard/profile',
            icon: 'profile'
        }
    ];

    return items.filter((item) => {
        if (!item.permissions || item.permissions.length === 0) return true;
        return item.permissions.some((p) => hasPermission(roleId, p));
    });
};

export const canAccessRoute = (roleId: number, pathname: string) => {
    const routeRules: Array<{
        prefix: string;
        permission?: Permission;
    }> = [
        { prefix: '/dashboard/categories', permission: 'admin.categories.manage' },
        { prefix: '/dashboard/users', permission: 'admin.users.view' },
        { prefix: '/dashboard/editors', permission: 'admin.editors.manage' },
        { prefix: '/dashboard/journalists', permission: 'admin.journalists.manage' },
        { prefix: '/dashboard/news/my', permission: 'journalist.news.view_own' },
        { prefix: '/dashboard/news/create', permission: 'journalist.news.write' },
        { prefix: '/dashboard/news/pending', permission: 'editor.news.review' },
        { prefix: '/dashboard/news/review', permission: 'admin.news.moderate' },
        { prefix: '/dashboard/news/published', permission: 'public.news.view' },
        { prefix: '/dashboard/headlines', permission: 'admin.headlines.manage' },
        { prefix: '/dashboard/polls', permission: 'admin.polls.manage' },
        { prefix: '/dashboard/seo-keywords', permission: 'admin.seo.manage' },
        { prefix: '/dashboard/profile', permission: undefined },
        { prefix: '/dashboard', permission: undefined }
    ];

    const rule = routeRules.find((r) => pathname.startsWith(r.prefix));
    if (!rule?.permission) return true;
    return hasPermission(roleId, rule.permission);
};
