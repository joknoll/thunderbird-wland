// Default prefs for Thunderbird in the browser desktop. Users can change them in the Config Editor.
// They live here rather than in policies.json so that images built on this one can own policies.json.

// Sign-in pages (OAuth) open inside Thunderbird: there is no other browser in the container.
pref("mailnews.oauth.useExternalBrowser", false);
// Thunderbird is the only mail client here; don't ask to become the default.
pref("mail.shell.checkDefaultClient", false);
// No GPU in the container.
pref("gfx.webrender.software", true);
