# Port of the original story to React

Find instructions on how to run the project locally in the [README](https://github.com/requinDr/tsukiweb-public/blob/main/README.md).  
Contributions are welcome. Please read the following guidelines before contributing.

## Guidelines
1) All user data must remain on the user's device and must never be collected.
2) Remake assets are not to be used.
3) Accessibility should be considered throughout development.
4) The GUI should be updated to look and feel more modern.
5) The game must be fully responsive.
6) Everything should be simple and easy to use for the average player.
7) The main browsers must be supported (Chromium-based browsers, Firefox, Safari) within the last 2 to 3 years updates.
8) Every action done with a mouse should have an equivalent for touch screens.
9) Actions shortcut can be changed to reflect common VNs shortcuts.
10) We accept AI-assisted code (e.g., using Copilot, Cursor, etc.), but strictly reject AI-generated contributions where the submitter acts merely as a proxy. The submitter is the Sole Responsible Author for every line of code, comment, and design decision.  
11) Feature proposals: Please open an issue before implementing a new feature to discuss its scope and relevance. Unsolicited feature PRs may be considered, but contributions (including AI-assisted ones) will be rejected if the submitter cannot explain and justify their implementation choices, trade-offs, and design decisions.

## Code
- Original game assets must not be committed to this repository.
- `tsukiweb-common` should be used for any shared code or assets with future projects. No dependency outside of it or npm modules should be imported in it.