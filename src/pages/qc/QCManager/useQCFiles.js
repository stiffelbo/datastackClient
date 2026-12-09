import { useState } from "react";
import http from "../../../http";

const endpoint = "/qc_defects/";

const appUrl = (
    (import.meta.env.DEV
        ? import.meta.env.VITE_DEV_APP_URL
        : import.meta.env.VITE_STORAGE_URL)
    ?? ""
).replace(/\/+$/, "");

const normalizeIds = (ids) => {
    return [...new Set(
        (Array.isArray(ids) ? ids : [ids])
            .map(Number)
            .filter(id => Number.isSafeInteger(id) && id > 0)
    )];
};

const normalizeFile = (file) => ({
    ...file,
    url: `${appUrl}/${file.url}`,
});

const useQCFiles = () => {
    const [filesById, setFilesById] = useState({});
    const [pending, setPending] = useState(0);
    const [error, setError] = useState(null);

    const loading = pending > 0;
    const rows = Object.values(filesById).flat();

    const execute = async (callback) => {
        setPending(prev => prev + 1);
        setError(null);

        try {
            return await callback();
        } catch (err) {
            setError(err);
            throw err;
        } finally {
            setPending(prev => prev - 1);
        }
    };

    // =====================================================
    // CACHE
    // =====================================================

    const getCachedFiles = (ids) => {
        return normalizeIds(ids).flatMap(
            id => filesById[id] ?? []
        );
    };

    const replaceFiles = (ids, files) => {
        const grouped = {};

        normalizeIds(ids).forEach(id => {
            grouped[id] = [];
        });

        const normalized = files.map(normalizeFile);

        normalized.forEach(file => {
            const id = Number(file.defectId);

            if (!grouped[id]) {
                grouped[id] = [];
            }

            grouped[id].push(file);
        });

        setFilesById(prev => ({
            ...prev,
            ...grouped,
        }));

        return normalized;
    };

    const clear = () => {
        setFilesById({});
        setError(null);
    };

    // =====================================================
    // FETCH
    // =====================================================

    const getFiles = async (ids) => {
        ids = normalizeIds(ids);

        if (!ids.length) return [];

        return execute(async () => {
            const res = await http.get(
                `${endpoint}getFiles.php`,
                {
                    params: {
                        ids: ids.join(","),
                    },
                }
            );

            return replaceFiles(ids, res.rows ?? []);
        });
    };

    // =====================================================
    // UPLOAD
    // =====================================================

    const upload = async (id, files) => {
        if (!files?.length) return null;

        return execute(async () => {
            const formData = new FormData();

            formData.append("id", id);

            Array.from(files).forEach(file => {
                formData.append("files[]", file);
            });

            const res = await http.post(
                `${endpoint}uploadFiles.php`,
                formData
            );

            replaceFiles([id], res.files ?? []);

            return res;
        });
    };

    // =====================================================
    // DELETE
    // =====================================================

    const remove = async (id, fileName) => {
        return execute(async () => {
            const res = await http.post(
                `${endpoint}deleteFile.php`,
                { id, fileName }
            );

            replaceFiles([id], res.files ?? []);

            return res;
        });
    };

    // =====================================================
    // DOWNLOAD
    // =====================================================

    const downloadMany = (ids) => {
        ids = normalizeIds(ids);

        if (!ids.length) return;

        const params = new URLSearchParams({
            ids: ids.join(","),
        });

        const url =
            `${appUrl}/api/qc_defects/downloadFiles.php?${params}`;

        const link = document.createElement("a");

        link.href = url;
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const download = (file) => {
        if (!file?.url) return;

        const link = document.createElement("a");

        link.href = file.url;
        link.download = file.fileName;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const downloadContext = (context) => {
        if (!context?.id) return;

        const field = {
            po: "product_order_id",
            issue: "issue_id",
        }[context.type];

        if (!field) return;

        const params = new URLSearchParams({
            [field]: context.id,
        });

        const link = document.createElement("a");

        link.href = `${appUrl}/api/qc_defects/downloadFiles.php?${params}`;
        link.download = "";

        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    return {
        rows,
        filesById,
        loading,
        error,

        getCachedFiles,
        getFiles,

        upload,
        remove,

        download,
        downloadMany,
        downloadContext,

        clear,
        clearError: () => setError(null),
    };
};

export default useQCFiles;