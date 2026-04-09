don't fork without giving credit 😊😊😊

## WhatsApp bot additions

Added Node.js bot scaffolding to help with Baileys pairing and group-status flow:

- `package.json` includes Baileys `@whiskeysockets/baileys@7.0.0-rc.9` and related dependencies.
- `src/commands/owner/pair.js` provides owner-only pair-code generation with formatted instructions.
- `src/commands/admin/togcstatus.js` ports your `groupstatus/togstatus/gstatus` case into command-module style.

> Wire these files to your command loader if it expects a different exported function name/signature.
