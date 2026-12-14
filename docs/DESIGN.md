# Dashboard design

The desktop sidebar switches categories and provides access to Settings and Help. Its compact mode opens the same category controls in a popover. On mobile the sidebar becomes a header with a horizontally scrollable category list. The main area places web search first and saved websites underneath, with a filter and an Add website button next to the library heading.

Website cards show the icon, name and domain. Known brand icons ship with the dashboard. Iconify looks up other brands and falls back to a globe when no icon is available. Link actions and management buttons are separate keyboard targets. Large surfaces use neutral grays in both modes. The accent colors primary actions, focus indicators, navigation selections and icon backgrounds. The web-search panel uses an accent-derived gradient, with a subtler treatment on narrow displays. The dashboard uses compact outer margins that shrink on mobile.

See [Layout](../src/components/Layout.tsx), [dashboard styles](../src/index.css) and [theme](../src/theme/theme.ts).

Text and action labels target at least 4.5:1 contrast. Form outlines, keyboard focus rings and the selected category icon target at least 3:1 against adjacent surfaces.

Color references: [Material dark theme](https://m2.material.io/design/color/dark-theme.html) and [Carbon color foundations](https://www.carbondesignsystem.com/building-blocks/foundations/color/overview).
The Prime Video icon is from [Streamline Logos via Iconify](https://icon-sets.iconify.design/streamline-logos/amazon-prime-video-logo-1/) (CC BY 4.0), displayed in the dashboard monochrome palette.
Primary actions use a short gradient derived from the chosen accent. The accent is adjusted separately for light and dark surfaces. Violet is an optional preset.
The search heading uses locally bundled [Manrope Variable](https://fontsource.org/fonts/manrope/about). The search field uses a tonal fill and the submit button uses the primary accent gradient.
The search header displays the current local time and date at the upper right and wraps on narrow layouts. In Settings, each profile can choose a 12-hour or 24-hour clock and a long or numeric date. The long date follows the app's selected language. The numeric date can use day-first, month-first or year-first order.
When moving bookmarks, the destination card uses a subtle accent tint and a short mark on the insertion side.
The library heading uses the contrast-adjusted accent and the same type family as the search heading. The language selector applies to navigation, forms and search controls. User-created names are shown as saved.
The active profile appears above Help and Settings in the sidebar. The compact rail shows only the profile initial, with the full name available in the tooltip. On mobile the profile appears below the categories.
Dialogs share the same themed surface, border, heading and action spacing, with scrollable content when space is limited. The Browser Hub heading uses an accent gradient with a light or dark endpoint for contrast.
Text and select fields share a neutral fill and an accent focus outline. In Settings, the selected accent preset uses the primary button style and the remaining presets use neutral outlines. The reset button uses a red outline and warning icon. Dialog titles use an icon aligned with the first line of text, with red icons for deletion and reset confirmations.
