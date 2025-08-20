const url = process.env.NODE_ENV === 'production' ? '/api' : '';

export async function fetchFiles(path){
  const full_url = `${url}/file/list${path ? "/" + path : ""}`;
  const res = await fetch(full_url, { credentials: "include" });
  if (!res.ok) {
    throw new Error("Fehler beim Laden der Dateien");
  }
  return res.json();
}

export async function fetchFileContent(path) {
  const res = await fetch(`${url}/file/content/${path}`, {
  credentials: "include",
});
  if (!res.ok) throw new Error("Fehler beim Laden der Datei");
  return res.text();
}