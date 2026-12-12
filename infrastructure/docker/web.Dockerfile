FROM node:22-alpine

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/web/package.json ./apps/web/
COPY packages ./packages

RUN pnpm install --filter @srbis/web...

COPY apps/web ./apps/web

RUN pnpm --filter @srbis/web build

EXPOSE 3000

CMD ["pnpm", "--filter", "@srbis/web", "start"]
