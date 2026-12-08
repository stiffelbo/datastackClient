export const copyQCReport = async ({ html, text }) => {
    if (
        navigator.clipboard?.write
        && typeof ClipboardItem !== "undefined"
    ) {
        await navigator.clipboard.write([
            new ClipboardItem({
                "text/html": new Blob([html], {
                    type: "text/html",
                }),
                "text/plain": new Blob([text], {
                    type: "text/plain",
                }),
            }),
        ]);

        return;
    }

    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    throw new Error("Schowek nie jest dostępny w tym środowisku.");
};