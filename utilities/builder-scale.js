// Shared scaling constraints. All axes are local to each selected object.
export const SCALE_MIN = 0.001, SCALE_MAX = 10000;
export function axisMask(mode, checked) {
  return mode === 'linked' ? checked.map(Boolean) : [true, true, true];
}
export function scaledByFactor(start, mask, factor, clamp = false) {
  if (!mask.some(Boolean) || !Number.isFinite(factor) || (!clamp && factor <= 0))
    throw new Error('Choose at least one axis and enter a positive number.');
  if (start.some(v => !Number.isFinite(v) || v <= 0))
    throw new Error('The original scale must be positive.');
  const active = start.filter((v,i) => mask[i]);
  const low = Math.max(...active.map(v => SCALE_MIN / v));
  const high = Math.min(...active.map(v => SCALE_MAX / v));
  if (low > high || (!clamp && (factor < low * (1-1e-12) || factor > high * (1+1e-12))))
    throw new Error('Scale must stay between 0.001 and 10,000 on every affected axis.');
  const f = Math.max(low, Math.min(high, factor));
  return start.map((v,i) => mask[i] ? Math.max(SCALE_MIN, Math.min(SCALE_MAX, v * f)) : v);
}
export function scaleFromHandle(start, raw, mode, checked, handle) {
  if (mode === 'free') return raw.map((v,i) => Number.isFinite(v) ? Math.max(SCALE_MIN, Math.min(SCALE_MAX,v)) : start[i]);
  const mask = axisMask(mode, checked);
  const active = [0,1,2].filter(i => mask[i] && (handle || 'XYZ').includes('XYZ'[i]) && Number.isFinite(raw[i]));
  if (!active.length) return start.slice();
  const factor = active.reduce((sum,i) => sum + raw[i]/start[i],0)/active.length;
  return scaledByFactor(start, mask, factor, true);
}
export function scaleFromValue(start, index, value, mode, checked) {
  const mask = mode === 'free' ? [0,1,2].map(i => i===index) : axisMask(mode,checked);
  if (!mask[index]) throw new Error('Enable that axis in the linked-axis settings first.');
  return scaledByFactor(start, mask, value/start[index]);
}
