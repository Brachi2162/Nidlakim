// Reads a JSON reply from our API. When something between the browser and the site
// (a filter, a proxy, a captive Wi-Fi page) answers instead, say so with its code and page title.
export function foreignReply(r: Response, text: string) {
  const title = (text.match(/<title[^>]*>([^<]{1,80})/i)?.[1] || text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)).trim();
  const server = r.headers.get("server") || "";
  return `התשובה לא הגיעה מהאתר אלא מגורם בדרך, כנראה סינון אינטרנט או הרשת שאת מחוברת אליה (קוד ${r.status}${title ? `, "${title}"` : ""}${server ? `, ${server}` : ""}).`;
}

export async function readJson(r: Response): Promise<any> {
  const text = await r.text();
  try { return JSON.parse(text); } catch { throw new Error(foreignReply(r, text)); }
}
