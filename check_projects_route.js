const coreRoutes = require("./routes/coreRoutes");
coreRoutes.stack.forEach(layer => {
  if (layer.route && layer.route.path === '/projects') {
      console.log('Route /projects found:', layer.route.stack.map(s => s.name));
  }
});
