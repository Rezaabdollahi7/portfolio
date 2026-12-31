// Renders filenames safely in both LTR and RTL so extensions like ".txt" or
// ".pdf" stay anchored to the end of the name instead of flipping visually
// (e.g. "رزومه.pdf" stays "رزومه.pdf", never "pdf.رزومه").
const EXT_RE = /^(.+?)(\.[a-z0-9]{1,8})$/i;

const BidiFileName = ({ name }) => {
  if (typeof name !== "string") return name;
  const match = EXT_RE.exec(name);
  if (!match) return <bdi>{name}</bdi>;
  const [, stem, ext] = match;
  return (
    <bdi className="bidi-filename">
      <bdi>{stem}</bdi>
      <span dir="ltr" className="bidi-ext">
        {ext}
      </span>
    </bdi>
  );
};

export default BidiFileName;
