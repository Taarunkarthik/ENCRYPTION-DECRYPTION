export interface StrengthResult {
  score: number;
  label: string;
  color: string;
  barColor: string;
}

export const getPassphraseStrength = (passphrase: string): StrengthResult => {
  if (!passphrase) return { score: 0, label: '', color: 'text-gray-500', barColor: 'bg-gray-600' };

  let score = 0;
  if (passphrase.length >= 8) score++;
  if (passphrase.length >= 12) score++;
  if (passphrase.length >= 16) score++;
  if (/[A-Z]/.test(passphrase)) score++;
  if (/[a-z]/.test(passphrase)) score++;
  if (/[0-9]/.test(passphrase)) score++;
  if (/[^A-Za-z0-9]/.test(passphrase)) score++;

  if (score <= 2) return { score: 1, label: 'Weak', color: 'text-red-400', barColor: 'bg-red-500' };
  if (score <= 4) return { score: 2, label: 'Fair', color: 'text-yellow-400', barColor: 'bg-yellow-500' };
  if (score <= 5) return { score: 3, label: 'Strong', color: 'text-emerald-400', barColor: 'bg-emerald-500' };
  return { score: 4, label: 'Very Strong', color: 'text-cyan-400', barColor: 'bg-cyan-500' };
};
