import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

type ClassInput = Parameters<typeof clsx>[0];

export const cn = (...inputs: ClassInput[]) => twMerge(clsx(inputs));
