// frontend/src/api.ts
var ApiError = class extends Error {
  code;
  requestId;
  fields;
  unknownOutcome;
  constructor(code, requestId = "", fields = [], unknownOutcome = false) {
    super(code);
    this.code = code;
    this.requestId = requestId;
    this.fields = fields;
    this.unknownOutcome = unknownOutcome;
  }
};

// frontend/src/native-attendance.ts
async function readOpeningXlsx(file) {
  const invalid = () => new ApiError("LEAVE_OPENING_XLSX_INVALID");
  const archive = new DataView(await file.arrayBuffer()), decoder = new TextDecoder();
  let end = archive.byteLength - 22;
  while (end >= Math.max(0, archive.byteLength - 65557)) {
    if (archive.getUint32(end, true) === 101010256 && end + 22 + archive.getUint16(end + 20, true) === archive.byteLength) break;
    end--;
  }
  if (end < Math.max(0, archive.byteLength - 65557)) throw invalid();
  const bytes = (at, length) => new Uint8Array(archive.buffer, at, length);
  const entries = /* @__PURE__ */ new Map();
  let index = archive.getUint32(end + 16, true);
  const count = archive.getUint16(end + 10, true);
  for (let i = 0; i < count; i++) {
    if (index + 46 > end || archive.getUint32(index, true) !== 33639248) throw invalid();
    const nameSize = archive.getUint16(index + 28, true), extraSize = archive.getUint16(index + 30, true), noteSize = archive.getUint16(index + 32, true);
    const name = decoder.decode(bytes(index + 46, nameSize));
    entries.set(name, {
      method: archive.getUint16(index + 10, true),
      start: archive.getUint32(index + 42, true),
      size: archive.getUint32(index + 20, true),
      length: archive.getUint32(index + 24, true)
    });
    index += 46 + nameSize + extraSize + noteSize;
  }
  async function xml(path) {
    const entry = entries.get(path);
    if (!entry || entry.length > 4 * 1024 * 1024 || entry.start + 30 > archive.byteLength || archive.getUint32(entry.start, true) !== 67324752 || ![0, 8].includes(entry.method)) throw invalid();
    const start = entry.start + 30 + archive.getUint16(entry.start + 26, true) + archive.getUint16(entry.start + 28, true);
    if (start + entry.size > archive.byteLength) throw invalid();
    const raw = file.slice(start, start + entry.size);
    const text2 = entry.method === 0 ? await raw.text() : await new Response(raw.stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    const document = new DOMParser().parseFromString(text2, "application/xml");
    if (document.querySelector("parsererror")) throw invalid();
    return document;
  }
  const tags = (root, name) => Array.from(root.getElementsByTagNameNS("*", name));
  const [book, links, strings] = await Promise.all([
    xml("xl/workbook.xml"),
    xml("xl/_rels/workbook.xml.rels"),
    entries.has("xl/sharedStrings.xml") ? xml("xl/sharedStrings.xml") : void 0
  ]);
  const sheet = tags(book, "sheet")[0];
  const reference = sheet?.getAttribute("r:id") ?? sheet?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
  const target = tags(links, "Relationship").find((item) => item.getAttribute("Id") === reference)?.getAttribute("Target");
  if (!target) throw invalid();
  const text = (cell) => tags(cell, "t").map((item) => item.textContent).join("");
  const shared = strings ? tags(strings, "si").map(text) : [];
  const view = await xml(target.startsWith("/") ? target.slice(1) : "xl/" + target);
  return tags(view, "row").map((row) => {
    const values = [];
    for (const cell of tags(row, "c")) {
      const letters = cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0];
      if (!letters) continue;
      const column = [...letters].reduce((value2, letter) => value2 * 26 + letter.charCodeAt(0) - 64, 0) - 1;
      const raw = tags(cell, "v")[0]?.textContent ?? "";
      const kind = cell.getAttribute("t");
      const value = tags(cell, "f").length ? "#\u516C\u5F0F" : kind === "s" ? shared[Number(raw)] ?? "" : kind === "inlineStr" ? text(cell) : raw;
      values[column] = value.replace(/[\r\n\t]+/g, " ");
    }
    return values.join("	");
  }).join("\n");
}
export {
  readOpeningXlsx as readWorkbook
};
