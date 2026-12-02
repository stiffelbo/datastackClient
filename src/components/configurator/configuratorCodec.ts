import type { Codec, Content, Item } from './types';
export const defaultCodec: Codec = {
    encode: codes => codes.map(code => encodeURIComponent(code).replace(/_/g, '%5F')).join('_'),
    decode: code => code === '' ? [] : code.split('_').map(value => decodeURIComponent(value)),
};
export const decodeContent = (content: string | string[] | Content, codec: Codec): string[] => {
    if (typeof content === 'string') return [...new Set(codec.decode(content).filter(Boolean))];
    return [...new Set(Array.isArray(content) ? content : content.codes)];
};
export const buildContent = (
    codes: string[],
    items: Item[],
    codec: Codec,
    sortSelection?: (items: Item[]) => Item[]
): Content => {

    const selected = items.filter(item => codes.includes(item.code));
    const ordered = sortSelection ? sortSelection([...selected]) : selected;

    const unresolved = codes
        .filter(code => !items.some(item => item.code === code))
        .sort((a, b) => a.localeCompare(b, 'en'));

    const allCodes = [...ordered.map(item => item.code), ...unresolved];

    return {
        code: codec.encode(allCodes),
        codes: allCodes,
        ids: ordered.map(item => item.id),
        items: ordered,
        unresolved,
    };
};
