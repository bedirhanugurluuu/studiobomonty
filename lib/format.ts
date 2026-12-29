// "+90(532)2461571" -> "+90 532 246 15 71"
export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const m = digits.match(/^90(\d{3})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+90 ${m.slice(1).join(" ")}` : phone;
}

// Dar ekranda sokak adı ile "Beyoğlu, 34425" ortadan bölünmesin
export const formatAddress = (address: string) =>
  address
    .replace(/(\S+) (Street|Sokak|Sok\.|Caddesi|Cad\.)/, "$1\u00a0$2")
    .replace(/(\S+,) (\d{5})/, "$1\u00a0$2");
