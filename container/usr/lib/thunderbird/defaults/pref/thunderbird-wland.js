// Default prefs, not policies: Thunderbird reads one policies.json, which images built on this one may need.

// There is no other browser to open sign-in pages in.
pref("mailnews.oauth.useExternalBrowser", false);
pref("mail.shell.checkDefaultClient", false);
// No GPU in the container.
pref("gfx.webrender.software", true);

