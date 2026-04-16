import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CITY_SIZE = 1000;
export const GRID_SIZE = 50;

export function getDistance(p1: { x: number; y: number }, p2: { x: number; y: number }) {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function getAngle(p1: { x: number; y: number }, p2: { x: number; y: number }) {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
}
