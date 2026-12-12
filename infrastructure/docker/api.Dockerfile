FROM node:22-alpine

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/api/package.json ./apps/api/
COPY packages ./packages

RUN pnpm install --filter @srbis/api...

COPY apps/api ./apps/api

RUN pnpm --filter @srbis/api prisma:generate
RUN pnpm --filter @srbis/api build

EXPOSE 4000

CMD ["pnpm", "--filter", "@srbis/api", "start"]
