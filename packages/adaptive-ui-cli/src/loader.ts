let loaderRegistered = false;

/**
 * Registers tsx so a TypeScript module loads, including one package importing another and an import without an extension.
 * Registering again is harmless.
 */
export async function registerTypeScriptLoader(): Promise<void> {
    if (!loaderRegistered) {
        const { register } = await import("tsx/esm/api");
        register();
        loaderRegistered = true;
    }
}
