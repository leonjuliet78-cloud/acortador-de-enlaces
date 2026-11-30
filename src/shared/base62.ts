const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const BASE = BigInt(ALPHABET.length);

export function encodeBase62(value: number | bigint): string {
    let num = typeof value === 'bigint' ? value : BigInt(value);
    if (num < 0n) {
        throw new Error('Base62 solo admite números no negativos');
    }
    if (num === 0n) {
        return ALPHABET[0];
    }

    let encoded = '';
    while (num > 0n) {
        const remainder = Number(num % BASE);
        encoded = ALPHABET[remainder] + encoded;
        num = num / BASE;
    }
    return encoded;
}

export function decodeBase62(code: string): number {
    if (!code || !/^[0-9a-zA-Z]+$/.test(code)) {
        throw new Error('Código Base62 inválido');
    }

    let decoded = 0n;
    for (const char of code) {
        const index = ALPHABET.indexOf(char);
        decoded = decoded * BASE + BigInt(index);
    }
    return Number(decoded);
}