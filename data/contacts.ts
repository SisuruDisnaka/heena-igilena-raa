/** Official organising-committee contacts, taken from the approved "Contact Us" slide. */
export type ContactPerson = {
  name: string;
  role: string;
  org?: string;
  email: string;
  phone: string;
  photo: string;
};

export const contacts: ContactPerson[] = [
  {
    name: "Pasindu Udana",
    role: "President",
    org: "Students’ Union – FOC – USJ",
    email: "pasindu.udana.mendis@gmail.com",
    phone: "071 936 7720",
    photo: "/assets/team/pasindu-udana.webp",
  },
  {
    name: "Sudheera Wickramasinghe",
    role: "Event Chairperson",
    email: "sudheeras136@gmail.com",
    phone: "076 232 1721",
    photo: "/assets/team/sudheera-wickramasinghe.webp",
  },
  {
    name: "Hasiru Madushan",
    role: "Event Co-Chairperson",
    email: "madushanhasiru1@gmail.com",
    phone: "076 297 3142",
    photo: "/assets/team/hasiru-madushan.webp",
  },
  {
    name: "Devni Thamodya",
    role: "Finance Co-Chairperson",
    email: "devnithamodya@gmail.com",
    phone: "076 127 6156",
    photo: "/assets/team/devni-thamodya.webp",
  },
  {
    name: "Gevindu Hapuarachchi",
    role: "Event Treasurer",
    email: "hapuarachchigevindu@gmail.com",
    phone: "077 410 1219",
    photo: "/assets/team/gevindu-hapuarachchi.webp",
  },
];

export const socialLinks = {
  facebook: "https://web.facebook.com/profile.php?id=61555815068525",
  tiktok: "https://www.tiktok.com/@heenaigilenaraa?_r=1&_t=ZS-9BtBujnn7y9",
};

export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:${digits.startsWith("0") ? `+94${digits.slice(1)}` : `+${digits}`}`;
}
