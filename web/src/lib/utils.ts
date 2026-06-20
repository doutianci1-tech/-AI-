import { clsx, type ClassValue } from 'clsx'

/** 合并 className（Tailwind 友好） */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
