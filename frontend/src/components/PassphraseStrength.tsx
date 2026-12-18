import { getPassphraseStrength } from '../utils/passphraseStrength';

interface PassphraseStrengthProps {
  passphrase: string;
}

const PassphraseStrength = ({ passphrase }: PassphraseStrengthProps) => {
  if (!passphrase) return null;

  const { score, label, color, barColor } = getPassphraseStrength(passphrase);

  const tips: string[] = [];
  if (passphrase.length < 12) tips.push('EXTEND_LENGTH_12+');
  if (!/[A-Z]/.test(passphrase)) tips.push('ADD_UPPERCASE');
  if (!/[0-9]/.test(passphrase)) tips.push('ADD_NUMERICS');
  if (!/[^A-Za-z0-9]/.test(passphrase)) tips.push('ADD_SPECIAL_CHAR');

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Strength_Index</span>
        <span className={`text-[10px] font-black uppercase tech-font ${color}`}>{label}</span>
      </div>
      <div className="flex gap-1.5 h-1">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`flex-1 transition-all duration-500 ${
              level <= score ? barColor : 'bg-white/5'
            }`}
          />
        ))}
      </div>
      {tips.length > 0 && score < 4 && (
        <p className="text-[9px] font-bold text-muted/60 uppercase tracking-widest">Recommendation: {tips[0]}</p>
      )}
    </div>
  );
};

export default PassphraseStrength;
