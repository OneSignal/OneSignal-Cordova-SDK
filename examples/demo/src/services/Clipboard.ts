import { Capacitor } from '@capacitor/core';

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithTextArea(text);
  }
}

// navigator.clipboard needs a secure context, which a live-reload dev server over plain http isn't.
function copyWithTextArea(text: string): boolean {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();
  try {
    return document.execCommand('copy');
  } finally {
    textArea.remove();
  }
}

/** Android 13+ shows its own clipboard preview, which a snackbar would overlap. */
export function osConfirmsCopy(): boolean {
  if (Capacitor.getPlatform() !== 'android') return false;
  const match = /Android (\d+)/.exec(navigator.userAgent);
  return match !== null && Number(match[1]) >= 13;
}
