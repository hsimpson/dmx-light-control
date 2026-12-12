import { ClassSerializerInterceptor, INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/** CORS, pipes and interceptors every HTTP app needs; shared by `main.ts` and the e2e test app. */
export function registerGlobals(app: INestApplication): void {
  // @fastify/cors allows only GET, HEAD and POST by default; the REST audio and asset routes also delete.
  app.enableCors({ methods: ['GET', 'HEAD', 'POST', 'DELETE'] });

  app.useGlobalPipes(
    new ValidationPipe({
      // REVIEW: disable error messages in production
      disableErrorMessages: false,
      whitelist: true,
      transform: true,
    }),
  );

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      strategy: 'exposeAll',
    }),
  );
}
