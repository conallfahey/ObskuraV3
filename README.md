# ObskuraV3

The v5 site builds for Cloudflare Workers at **obskura.us**. See [deployment instructions](docs/cloudflare-deployment.md).

```sh
npm ci
npm run build
npm run check
npm run preview
```

**obskurastudios.com** publishes the same v5 source through GitHub Pages. The workflow builds from `main` using Git LFS media and packages the output for GitHub Pages routing. The legacy root HTML remains in the repository as source history.
