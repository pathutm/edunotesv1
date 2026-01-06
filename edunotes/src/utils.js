export function createPageUrl(pageName) {
  const routes = {
    'Home': '/',
    'Store': '/store',
    'MyLibrary': '/my-library',
    'AdminDashboard': '/admin'
  };
  return routes[pageName] || '/';
}

