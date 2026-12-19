# dsh-chrome-ext-shield

Zero-token Chrome / WebExtension Manifest V3 security auditor: flags overly broad <all_urls> host_permissions, web_accessible_resources exposed to <all_urls>, unsafe-eval CSP directives, onMessage handlers omitting sender.id/origin checks, and innerHTML XSS inside content scripts.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `chrome_ext_shield_scan`: Scan manifest.json and extension scripts for <all_urls> permissions, wide web_accessible_resources, unsafe-eval CSP, unchecked onMessage senders, and innerHTML XSS.
- `chrome_ext_shield_generate_guard`: Generate MV3 hardened CSP snippet & trusted sender verifier from 'origin=https://app.example.com extId=abcdef123456'.

## Develop

```bash
npm run check
```

## License

MIT
