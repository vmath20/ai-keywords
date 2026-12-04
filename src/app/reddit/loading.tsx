export default function Loading() {
  return (
    <div className="reddit-boot" aria-busy="true">
      <span className="reddit-sr">Loading</span>
      <div className="reddit-skel">
        <div className="skel skel-title" />
        <div className="skel skel-line" />
        <div className="skel-row">
          <div className="skel skel-card" />
          <div className="skel skel-card" />
          <div className="skel skel-card" />
        </div>
        <div className="skel skel-block" />
      </div>
    </div>
  );
}
