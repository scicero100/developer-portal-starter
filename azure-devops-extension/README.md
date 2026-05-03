# AI PR Reviewer — Azure DevOps Extension

## Development

```bash
npm install
npm run dev      # watch mode
npm run build    # production build
npm run package  # creates .vsix for upload
```

## Configuration

Edit `vss-extension.json` before packaging:
- Set `publisher` to your VS Marketplace publisher ID
- The `apiEndpoint` defaults to `https://api.ai-pr-reviewer.com` — change it to your deployed backend URL in `src/services/settings.ts`

## Publishing

1. Install the TFX CLI: `npm install -g tfx-cli`
2. Login: `tfx login --service-url https://marketplace.visualstudio.com --token <PAT>`
3. Publish: `npm run publish`

See `../MONETIZATION.md` for the full launch guide.
