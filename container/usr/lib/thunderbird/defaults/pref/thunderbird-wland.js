// Default prefs, not policies: Thunderbird reads one policies.json, which images built on this one may need.

// There is no other browser to open sign-in pages in.
pref("mailnews.oauth.useExternalBrowser", false);
pref("mail.shell.checkDefaultClient", false);
// No GPU in the container.
pref("gfx.webrender.software", true);

// The look: Thunderbird reads the image's chrome/userChrome.css only with this on.
pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);
// Cards show the sender's name only, not "Name <email>".
pref("mail.addressDisplayFormat", 2);
// Two-row cards: IMAP mail has no preview text, so a third row stays empty.
pref("mail.threadpane.cardsview.rowcount", 2);
// Thunderbird caches sender names per message; a new version number makes it rebuild them in the format above.
pref("mail.displayname.version", 1000);
// Plain-text mail in the normal font instead of monospace.
pref("mail.fixed_width_messages", false);
// List dates: time for today, weekday and time this week, short date before that.
pref("mail.ui.display.dateformat.thisweek", 4);
// Dates as yyyy-mm-dd and times as 24-hour HH:MM.
pref("intl.date_time.pattern_override.date_short", "yyyy-MM-dd");
pref("intl.date_time.pattern_override.time_short", "HH:mm");
