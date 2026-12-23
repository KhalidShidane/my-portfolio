import { useMediaQuery } from './useMediaQuery';

/** True on devices with a precise, hover-capable pointer (mouse / trackpad). */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
