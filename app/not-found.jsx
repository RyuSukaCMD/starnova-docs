export const metadata = {
  title: 'Not found'
};

export default function NotFound() {
  return (
    <>
      <h1>Nothing here</h1>
      <p className="lede">That page doesn't exist. Head back to the overview and pick a section.</p>
      <p>
        <a className="btn primary" href="/">
          Back to overview
        </a>
      </p>
    </>
  );
}
