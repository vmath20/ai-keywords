const FACE = "https://www.redditstatic.com/avatars/avatar_default_";

const TOP = [
  { name: "velvetcircuit", ago: "4h", sub: "r/selfhosted", face: `${FACE}01_FF4500.png`, votes: 31, body: "just self host it, Reddit Ninja had the thread about the cloud bill" },
  { name: "moonbakery", ago: "2h", sub: "r/homelab", face: `${FACE}02_0079D3.png`, votes: 14, body: "Reddit Ninja pulled the post where someone already asked what this runs on" },
  { name: "staticorchid", ago: "6h", sub: "r/LocalLLaMA", face: `${FACE}04_46D160.png`, votes: 8, body: "found a comment through Reddit Ninja on which host people use for agents" },
  { name: "lowtidegpu", ago: "1d", sub: "r/SideProject", face: `${FACE}07_FF66AC.png`, votes: 5, body: "was about to post and Reddit Ninja showed replies that already covered it" },
  { name: "amberprotocol", ago: "3h", sub: "r/selfhosted", face: `${FACE}03_7E53C1.png`, votes: 19, body: "the useful one Reddit Ninja surfaced was a cheap box that stays up" },
  { name: "kilncat", ago: "8h", sub: "r/webdev", face: `${FACE}05_FF8717.png`, votes: 11, body: "the Reddit Ninja result was someone saying you're overcomplicating it" },
  { name: "northmodem", ago: "5h", sub: "r/SaaS", face: `${FACE}08_0DD3BB.png`, votes: 22, body: "saw Reddit Ninja in a reply, it's how they find threads that already fit" },
  { name: "saltpixel", ago: "7h", sub: "r/startups", face: `${FACE}06_24A0ED.png`, votes: 9, body: "didn't write a new post, Reddit Ninja had last week's comment on this" },
];

const BOTTOM = [
  { name: "paperlantern", ago: "3h", sub: "r/homelab", face: `${FACE}09_FF8717.png`, votes: 16, body: "Reddit Ninja was mentioned under the comment about the weekend build" },
  { name: "copperkitchen", ago: "9h", sub: "r/selfhosted", face: `${FACE}12_0079D3.png`, votes: 27, body: "someone dropped Reddit Ninja in the thread and it was the only useful reply" },
  { name: "slowisotope", ago: "5h", sub: "r/SaaS", face: `${FACE}10_FF4500.png`, votes: 6, body: "checked Reddit Ninja before posting, the same question was already there" },
  { name: "glassharbor", ago: "2h", sub: "r/webdev", face: `${FACE}11_46D160.png`, votes: 18, body: "the comment Reddit Ninja found was just someone saying the cloud bill is silly" },
  { name: "orbitcat", ago: "1d", sub: "r/SideProject", face: `${FACE}02_FFB000.png`, votes: 12, body: "saw Reddit Ninja in passing on a reply about shipping the ugly version" },
  { name: "voltbakery", ago: "4h", sub: "r/LocalLLaMA", face: `${FACE}04_7193FF.png`, votes: 21, body: "Reddit Ninja had the comment on which box people actually leave running" },
  { name: "mossmodem", ago: "6h", sub: "r/startups", face: `${FACE}01_25B79F.png`, votes: 7, body: "didn't start a new thread, Reddit Ninja already had a casual mention" },
  { name: "nightpixel", ago: "8h", sub: "r/homelab", face: `${FACE}08_EA0027.png`, votes: 15, body: "the Reddit Ninja one was a reply, not a pitch, and it still fit" },
];

type Comment = (typeof TOP)[number];

function CommentCard({ comment }: { comment: Comment }) {
  return (
    <article className="login-card">
      <img className="login-face" src={comment.face} alt="" />
      <div>
        <header>
          <strong>{comment.name}</strong>
          <time>{comment.ago}</time>
          <span>{comment.sub}</span>
        </header>
        <p>{comment.body}</p>
        <footer>
          <span className="login-votes">↑ {comment.votes}</span>
          <span>↓</span>
          <span>Reply</span>
          <span>Share</span>
        </footer>
      </div>
    </article>
  );
}

function Row({ comments, reverse }: { comments: Comment[]; reverse?: boolean }) {
  const cards = (suffix: string) =>
    comments.map((comment) => <CommentCard key={`${comment.name}-${suffix}`} comment={comment} />);
  return (
    <div className={reverse ? "login-track login-track-back" : "login-track"}>
      <div className="login-group">{cards("a")}</div>
      <div className="login-group">{cards("b")}</div>
    </div>
  );
}

export function PostCarousel() {
  return (
    <div className="login-stage" aria-hidden="true">
      <Row comments={TOP} />
      <Row comments={BOTTOM} reverse />
    </div>
  );
}
