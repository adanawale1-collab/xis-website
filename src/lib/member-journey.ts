export function safeAuthNext(value: string | null): string {
  return ['/member', '/member/profile', '/reset-password'].includes(value || '') ? value! : '/member';
}

/** Tokens Supabase puts in the URL fragment of a recovery link; null for anything else. */
export function recoveryTokens(hash: string): {access_token: string; refresh_token: string} | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  return params.get('type') === 'recovery' && access_token && refresh_token ? {access_token, refresh_token} : null;
}

export function passwordError(password: string, confirmation: string): string | null {
  if (password.length < 8) return 'Furaha sirta ahi waa inuu ka koobnaadaa ugu yaraan 8 xaraf.';
  if (password !== confirmation) return 'Labada fure ee sirta ahi isma waafaqaan.';
  return null;
}

export function membershipState(status: string) {
  switch (status) {
    case 'verified': return {label: 'La xaqiijiyey', description: 'Xubinnimadaada waa la ansixiyey.', canUseCard: true};
    case 'pending': return {label: 'Sugaya ansixinta', description: 'Codsigaaga wuxuu sugayaa ansixinta maamulka. Kaarka iyo codbixintu waxay furmayaan marka xubinnimada la xaqiijiyo.', canUseCard: false};
    case 'rejected': return {label: 'La diiday', description: 'Codsigaaga xubinnimada waa la diiday. Faahfaahin kala xiriir support@xis.so.', canUseCard: false};
    case 'suspended': return {label: 'La hakiyey', description: 'Xubinnimadaada waa la hakiyey. Kaarka iyo codbixintu hadda ma shaqaynayaan. Kala xiriir support@xis.so.', canUseCard: false};
    default: return {label: 'Xaalad aan la aqoon', description: 'Xaaladda xubinnimada lama xaqiijin karo. Kala xiriir support@xis.so.', canUseCard: false};
  }
}

export function registrationError(value: unknown, now = new Date()): string | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'Codsiga lama aqbalin.';
  const body = value as Record<string, unknown>;
  const required = ['full_name','date_of_birth','email','phone','password','country','city'];
  if (required.some(key => typeof body[key] !== 'string' || !(body[key] as string).trim()) || body.consent !== 'on') return 'Buuxi dhammaan meelaha waajibka ah oo aqbal shuruudaha.';
  const limits = {full_name:120,email:254,phone:32,country:100,city:100,region:100};
  for (const [key,max] of Object.entries(limits)) if (body[key] != null && (typeof body[key] !== 'string' || (body[key] as string).length > max)) return 'Xogta la geliyey way ka dheer tahay inta la oggol yahay.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email as string)) return 'Geli email sax ah.';
  const password = body.password as string;
  const error = passwordError(password,password);
  if (error) return error;
  const date = body.date_of_birth as string;
  const birth = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(birth.getTime()) || birth.toISOString().slice(0,10) !== date) return 'Geli taariikh dhalasho oo sax ah.';
  const years = now.getUTCFullYear()-birth.getUTCFullYear();
  const birthdayPending = now.getUTCMonth()<birth.getUTCMonth() || (now.getUTCMonth()===birth.getUTCMonth() && now.getUTCDate()<birth.getUTCDate());
  if (years-(birthdayPending?1:0)<15) return 'Xubintu waa inay jirtaa ugu yaraan 15 sano.';
  return null;
}
