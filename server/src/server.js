const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');

const server = app.listen(env.PORT, () => {
  console.log(
    `[chilika-ecowatch-server] Listening on http://localhost:${env.PORT} (${env.NODE_ENV}) | storage=${
      env.hasCloudinary ? 'cloudinary' : 'local-disk'
    }`
  );
});

const shutdown = async (signal) => {
  console.log(`[chilika-ecowatch-server] Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
