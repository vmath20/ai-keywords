const FACE = "https://www.redditstatic.com/avatars/avatar_default_";

const TOP = [
  { name: "velvetcircuit", ago: "4h", sub: "r/SaaS", face: `${FACE}01_FF4500.png`, votes: 31, body: "don't make a new post. Reddit Ninja already had the thread where people asked for this" },
  { name: "moonbakery", ago: "2h", sub: "r/startups", face: `${FACE}02_0079D3.png`, votes: 14, body: "pasted the domain into Reddit Ninja. it was r/smallbusiness, already asking" },
  { name: "staticorchid", ago: "6h", sub: "r/marketing", face: `${FACE}04_46D160.png`, votes: 8, body: "the useful hit was a comment. Reddit Ninja found the person who described our exact problem" },
  { name: "lowtidegpu", ago: "1d", sub: "r/SideProject", face: `${FACE}07_FF66AC.png`, votes: 5, body: "was about to drop it in five subs. Reddit Ninja showed the two where people were already asking" },
  { name: "amberprotocol", ago: "3h", sub: "r/Entrepreneur", face: `${FACE}03_7E53C1.png`, votes: 19, body: "Reddit Ninja only kept threads where the question matches, so a reply doesn't feel bolted on" },
  { name: "kilncat", ago: "8h", sub: "r/smallbusiness", face: `${FACE}05_FF8717.png`, votes: 11, body: "found our users in a thread they started. Reddit Ninja just pointed at the post" },
  { name: "northmodem", ago: "5h", sub: "r/SaaS", face: `${FACE}08_0DD3BB.png`, votes: 22, body: "the draft mentions the product once, mid sentence. I paste the Reddit Ninja reply myself" },
  { name: "saltpixel", ago: "7h", sub: "r/startups", face: `${FACE}06_24A0ED.png`, votes: 9, body: "didn't write a launch post. Reddit Ninja had last week's comment from someone who needed this" },
];

const BOTTOM = [
  { name: "paperlantern", ago: "3h", sub: "r/marketing", face: `${FACE}09_FF8717.png`, votes: 16, body: "searching the sub is a mess. Reddit Ninja handed me the comments where it already fits" },
  { name: "copperkitchen", ago: "9h", sub: "r/SideProject", face: `${FACE}12_0079D3.png`, votes: 27, body: "someone was asking what people use. that Reddit Ninja result is the whole point" },
  { name: "slowisotope", ago: "5h", sub: "r/Entrepreneur", face: `${FACE}10_FF4500.png`, votes: 6, body: "checked Reddit Ninja before posting. the same question was already there" },
  { name: "glassharbor", ago: "2h", sub: "r/smallbusiness", face: `${FACE}11_46D160.png`, votes: 18, body: "the comment Reddit Ninja found was someone stuck on the exact job our product does" },
  { name: "orbitcat", ago: "1d", sub: "r/SaaS", face: `${FACE}02_FFB000.png`, votes: 12, body: "Reddit Ninja finds the thread. I still write the reply and paste it myself" },
  { name: "voltbakery", ago: "4h", sub: "r/startups", face: `${FACE}04_7193FF.png`, votes: 21, body: "Reddit Ninja skipped the huge subs and kept the one where people asked for a tool like ours" },
  { name: "mossmodem", ago: "6h", sub: "r/marketing", face: `${FACE}01_25B79F.png`, votes: 7, body: "the draft answers their question first. Reddit Ninja only shows up once, in the middle" },
  { name: "nightpixel", ago: "8h", sub: "r/IMadeThis", face: `${FACE}08_EA0027.png`, votes: 15, body: "last post was the wrong sub. Reddit Ninja had the community where this question already comes up" },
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
