# opencode-desktop-cert-continue

OpenCode Desktop GUI plugin. Adds an inline **Accept the risk and continue** button to the certificate error card, cloned from the reload button.

![OpenCode Desktop certificate error card](assets/error-page.png)

## Why

OpenCode Desktop blocks HTTPS sites with untrusted certificates and only offers reload. This adds an explicit continue button.

## Install

```jsonc
// ~/.config/opencode/opencode.json(c)
{
  "plugins": ["opencode-desktop-cert-continue"]
}
```

Local development:

```jsonc
{
  "plugins": ["./opencode-desktop-cert-continue"]
}
```

## Behavior

- Only `ERR_CERT_AUTHORITY_INVALID` on HTTPS main-frame navigations.
- Approval is in memory, per WebContents + origin + SHA-256 fingerprint.
- No auto-trust, no TLS flags, no trust-store changes.

## Languages

54 OpenCode Desktop locales plus aliases; English fallback.

## Uninstall

Remove the plugin entry and reload.
