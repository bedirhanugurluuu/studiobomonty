// "+90(532)2461571" -> "+90 532 246 15 71"
export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const m = digits.match(/^90(\d{3})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+90 ${m.slice(1).join(" ")}` : phone;
}
