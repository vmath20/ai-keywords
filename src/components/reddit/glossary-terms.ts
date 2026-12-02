export type GlossarySection = { heading: string; body: string[] };

export type GlossaryTerm = {
  slug: string;
  name: string;
  category: "SEO" | "AEO" | "Marketing" | "Reddit";
  question: string;
  definition: string;
  sections: GlossarySection[];
  related: string[];
};

export const glossaryTerms: GlossaryTerm[] = [
  {
    slug: "search-engine-optimization",
    name: "Search engine optimization",
    category: "SEO",
    question: "What is search engine optimization?",
    definition: "Search engine optimization is the work of making a page understandable and worth showing in unpaid search results.",
    sections: [
      {
        heading: "What it actually covers",
        body: [
          "It includes the words on the page, the title, the links pointing in, and whether a crawler can read the page at all. A higher rank is the hoped-for result, not something a checklist can promise.",
          "People shorten it to SEO. The job is still the same: match a real query with a page that answers it.",
        ],
      },
      {
        heading: "What it does not include",
        body: [
          "Paid ads are a separate channel. So is stuffing a page with a phrase until it reads badly. Search engines have been discounting that for years, and a person can tell immediately.",
        ],
      },
    ],
    related: ["keyword", "organic-search", "on-page-seo"],
  },
  {
    slug: "keyword",
    name: "Keyword",
    category: "SEO",
    question: "What is a keyword?",
    definition: "A keyword is the word or phrase a person types when they are looking for something.",
    sections: [
      {
        heading: "A query, not a trophy",
        body: [
          "The useful question is what the person wants, not how many times a tool says the phrase is searched. A keyword with no clear task behind it is just a string of words.",
          "On Reddit the same idea shows up as the way someone asks. “Best way to track habits” and “habit tracker recommendations” are two keywords for one problem.",
        ],
      },
      {
        heading: "How to use one",
        body: [
          "Use the phrase in the title and the first answer when it is the thing the page is about. Repeating it in every sentence does not make the page more relevant. It makes the page harder to read.",
        ],
      },
    ],
    related: ["search-intent", "long-tail-keyword", "social-listening"],
  },
  {
    slug: "search-intent",
    name: "Search intent",
    category: "SEO",
    question: "What is search intent?",
    definition: "Search intent is why a person typed a query: to learn, to compare, to buy, or to find a specific place.",
    sections: [
      {
        heading: "The same words can mean different jobs",
        body: [
          "“Reddit Ninja” from someone who already knows the name is a navigation search. “Find people asking for a product on Reddit” is a research search. A page written for one will disappoint the other.",
          "Look at the results page. If it is full of definitions, the intent is to learn. If it is full of product pages, the intent is to choose.",
        ],
      },
      {
        heading: "Why a reply depends on it",
        body: [
          "A Reddit thread has intent too. Someone asking for a recommendation wants a direct answer. Someone venting does not want a product dropped into the comments.",
        ],
      },
    ],
    related: ["keyword", "serp", "conversion"],
  },
  {
    slug: "organic-search",
    name: "Organic search",
    category: "SEO",
    question: "What is organic search?",
    definition: "Organic search is the unpaid part of a search results page: the links a search engine chose, not the ads someone bought.",
    sections: [
      {
        heading: "Unpaid does not mean free of work",
        body: [
          "You do not pay per click. You do spend time making a page that deserves to be listed. That work can sit there and keep bringing people in, which is the reason teams care about it.",
          "An ad can sit above the organic links and look similar. The label is the difference. Do not describe ad traffic as organic.",
        ],
      },
    ],
    related: ["serp", "search-engine-optimization", "zero-click-search"],
  },
  {
    slug: "serp",
    name: "SERP",
    category: "SEO",
    question: "What is a SERP?",
    definition: "A SERP is a search engine results page: everything a person sees after they submit a query.",
    sections: [
      {
        heading: "More than ten blue links",
        body: [
          "A results page can include ads, a map, a featured snippet, an AI overview, videos, and the ordinary links. The shape changes by query. “What is a subreddit” and “plumber near me” do not get the same page.",
          "SERP is just the short name. When someone says “the SERP for that keyword,” they mean the page you should look at before you write.",
        ],
      },
    ],
    related: ["organic-search", "featured-snippet", "ai-overview"],
  },
  {
    slug: "backlink",
    name: "Backlink",
    category: "SEO",
    question: "What is a backlink?",
    definition: "A backlink is a link from someone else’s page to yours.",
    sections: [
      {
        heading: "A link is a reference",
        body: [
          "Search engines treat some of those links as a sign that another site found the page worth citing. A link from a relevant page matters more than a pile of links from pages nobody reads.",
          "Buying links, or hiding them, is a known way to get a site discounted. A mention of your product in a useful article, with a normal link, is the ordinary kind.",
        ],
      },
      {
        heading: "It is not a score",
        body: [
          "Tools invent their own scores for how strong a site’s links are. Those numbers are the tool’s model. They are not a number Google publishes, and they are not something to invent for a report.",
        ],
      },
    ],
    related: ["search-engine-optimization", "citation", "on-page-seo"],
  },
  {
    slug: "long-tail-keyword",
    name: "Long-tail keyword",
    category: "SEO",
    question: "What is a long-tail keyword?",
    definition: "A long-tail keyword is a specific phrase, usually several words, that fewer people search and that states the task more clearly.",
    sections: [
      {
        heading: "Specific beats broad",
        body: [
          "“Shoes” is a head term. “Waterproof walking shoes for wet commutes” is long-tail. The second one tells you who is asking and what would count as an answer.",
          "A product page, a glossary entry, or a Reddit reply can win the specific phrase even when it has no chance at the one-word query.",
        ],
      },
    ],
    related: ["keyword", "search-intent", "answer-engine-optimization"],
  },
  {
    slug: "featured-snippet",
    name: "Featured snippet",
    category: "SEO",
    question: "What is a featured snippet?",
    definition: "A featured snippet is a short answer a search engine lifts onto the results page, above the ordinary links.",
    sections: [
      {
        heading: "It answers the query in place",
        body: [
          "The snippet is usually a definition, a list, or a short set of steps taken from one page. The source page is linked, but many people never click through because the answer is already visible.",
          "You do not apply for a snippet. A clear answer near the top of a page, written as a direct response to the question, is what tends to get picked.",
        ],
      },
    ],
    related: ["serp", "zero-click-search", "answer-engine-optimization"],
  },
  {
    slug: "on-page-seo",
    name: "On-page SEO",
    category: "SEO",
    question: "What is on-page SEO?",
    definition: "On-page SEO is the part of search optimization you do on the page itself: the title, the headings, the words, and the links.",
    sections: [
      {
        heading: "The page has to say what it is",
        body: [
          "A person and a crawler both need a title that matches the question, a heading that repeats the subject in plain language, and a first paragraph that answers it. Internal links help a reader reach the next useful page.",
          "Off-page work, such as other sites linking to you, sits outside this. On-page work is what you can fix by editing.",
        ],
      },
    ],
    related: ["title-tag", "meta-description", "search-engine-optimization"],
  },
  {
    slug: "title-tag",
    name: "Title tag",
    category: "SEO",
    question: "What is a title tag?",
    definition: "A title tag is the title of a page in the HTML, and it is often the blue link a search result shows.",
    sections: [
      {
        heading: "Write it for the click",
        body: [
          "Put the subject first. Keep it short enough to read in a list. A title that promises something the page does not deliver gets the click and then the bounce.",
          "Search engines sometimes rewrite the title they show. That is a reason to make the on-page heading agree with the title, not a reason to stuff extra phrases into it.",
        ],
      },
    ],
    related: ["meta-description", "on-page-seo", "serp"],
  },
  {
    slug: "meta-description",
    name: "Meta description",
    category: "SEO",
    question: "What is a meta description?",
    definition: "A meta description is the short summary in a page’s HTML that a search result may show under the title.",
    sections: [
      {
        heading: "A blurb, not a ranking lever",
        body: [
          "It tells a person whether the page is the one they wanted. It does not, by itself, decide where the page ranks. Search engines also rewrite it when they think another sentence from the page fits the query better.",
          "One or two plain sentences are enough. Describe what the page answers. Leave the slogans out.",
        ],
      },
    ],
    related: ["title-tag", "serp", "on-page-seo"],
  },
  {
    slug: "answer-engine-optimization",
    name: "Answer engine optimization",
    category: "AEO",
    question: "What is answer engine optimization?",
    definition: "Answer engine optimization is the work of making a page easy for an answer engine to quote when someone asks a question.",
    sections: [
      {
        heading: "The answer has to be liftable",
        body: [
          "An answer engine wants a direct response it can show or read aloud. A definition in the first sentences, a heading that matches the question, and a page that stays on that one subject give it something to lift.",
          "People abbreviate it AEO. It overlaps with ordinary SEO. The difference is the destination: a generated answer, not only a blue link.",
        ],
      },
      {
        heading: "Being quoted is not being endorsed",
        body: [
          "A model can quote a page and still get the surrounding claim wrong. Write the sentence so it stays true even if it is pulled out on its own.",
        ],
      },
    ],
    related: ["generative-engine-optimization", "citation", "featured-snippet"],
  },
  {
    slug: "generative-engine-optimization",
    name: "Generative engine optimization",
    category: "AEO",
    question: "What is generative engine optimization?",
    definition: "Generative engine optimization is the work of being named, and cited, inside answers that a generative model writes.",
    sections: [
      {
        heading: "How it differs from AEO",
        body: [
          "People use the two names for overlapping work. AEO stresses being the answer. GEO, the short name, stresses being a source the generated answer points to.",
          "The practical work is the same kind of page: a clear claim, a source a model can fetch, and language other credible pages already use for the same idea.",
        ],
      },
      {
        heading: "You cannot force a mention",
        body: [
          "A model mentions what its sources support. Padding a page with “as an AI” phrasing or repeating a brand name does not create a citation. A page other people already link to is a stronger source.",
        ],
      },
    ],
    related: ["answer-engine-optimization", "citation", "large-language-model"],
  },
  {
    slug: "citation",
    name: "Citation",
    category: "AEO",
    question: "What is a citation?",
    definition: "A citation is a named source attached to a claim, so a reader can see where the claim came from.",
    sections: [
      {
        heading: "In search and in generated answers",
        body: [
          "On a results page, a citation can be the link under a snippet. In a generated answer, it is the source the product shows next to a sentence. Both are the same idea: this sentence is supposed to come from that page.",
          "A citation is not a backlink you control, and it is not proof the model read you carefully. Check the sentence it attached your name to.",
        ],
      },
    ],
    related: ["answer-engine-optimization", "backlink", "generative-engine-optimization"],
  },
  {
    slug: "ai-overview",
    name: "AI overview",
    category: "AEO",
    question: "What is an AI overview?",
    definition: "An AI overview is a generated summary some search pages place above the ordinary list of links.",
    sections: [
      {
        heading: "It sits where the click used to start",
        body: [
          "The overview tries to answer the query before a person picks a result. It may cite a few pages under the summary. Those citations are the new version of “page one” for some queries.",
          "Not every query gets one. Queries with a stable, factual answer are more likely to. Queries that depend on taste or a fresh argument often still show a normal list.",
        ],
      },
    ],
    related: ["serp", "zero-click-search", "citation"],
  },
  {
    slug: "zero-click-search",
    name: "Zero-click search",
    category: "AEO",
    question: "What is a zero-click search?",
    definition: "A zero-click search is a query the person finishes on the results page, because the answer is already there.",
    sections: [
      {
        heading: "The visit never happens",
        body: [
          "A snippet, a map, a calculator, or an AI overview can settle the question. The pages underneath still informed the answer, but their analytics show no visit.",
          "That is a reason to write the answer clearly enough to be quoted, and a reason not to judge a page only by clicks. Being the source of the answer is a result, even when the click does not come.",
        ],
      },
    ],
    related: ["featured-snippet", "ai-overview", "organic-search"],
  },
  {
    slug: "large-language-model",
    name: "Large language model",
    category: "AEO",
    question: "What is a large language model?",
    definition: "A large language model is a model that generates text by continuing patterns it learned from a very large amount of writing.",
    sections: [
      {
        heading: "Fluent is not the same as sourced",
        body: [
          "The model produces a likely next sentence. When the underlying sources agree, the sentence is often right. When they do not, it can state a false detail in the same tone.",
          "Answer engines put a model in front of search. The page you publish is one of the sources it may use. Write sentences that stay true if they are repeated alone.",
        ],
      },
    ],
    related: ["generative-engine-optimization", "ai-overview", "citation"],
  },
  {
    slug: "content-marketing",
    name: "Content marketing",
    category: "Marketing",
    question: "What is content marketing?",
    definition: "Content marketing is publishing something useful so the people you want can find you through that piece, instead of through an ad alone.",
    sections: [
      {
        heading: "Useful has to be specific",
        body: [
          "A definition, a comparison, or a short guide counts when it answers a question those people already ask. A page that only says the product is great is an ad with a headline.",
          "The piece should lead somewhere honest: another page, a signup, or simply a clearer understanding. Hide the next step and the piece is a dead end. Lead with the pitch and people leave.",
        ],
      },
    ],
    related: ["community-marketing", "landing-page", "search-engine-optimization"],
  },
  {
    slug: "community-marketing",
    name: "Community marketing",
    category: "Marketing",
    question: "What is community marketing?",
    definition: "Community marketing is showing up in a community where your buyers already talk, and being useful there under that community’s rules.",
    sections: [
      {
        heading: "The room comes first",
        body: [
          "A subreddit, a forum, or a chat already has a subject and a tolerance for promotion. A reply that answers the question can mention a product when the product is the answer. A reply that would make sense under any product name is an ad.",
          "Reddit Ninja is built for this: find the thread, read the room, and draft a reply a person can paste. It does not post for you.",
        ],
      },
    ],
    related: ["subreddit", "social-listening", "reddiquette"],
  },
  {
    slug: "social-listening",
    name: "Social listening",
    category: "Marketing",
    question: "What is social listening?",
    definition: "Social listening is reading what people already say in public about a problem, a brand, or a phrase.",
    sections: [
      {
        heading: "Listen before you answer",
        body: [
          "A keyword check is a simple form of it. You watch a brand, a competitor, or a phrase, and you read the latest public posts. The point is to see the conversation, not to collect places to drop the same message.",
          "A mention is not a lead. Open the thread. Reply only when someone is asking for the thing you do.",
        ],
      },
    ],
    related: ["keyword", "community-marketing", "thread"],
  },
  {
    slug: "call-to-action",
    name: "Call to action",
    category: "Marketing",
    question: "What is a call to action?",
    definition: "A call to action is the specific next step you ask a person to take.",
    sections: [
      {
        heading: "One step, named plainly",
        body: [
          "“Start with your domain” is a call to action. “Learn more” is a weaker one, because it does not say what happens next. Put the step where the person has already understood why it is worth taking.",
          "On Reddit, a link or a “check out our product” line is often against the rules or the tone of the thread. The useful version is a sentence that answers the question, with the product named only if it belongs there.",
        ],
      },
    ],
    related: ["conversion", "landing-page", "positioning"],
  },
  {
    slug: "conversion",
    name: "Conversion",
    category: "Marketing",
    question: "What is a conversion?",
    definition: "A conversion is the action you decided counts: a signup, a purchase, a reply, or whatever you named in advance.",
    sections: [
      {
        heading: "Define it or the number is meaningless",
        body: [
          "A visit is not a conversion unless you said it was. A pageview, a click, and a paid account are three different events. Reporting them under one word hides which one moved.",
          "A Reddit upvote is not a conversion. Neither is a keyword mention. They are signs that a conversation exists. The conversion, if you want one, is whatever you ask the person to do afterward.",
        ],
      },
    ],
    related: ["call-to-action", "landing-page", "search-intent"],
  },
  {
    slug: "positioning",
    name: "Positioning",
    category: "Marketing",
    question: "What is positioning?",
    definition: "Positioning is the specific place you claim next to the alternatives a buyer already knows.",
    sections: [
      {
        heading: "It is a comparison you can say in one sentence",
        body: [
          "“Find the Reddit threads where people are already asking for what you do” is a position. “The best growth platform” is not, because every product can say it and none of them have to be it.",
          "Good positioning names the person, the problem, and the difference. If you remove the product name and the sentence still fits a competitor, it is not done.",
        ],
      },
    ],
    related: ["buyer-persona", "content-marketing", "call-to-action"],
  },
  {
    slug: "buyer-persona",
    name: "Buyer persona",
    category: "Marketing",
    question: "What is a buyer persona?",
    definition: "A buyer persona is a short sketch of a kind of buyer, used so a team writes to a person instead of to “everyone.”",
    sections: [
      {
        heading: "A reminder, not a character",
        body: [
          "The useful parts are the job they are trying to finish, the words they use, and what would make them ignore you. A fictional name and a stock photo do not add that.",
          "On Reddit you can skip the sketch and read the thread. The person has already described the problem in their own words. Match those words.",
        ],
      },
    ],
    related: ["positioning", "search-intent", "community-marketing"],
  },
  {
    slug: "landing-page",
    name: "Landing page",
    category: "Marketing",
    question: "What is a landing page?",
    definition: "A landing page is a page built for one visit and one next step.",
    sections: [
      {
        heading: "One promise, then the step",
        body: [
          "Someone arrives from a search, an ad, or a link. The page should repeat the promise that got them there and ask for one action. A full site navigation and three competing offers make them pick nothing.",
          "The headline has to match the query or the ad. If the link said “find Reddit threads” and the page opens with a different product, the visit was wasted.",
        ],
      },
    ],
    related: ["call-to-action", "conversion", "title-tag"],
  },
  {
    slug: "subreddit",
    name: "Subreddit",
    category: "Reddit",
    question: "What is a subreddit?",
    definition: "A subreddit is a Reddit community with its own topic, name, and rules.",
    sections: [
      {
        heading: "The name is the address",
        body: [
          "r/habits and r/startups are different rooms. A post that fits one can break the rules of the other. The rules are written by that community’s moderators, and they decide whether a reply is welcome.",
          "A list of relevant subreddits is a reading list. It is not permission to post the same message in each of them.",
        ],
      },
    ],
    related: ["thread", "moderator", "reddiquette"],
  },
  {
    slug: "thread",
    name: "Thread",
    category: "Reddit",
    question: "What is a thread?",
    definition: "A thread is a Reddit post together with the comments people leave under it.",
    sections: [
      {
        heading: "Read the whole thing",
        body: [
          "The title is the question. The post is the detail. The comments are where the useful answers, and the rules of the room, usually show up. A reply that ignores a comment already giving the answer looks like it was pasted.",
          "Reddit Ninja drafts a reply for a specific thread. The draft is for you to paste. The product does not post it.",
        ],
      },
    ],
    related: ["comment", "original-poster", "subreddit"],
  },
  {
    slug: "upvote",
    name: "Upvote",
    category: "Reddit",
    question: "What is an upvote?",
    definition: "An upvote is a vote that a post or comment was worth showing to more people.",
    sections: [
      {
        heading: "A vote, not a purchase",
        body: [
          "People upvote things they agree with, things they found funny, and things they want others to see. The count is public. It is not a sign that anyone will buy, and it is not a number you should invent when a tool cannot see it.",
          "A down vote does the opposite: it asks Reddit to show that post or comment less. Both are the community’s sorting, not your metric.",
        ],
      },
    ],
    related: ["karma", "comment", "thread"],
  },
  {
    slug: "karma",
    name: "Karma",
    category: "Reddit",
    question: "What is karma?",
    definition: "Karma is the score Reddit shows on an account from the votes that account’s posts and comments have received.",
    sections: [
      {
        heading: "A reputation number, loosely",
        body: [
          "Some subreddits require a minimum before you can post, to slow down brand-new accounts. The number is not a measure of expertise, and it is not a measure of whether a product fits a thread.",
          "Chasing karma with generic comments is obvious to the people reading them. A specific answer in the right thread is worth more than the score beside your name.",
        ],
      },
    ],
    related: ["upvote", "reddiquette", "subreddit"],
  },
  {
    slug: "moderator",
    name: "Moderator",
    category: "Reddit",
    question: "What is a moderator?",
    definition: "A moderator is a person who applies a subreddit’s rules: removing posts, banning accounts, and setting what the community allows.",
    sections: [
      {
        heading: "The rules are theirs to enforce",
        body: [
          "Moderators are volunteers in most communities. They do not work for the products being discussed. A rule against promotion, links, or surveys is theirs, and a cleverer version of a banned reply is still a banned reply.",
          "If a draft would break the rule, the right outcome is to stay quiet. Do not try to slip it past the wording.",
        ],
      },
    ],
    related: ["subreddit", "flair", "reddiquette"],
  },
  {
    slug: "flair",
    name: "Flair",
    category: "Reddit",
    question: "What is flair?",
    definition: "Flair is a label a subreddit attaches to a post or an account, such as a topic, a role, or a question type.",
    sections: [
      {
        heading: "Read it before you reply",
        body: [
          "A post flaired “Help” is asking for an answer. A post flaired “Show and tell” is not asking you to sell. Some communities require a flair before a post is visible, and the wrong one gets the post removed.",
          "User flair can mark a moderator, a founder, or a role the community invented. It is context. It is not proof.",
        ],
      },
    ],
    related: ["subreddit", "thread", "moderator"],
  },
  {
    slug: "ama",
    name: "AMA",
    category: "Reddit",
    question: "What is an AMA?",
    definition: "An AMA, short for ask me anything, is a thread where a person answers questions from everyone else in the comments.",
    sections: [
      {
        heading: "The host is the point",
        body: [
          "People come to question a specific person. A comment that promotes a product instead of asking or answering is out of place, and moderators remove those quickly.",
          "If you are the host, say who you are and what you will not answer. If you are not, ask one clear question. Do not use the thread as a launch post.",
        ],
      },
    ],
    related: ["thread", "original-poster", "moderator"],
  },
  {
    slug: "crosspost",
    name: "Crosspost",
    category: "Reddit",
    question: "What is a crosspost?",
    definition: "A crosspost is a Reddit post shared onward into another subreddit, with a link back to the original.",
    sections: [
      {
        heading: "Many communities do not want it",
        body: [
          "Some subreddits allow a crosspost when the topic fits. Others ban it, because it is an easy way to dump the same post into a dozen rooms. Read the rules before you share one.",
          "A crosspost is still the original conversation. Replying on the copy and ignoring the original splits the thread for no reason.",
        ],
      },
    ],
    related: ["subreddit", "thread", "reddiquette"],
  },
  {
    slug: "reddiquette",
    name: "Reddiquette",
    category: "Reddit",
    question: "What is reddiquette?",
    definition: "Reddiquette is Reddit’s informal set of manners, on top of the rules each subreddit writes for itself.",
    sections: [
      {
        heading: "The short version",
        body: [
          "Remember the human. Read before you reply. Don’t post the same thing everywhere. Don’t pretend to be a customer. Vote for what adds to the conversation, not for what helps your product.",
          "A subreddit’s own rules win when they are stricter. Reddiquette is the baseline people assume you already know.",
        ],
      },
    ],
    related: ["subreddit", "comment", "moderator"],
  },
  {
    slug: "original-poster",
    name: "Original poster",
    category: "Reddit",
    question: "What is an original poster?",
    definition: "The original poster, often called the OP, is the person who started the thread.",
    sections: [
      {
        heading: "Answer them, not the crowd",
        body: [
          "The OP asked the question. Later comments may wander. A useful reply speaks to what the OP asked, uses a detail from their post, and stops. Addressing “you all” is how a reply starts to sound like a pitch.",
          "If the OP has already said a suggestion will not work, do not repeat it with your product attached.",
        ],
      },
    ],
    related: ["thread", "comment", "ama"],
  },
  {
    slug: "comment",
    name: "Comment",
    category: "Reddit",
    question: "What is a comment?",
    definition: "A comment is a reply inside a thread, either under the post or under another comment.",
    sections: [
      {
        heading: "Where the conversation actually is",
        body: [
          "Many threads are decided in the comments. A short, specific comment that answers the person above it fits. A comment that restates a homepage, adds a link, and greets the room does not.",
          "Match the length of the comments around it. Two sentences in a terse subreddit. A short story where everyone else is writing short stories. The draft is still yours to paste.",
        ],
      },
    ],
    related: ["thread", "upvote", "original-poster"],
  },
];

export function glossaryTerm(slug: string) {
  return glossaryTerms.find((term) => term.slug === slug) ?? null;
}
