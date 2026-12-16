---
"@adaptive-web/adaptive-ui": minor
---

The generated TypeScript contract has an optional property for each slot of the contract: `slot` and the slot id in PascalCase (`slotStart`), and `children` for the default slot. Its type is the interface's `TSlot` parameter (`<TSlot = unknown>`), the content type of the platform, so a React binding writes `ButtonContract<ReactNode>`. A contract with no slots takes no parameter, and a contract that includes one with slots passes `TSlot` on.
