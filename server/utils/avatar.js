/**
 * Validates and sanitizes user-selected avatar URLs.
 * Allows safe https:// URLs, local /uploads/ paths, or script-free SVG data URIs.
 */
export function validateAvatarUrl(input) {
  if (input === undefined || input === null) {
    return { valid: true, value: undefined };
  }

  const trimmed = String(input).trim();
  if (!trimmed) {
    return { valid: true, value: '' };
  }

  if (trimmed.length > 12000) {
    return { valid: false, error: 'Avatar URL exceeds maximum length' };
  }

  if (/^https:\/\/[^\s<>"']+$/i.test(trimmed)) {
    return { valid: true, value: trimmed };
  }

  if (/^\/uploads\/[a-zA-Z0-9._-]+$/i.test(trimmed)) {
    return { valid: true, value: trimmed };
  }

  if (/^data:image\/svg\+xml(;charset=utf-8)?,/i.test(trimmed)) {
    const decoded = decodeURIComponent(trimmed);
    if (/(<script|on[a-z]+\s*=|javascript:|<foreignObject)/i.test(decoded)) {
      return { valid: false, error: 'Unsafe SVG avatar payload' };
    }
    return { valid: true, value: trimmed };
  }

  return { valid: false, error: 'Invalid avatar URL format' };
}
