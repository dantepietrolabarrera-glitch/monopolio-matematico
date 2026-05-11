// ============================================================
// MATH HELPERS - KaTeX rendering and math utilities
// ============================================================

import katex from 'katex';

/**
 * Renders a KaTeX expression to an HTML string
 */
export const renderMath = (expression: string, displayMode = false): string => {
  try {
    return katex.renderToString(expression, {
      throwOnError: false,
      displayMode,
      trust: true,
    });
  } catch {
    return expression;
  }
};

/**
 * Format currency in Peruvian Soles
 */
export const formatMoney = (amount: number): string => {
  return `S/. ${amount.toLocaleString('es-PE')}`;
};

/**
 * Format percentage
 */
export const formatPercent = (value: number, total: number): string => {
  if (total === 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
};

/**
 * Generate a random room code (6 characters)
 */
export const generateRoomCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZ123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

/**
 * Sleep utility
 */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
