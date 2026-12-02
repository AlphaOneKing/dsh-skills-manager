# Use Skills.sh as the sole online data source

All online discovery, description enrichment, file download, and update detection go exclusively through `https://www.skills.sh/`:

- Search queries `GET https://www.skills.sh/api/search?q=<keyword>&limit=<n>`.
- Descriptions are parsed from Schema.org JSON-LD (`SoftwareApplication.description`) and `<meta name="description">` on `https://www.skills.sh/<catalogId>`, with bounded concurrency and short TTL caching.
- Skill installation and update detection fetch `GET https://www.skills.sh/api/download/<catalogId>`, which returns `{ files, hash }`.

## Considered Options

- **GitHub Trees API + raw.githubusercontent.com fallback**: Rejected because the specification requires using `https://www.skills.sh/` exclusively as the online data source, and GitHub endpoints also impose unauthenticated rate limits.
- **Fetching `/api/download` for every search result to extract descriptions**: Rejected because a full skill snapshot can exceed 100 KB per result, making search slow and bandwidth-heavy compared to parsing page metadata with bounded concurrency.

## Consequences

- Skills whose `/api/download/<catalogId>` endpoint returns HTTP 404 or non-JSON responses (such as external non-GitHub domain entries not mirrored in Skills.sh blob storage) are surfaced cleanly as `source-unavailable` rather than silently routed to another host.
- Update checks compare the upstream **Content Hash** directly without cloning Git repositories.
