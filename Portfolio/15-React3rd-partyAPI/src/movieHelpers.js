export const affiliationLogos = {
  Jedi: "jedi.png",
  Sith: "sith.png",
  Rebellion: "rebel.png",
  Empire: "empire.png",
};

export function getImagePath(filename) {
  if (filename === "Obi-wan_Kenobi.png") {
    filename = "Obi-wan_Kenobi.jpg";
  }
  return `/images/${filename}`;
}
