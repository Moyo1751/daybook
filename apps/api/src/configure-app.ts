import { INestApplication, ValidationPipe } from '@nestjs/common';

/**
 * App-wide settings, shared by main.ts and the e2e tests so tests run
 * against exactly the same pipeline as the real server.
 */
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      // Strip properties that have no decorator in the DTO...
      whitelist: true,
      // ...and reject the request outright if any were sent.
      forbidNonWhitelisted: true,
      // Turn plain JSON into DTO class instances (and "5" into 5 where typed).
      transform: true,
    }),
  );
  app.enableShutdownHooks();
}
