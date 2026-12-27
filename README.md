# BookMyShow

## TMDB configuration

The app requires a TMDB read access token or API key to load movie data.

For local development, copy `.env.example` to `.env.local`, replace the
placeholder with a TMDB credential, and restart the Vite server:

```env
VITE_TMDB_ACCESS_TOKEN=your_tmdb_read_access_token
```

Alternatively, use an API key:

```env
VITE_TMDB_API_KEY=your_tmdb_api_key
```

For Vercel deployments, add either variable under **Project Settings →
Environment Variables**, then trigger a new deployment. Vite embeds `VITE_`
variables into the client bundle during the build, so changing a variable
without rebuilding will not update an existing deployment. These values are
visible to users of the client app; do not use credentials that must remain
private.
