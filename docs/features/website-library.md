# Website library

Select a category to narrow the library, then enter any part of a name or URL in the library filter. Matching ignores case and accents. Add website opens a form with the current category preselected when possible. Addresses without a protocol use HTTPS.

Click a website card to open its link. The area on the right opens the three-dot menu, which can copy the link, edit the bookmark or delete it. Category rows have a similar menu for editing and deleting. The three dots appear when you hover directly over the button or reach it with the keyboard. Touch devices show them by default. Deleting a category moves its websites to the first remaining category, or leaves them uncategorized if none remains.

Settings can export the current library as JSON, validate an imported backup and replace the library after confirmation. Reset to defaults also requires confirmation.

When adding or editing a website, use the **Icon** field to preview and select the icon shown on the card. **Automatic** uses the site's brand icon when available and a globe otherwise. Custom selections are saved with the bookmark and included in backups.

To reorder bookmarks, open a card's menu and select **Move**, then drag it onto the card at the desired position. The highlighted edge shows where it will go. With the keyboard, use the arrow keys to select a position and press Enter to save. Press Escape or select Cancel to leave the order as it was. The order is saved in the current profile. When a category or search filter is active, only the visible cards exchange positions.

See [library state](../../src/context/GlobalContextProvider.tsx) and [backup validation](../../src/context/browserData.ts).
