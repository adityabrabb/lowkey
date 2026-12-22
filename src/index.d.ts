/** What stands in the place of a secret. */
export const MASK: string;
/** Return the text with every password and key masked. */
export function hush(text: string): string;
/** The numbers of the lines that hold a password or a key, from 1. */
export function find(text: string): number[];
