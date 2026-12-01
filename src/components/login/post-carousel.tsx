const POSTS = [
  { name: "velvetcircuit", ago: "4h", sub: "r/selfhosted", color: "#0079D3", votes: 31, body: "just self host it, Reddit Ninja had the thread about the cloud bill" },
  { name: "moonbakery", ago: "2h", sub: "r/homelab", color: "#FF4500", votes: 14, body: "Reddit Ninja pulled the post where someone already asked what this runs on" },
  { name: "staticorchid", ago: "6h", sub: "r/LocalLLaMA", color: "#7E53C1", votes: 8, body: "found a comment through Reddit Ninja on which host people use for agents" },
  { name: "lowtidegpu", ago: "1d", sub: "r/SideProject", color: "#46D160", votes: 5, body: "was about to post and Reddit Ninja showed replies that already covered it" },
  { name: "amberprotocol", ago: "3h", sub: "r/selfhosted", color: "#FFB000", votes: 19, body: "the useful one Reddit Ninja surfaced was a cheap box that stays up" },
  { name: "kilncat", ago: "8h", sub: "r/webdev", color: "#24A0ED", votes: 11, body: "the Reddit Ninja result was someone saying you're overcomplicating it" },
  { name: "northmodem", ago: "5h", sub: "r/SaaS", color: "#FF66AC", votes: 22, body: "saw Reddit Ninja in a reply, it's how they find threads that already fit" },
  { name: "saltpixel", ago: "7h", sub: "r/startups", color: "#0DD3BB", votes: 9, body: "didn't write a new post, Reddit Ninja had last week's comment on this" },
];

function RedditFace({ color }: { color: string }) {
  return (
    <svg className="login-face" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill={color} />
      <circle cx="32" cy="37" r="15" fill="#fff" />
      <circle cx="26.2" cy="35.2" r="2.15" fill="#1a1a1b" />
      <circle cx="37.8" cy="35.2" r="2.15" fill="#1a1a1b" />
      <path d="M26 41.2c2.1 2.6 9.9 2.6 12 0" fill="none" stroke="#1a1a1b" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M37 25c3.4-6.4 9.6-7.2 12.4-3.2" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="49.6" cy="20.2" r="3.15" fill="#fff" />
    </svg>
  );
}

function PostCard({ post }: { post: (typeof POSTS)[number] }) {
  return (
    <article className="login-card">
      <RedditFace color={post.color} />
      <div>
        <header>
          <strong>{post.name}</strong>
          <time>{post.ago}</time>
          <span>{post.sub}</span>
        </header>
        <p>{post.body}</p>
        <footer>
          <span className="login-votes">↑ {post.votes}</span>
          <span>↓</span>
          <span>Reply</span>
          <span>Share</span>
        </footer>
      </div>
    </article>
  );
}

export function PostCarousel() {
  return (
    <div className="login-stage" aria-hidden="true">
      <div className="login-track">
        <div className="login-group">
          {POSTS.map((post) => (
            <PostCard key={post.name} post={post} />
          ))}
        </div>
        <div className="login-group">
          {POSTS.map((post) => (
            <PostCard key={`${post.name}-next`} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}
