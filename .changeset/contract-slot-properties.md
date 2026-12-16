---
"@adaptive-web/adaptive-ui": minor
"@adaptive-web/adaptive-ui-cli": minor
---

The generated TypeScript contract can have an optional property for each slot, for a platform where the content of a slot is a property (React) and not a place in a template (a web component). It is opt in: `slotProperties` on `generateTypeScriptContractSource`, and `--slot-properties` on `aui generate-contract-typescript`. The property is `slot` and the slot id in PascalCase (`slotStart`); `prefix` changes the prefix and `defaultProperty` names the default slot (`children`), which is `slotDefault` otherwise (`--slot-property-prefix`, `--default-slot-property`). The interface takes the type of a slot's content as `TSlot` (`<TSlot = unknown>`), and a contract that includes one with slots passes it on. Without the option the contract is as before.
