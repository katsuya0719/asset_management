# apps/web

Next.js web app. Not created yet: this is task **V2-7** in [docs/tasks.md](../../docs/tasks.md).

When it is created:

- Depend on the shared package: `"@asset-management/shared": "*"` in `package.json`.
- `packages/shared` ships TypeScript source (no build step), so add it to `transpilePackages` in `next.config.ts`:

  ```ts
  const nextConfig = { transpilePackages: ['@asset-management/shared'] };
  ```
