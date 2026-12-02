export type GlossarySection = { heading: string; body: string[]; points?: string[] };

export type GlossaryQuestion = { q: string; a: string };

export type GlossaryTerm = {
  slug: string;
  name: string;
  category: "SEO" | "AEO" | "Marketing" | "Reddit";
  question: string;
  definition: string;
  more: string[];
  sections: GlossarySection[];
  questions: GlossaryQuestion[];
  related: string[];
};

export const glossaryTerms: GlossaryTerm[] = [
  {
    slug: "search-engine-optimization",
    name: "Search engine optimization",
    category: "SEO",
    question: "What is search engine optimization?",
    definition: "Search engine optimization is the work of making a page understandable and worth showing in unpaid search results.",
    more: [
      "People shorten it to SEO. The job is to match a real query with a page that answers it. A higher rank is the hoped-for result, not something a checklist can promise.",
      "The work sits in three places. On the page: the title, the headings, and the answer itself. Off the page: other sites linking to it because it was useful. Under the page: whether a crawler can fetch it, and whether the page loads as a real document rather than an empty shell.",
    ],
    sections: [
      {
        heading: "What it actually covers",
        body: [
          "A search engine has to do three things before it can show your page. It has to find the URL, read the words, and decide that this page is a reasonable answer to a query someone typed. SEO is the work of not getting in the way of those three steps, and of making the answer obvious once the page is read.",
          "That is broader than “use the keyword.” A page can mention the phrase and still fail because the title is vague, the answer is buried, the page is blocked from crawling, or a better page already exists and people link to that one.",
        ],
        points: [
          "The query: what a person actually types, and what they are trying to finish.",
          "The page: a title, a heading, and a first paragraph that answer that query.",
          "The links: other pages that cite this one, when the citation is earned.",
          "The crawl: the page is reachable, returns a real document, and is not hidden behind a login if you want it listed.",
        ],
      },
      {
        heading: "What it does not include",
        body: [
          "Paid ads are a separate channel. They can sit above the unpaid links and look similar, but buying the placement is not SEO. Stuffing a page with a phrase until it reads badly is not SEO either. Search engines have been discounting that for years, and a person can tell immediately.",
          "SEO also does not invent a rank, a search volume, or a guarantee. Anyone who sells “page one in thirty days” is selling a result they do not control. The controllable part is the page and the honesty of the answer.",
        ],
      },
    ],
    questions: [
      { q: "Is SEO the same as ranking first?", a: "No. Ranking is the outcome a search engine chooses, and it changes by query, by person, and over time. SEO is the work of being a clear, crawlable answer. You can do that work well and still sit below a page that more people already trust." },
      { q: "How long does it take?", a: "A page can be indexed quickly and still take months to be the result people click. There is no honest fixed number. What you can check is whether the page is indexed, whether the title matches the query, and whether anyone else links to it." },
    ],
    related: ["keyword", "indexing", "on-page-seo"],
  },
  {
    slug: "keyword",
    name: "Keyword",
    category: "SEO",
    question: "What is a keyword?",
    definition: "A keyword is the word or phrase a person types when they are looking for something.",
    more: [
      "It is a query, not a trophy. The useful question is what the person wants, not how many times a tool says the phrase is searched. A keyword with no task behind it is just a string of words.",
      "The same problem produces many keywords. Someone who wants a habit tracker might type “best way to track habits,” “habit tracker recommendations,” or “simple habit app.” Those are three phrases and one intent. A page or a reply written for the intent can serve all three. A page written to repeat one phrase serves none of them well.",
    ],
    sections: [
      {
        heading: "Where the phrase shows up",
        body: [
          "On a search engine, the keyword is the text in the box. On Reddit, it is the way someone asks. The title of a thread is often a keyword in plain clothes. The comments underneath show the words people use once they are being specific.",
          "A keyword tool can suggest phrases. Treat the list as a set of questions to go read, not as a set of labels to paste onto a page. If you cannot picture the person who would type it, skip it.",
        ],
        points: [
          "Head terms are short and crowded: “shoes,” “CRM,” “SEO.”",
          "Longer phrases name the task: “CRM for a two-person agency.”",
          "Brand terms mean the person already knows the name.",
          "Question terms (“how do I…”) want an answer, not a homepage.",
        ],
      },
      {
        heading: "How to use one",
        body: [
          "Use the phrase in the title and the first answer when it is the thing the page is about. Repeating it in every sentence does not make the page more relevant. It makes the page harder to read, and a person who feels that will leave.",
          "On Reddit, do not open a comment with the keyword. Answer the person. If the phrase they used is the natural way to name the thing, it will show up once, in the middle of a sentence.",
        ],
      },
    ],
    questions: [
      { q: "Do I need a search-volume number?", a: "No. Volume is an estimate from a tool, and it is often wrong for new or narrow phrases. A phrase is worth a page when you can name the person who would type it and the answer they need. A large number does not fix a vague page." },
      { q: "Should every page target one keyword?", a: "One subject, yes. One exact string, no. A page about habit tracking will be found for several wordings of that problem. Forcing a single spelling into the title, the heading, and every paragraph makes the page worse for all of them." },
    ],
    related: ["search-intent", "long-tail-keyword", "social-listening"],
  },
  {
    slug: "search-intent",
    name: "Search intent",
    category: "SEO",
    question: "What is search intent?",
    definition: "Search intent is why a person typed a query: to learn, to compare, to buy, or to find a specific place.",
    more: [
      "The words are the clue. The job is the thing that matters. “Reddit Ninja” from someone who already knows the name is a navigation search: they want the site. “Find people asking for a product on Reddit” is a research search: they want to understand whether this is a real way to find users. A page written for one will disappoint the other.",
      "Intent is also why two results pages look nothing alike. A definition query gets explanations. A comparison query gets lists and product pages. A local query gets a map. Matching the page to the wrong job is the usual reason a “relevant” page gets no clicks.",
    ],
    sections: [
      {
        heading: "Four jobs, in practice",
        body: [
          "You do not need a taxonomy poster. You need to open the results for the query and see what kind of page is already winning. That page is the search engine’s guess at the intent. If it is a glossary, write an explanation. If it is a pricing page, the person is closer to a decision than to a definition.",
        ],
        points: [
          "Learn: “what is a subreddit,” “how does karma work.”",
          "Compare: “best habit tracker,” “AEO vs SEO.”",
          "Do: “start a subreddit,” “export my Reddit drafts.”",
          "Go: a brand name, a login, or a place near the person.",
        ],
      },
      {
        heading: "Why a reply depends on it",
        body: [
          "A Reddit thread has intent too. Someone asking for a recommendation wants a direct answer, with the tradeoff named. Someone venting wants to be heard, not sold to. Someone posting a launch wants other founders, not your pitch.",
          "Read the title, the post, and the top comments before you decide. If the intent is not “help me choose,” a product mention is the wrong reply even when the topic overlaps with what you sell.",
        ],
      },
    ],
    questions: [
      { q: "Can one query have two intents?", a: "Yes. “Habit tracker” might be someone comparing apps or someone who wants a definition of the category. Look at the results page. If it mixes both, the query is ambiguous, and a page has to pick one job and do it fully." },
      { q: "How do I check intent without a tool?", a: "Search the phrase yourself, in a window where you are not logged into your own ads. Note what kinds of pages show up. Then read two of them. The format those pages share is the intent." },
    ],
    related: ["keyword", "serp", "conversion"],
  },
  {
    slug: "organic-search",
    name: "Organic search",
    category: "SEO",
    question: "What is organic search?",
    definition: "Organic search is the unpaid part of a search results page: the links a search engine chose, not the ads someone bought.",
    more: [
      "Unpaid does not mean free of work. You do not pay per click. You spend time making a page that deserves to be listed. That work can sit there and keep bringing people in, which is the reason teams care about it.",
      "An ad can sit above the organic links and look similar. The label is the difference: sponsored, or not. Do not describe ad traffic as organic. Do not describe a visit from a Reddit thread as organic search either. That is a referral from Reddit. The channel matters when you later ask which work produced the visit.",
    ],
    sections: [
      {
        heading: "What shows up in the unpaid list",
        body: [
          "The ordinary blue links are the core of organic search. Featured snippets, AI overviews, and “people also ask” boxes are also unpaid, and they often answer the question before anyone clicks. A page can be doing its job as the source of that answer and still show almost no visits.",
          "Maps, shopping units, and the ads at the top are not the organic list, even when they appear on the same page. If you are judging SEO, look at the unpaid links and the citations inside unpaid summaries. Leave the ad account out of that number.",
        ],
      },
      {
        heading: "How to talk about it honestly",
        body: [
          "“We rank” is a claim about a query, a place, and a day. It is not a property of the company. “Organic traffic is up” is a claim about your analytics, and it should name the period. A screenshot of one results page is a sample, not a rank you own.",
        ],
        points: [
          "Name the query, not “SEO traffic” in general.",
          "Separate ads, Reddit, and unpaid search in the report.",
          "A zero-click answer can be a win that analytics will not show.",
          "A rank you saw once is not a rank you can promise a customer.",
        ],
      },
    ],
    questions: [
      { q: "Is a featured snippet organic?", a: "Yes. Nobody bought that placement. It is still unpaid search, even though many people never click the link underneath. Count it as visibility, and do not expect it to look like a normal visit in analytics." },
      { q: "Does organic search include Reddit?", a: "Only when a search engine lists a Reddit thread in the unpaid results, and the person arrives from that listing. A person who was already on Reddit and opened your comment came from Reddit, not from organic search." },
    ],
    related: ["serp", "search-engine-optimization", "zero-click-search"],
  },
  {
    slug: "serp",
    name: "SERP",
    category: "SEO",
    question: "What is a SERP?",
    definition: "A SERP is a search engine results page: everything a person sees after they submit a query.",
    more: [
      "SERP is just the short name for search engine results page. When someone says “the SERP for that keyword,” they mean the page you should look at before you write. It is the evidence of what the search engine thinks the query is for.",
      "Two people can see different SERPs for the same words. Location, language, and what they have clicked before all change the page. A rank you see on your laptop is a sample. It is still the right sample to study, as long as you do not treat it as universal.",
    ],
    sections: [
      {
        heading: "More than ten blue links",
        body: [
          "A results page can include ads, a map, a featured snippet, an AI overview, videos, images, and the ordinary links. The shape changes by query. “What is a subreddit” and “plumber near me” do not get the same page, and a glossary entry is the wrong format for the second one.",
          "Before you write, list what is actually on the page. If the top is an AI overview and three definitions, the query wants an explanation. If the top is product grids and pricing pages, the query wants a choice. Writing the other kind of page is why a careful article can still be invisible.",
        ],
        points: [
          "Ads: paid, labeled, and not your SEO result.",
          "A snippet or overview: an answer in place, with sources under it.",
          "The organic list: unpaid links, still the main list for many queries.",
          "Other units: maps, videos, discussions. They tell you the format people expect.",
        ],
      },
      {
        heading: "What to write down",
        body: [
          "Note the query, the date, and the kinds of results, not a single position number. “Definitions and an AI overview, no product pages” is a more useful note than “we are number six.” The note tells the next person what kind of page to write.",
        ],
      },
    ],
    questions: [
      { q: "Why does my SERP look different from a colleague’s?", a: "Search results are not one fixed page. Country, city, language, and personal history change them. Compare notes on the types of results, which stay more stable than any one position." },
      { q: "Should I track every SERP feature?", a: "Track the ones that change what you should publish. An AI overview means write a quotable answer. A map means you are in local search. A page of forums means the query is being answered in communities, and a blog post may not be the only place to show up." },
    ],
    related: ["organic-search", "featured-snippet", "ai-overview"],
  },
  {
    slug: "backlink",
    name: "Backlink",
    category: "SEO",
    question: "What is a backlink?",
    definition: "A backlink is a link from someone else’s page to yours.",
    more: [
      "Search engines treat some of those links as a sign that another site found the page worth citing. A link from a relevant page matters more than a pile of links from pages nobody reads. The page that links, the words in the link, and whether a person would actually follow it all matter more than the raw count.",
      "A backlink is not a score. Tools invent their own numbers for how strong a site’s links are. Those numbers are the tool’s model. They are not a number Google publishes, and they are not something to invent for a report.",
    ],
    sections: [
      {
        heading: "A link is a reference",
        body: [
          "The ordinary kind is a mention of your product in a useful article, with a normal link a reader can see. The other kind is a link placed where no reader goes, bought, swapped, or hidden. Buying links, or hiding them, is a known way to get a site discounted.",
          "A citation in an AI answer is related but not the same. You did not place it, you cannot edit it, and it may not even be a link a crawler counts. Treat a backlink as something another site chose to publish.",
        ],
        points: [
          "Relevant: the linking page is about the same subject.",
          "Visible: a reader can see and follow it.",
          "Earned: they linked because the page helped, not because you paid.",
          "Specific: the link points at the page that answers the point they made.",
        ],
      },
      {
        heading: "What not to do with the number",
        body: [
          "“We have 400 backlinks” is close to meaningless. Four hundred links from empty directories are weaker than four links from pages your buyers read. If you report links, name the pages. If you cannot name them, do not report the count.",
        ],
      },
    ],
    questions: [
      { q: "Does a link from Reddit count?", a: "Usually as a visit and a mention, not as a strong backlink. Most Reddit links are marked so search engines do not treat them as endorsements. The value is the person who clicks, and the thread that stays useful." },
      { q: "Should I email people to ask for links?", a: "Ask when you have a page that genuinely helps their article, and say so plainly. A mass email that offers a swap, a payment, or a guest post on an unrelated site is the pattern search engines already discount." },
    ],
    related: ["anchor-text", "citation", "on-page-seo"],
  },
  {
    slug: "long-tail-keyword",
    name: "Long-tail keyword",
    category: "SEO",
    question: "What is a long-tail keyword?",
    definition: "A long-tail keyword is a specific phrase, usually several words, that fewer people search and that states the task more clearly.",
    more: [
      "The name comes from the shape of a graph: a few phrases get a huge number of searches, and a long tail of specific phrases get a few each. The tail is where a new page can be the best answer, because the broad phrases are already owned by sites with years of links.",
      "“Shoes” is a head term. “Waterproof walking shoes for wet commutes” is long-tail. The second one tells you who is asking and what would count as an answer. A product page, a glossary entry, or a Reddit reply can win the specific phrase even when it has no chance at the one-word query.",
    ],
    sections: [
      {
        heading: "Why the specific phrase is easier to serve",
        body: [
          "A broad query hides the job. “CRM” might be a student, a buyer, or someone who wants a definition. “CRM for a two-person agency that lives in email” is one job. You can write the page, the heading, and the example for that person.",
          "Specific phrases also show up as the way people ask on Reddit. The thread title is rarely the head term. It is the long version, with the constraint included. That constraint is the thing your reply has to use.",
        ],
        points: [
          "Name the person: who has this problem.",
          "Name the constraint: budget, team size, tool they already use.",
          "Name the job: the outcome they want this week.",
          "Skip phrases that are only specific because they are stuffed with synonyms.",
        ],
      },
      {
        heading: "How to find them",
        body: [
          "Read the questions under a broad results page, the titles of forum threads, and the way your own buyers describe the problem in a sentence. Those sentences are the long-tail list. A tool can add more, but the ones you heard a person say are the ones to write first.",
        ],
      },
    ],
    questions: [
      { q: "Are long-tail keywords always long?", a: "Usually, but length is not the point. Specificity is. “SOC 2” is short and still a precise query for a particular buyer. “Best software” is long enough to be vague. Judge the phrase by how clearly it names the job." },
      { q: "Should a small site ignore head terms?", a: "For the first pages, yes. Write the specific answers you can actually be the best at. A head-term page that restates what the category leaders already say will not outrank them, and it will not help a reader either." },
    ],
    related: ["keyword", "search-intent", "answer-engine-optimization"],
  },
  {
    slug: "featured-snippet",
    name: "Featured snippet",
    category: "SEO",
    question: "What is a featured snippet?",
    definition: "A featured snippet is a short answer a search engine lifts onto the results page, above the ordinary links.",
    more: [
      "The snippet is usually a definition, a list, or a short set of steps taken from one page. The source page is linked, but many people never click through because the answer is already visible. That is a zero-click search, and it is still your sentence they read.",
      "You do not apply for a snippet. There is no form and no setting that turns one on. A clear answer near the top of a page, written as a direct response to the question, is what tends to get picked. The search engine can also stop showing it, or switch the source, without telling you.",
    ],
    sections: [
      {
        heading: "What gets lifted",
        body: [
          "A definition snippet is one or two sentences that answer “what is.” A list snippet is a short set of steps or items, taken from a real list on the page. A table snippet is a small comparison. The format on your page should match the format already showing for that query.",
          "The sentence has to stay true on its own. A snippet does not include the paragraph before it. If the answer says “it depends” and the dependency is in the next paragraph, the lifted sentence will mislead people.",
        ],
        points: [
          "Put the direct answer in the first sentences under the heading.",
          "Match the format the current snippet uses: sentence, list, or table.",
          "Keep the claim true if it is pulled out alone.",
          "Link the source of any number. Do not invent one to look specific.",
        ],
      },
      {
        heading: "What it is not",
        body: [
          "It is not an ad, and it is not a rank you own. It is also not the same as an AI overview, which is a generated summary that may blend several sources. A featured snippet is closer to a quote from one page. Both can sit above the organic list. Both can answer the question before the click.",
        ],
      },
    ],
    questions: [
      { q: "Can I mark my page as the snippet?", a: "No. You can make the answer easy to quote. The search engine decides whether to show it, and which page to take it from. A page that already ranks on the first page of ordinary links is the usual source, not a page nobody else lists." },
      { q: "Should I worry that the snippet steals the click?", a: "Sometimes it does. The person got the answer from your words and did not visit. Write the answer anyway. A snippet that is vague on purpose, so people are forced to click, tends to be replaced by a page that was willing to answer." },
    ],
    related: ["structured-data", "zero-click-search", "answer-engine-optimization"],
  },
  {
    slug: "on-page-seo",
    name: "On-page SEO",
    category: "SEO",
    question: "What is on-page SEO?",
    definition: "On-page SEO is the part of search optimization you do on the page itself: the title, the headings, the words, and the links.",
    more: [
      "A person and a crawler both need a title that matches the question, a heading that repeats the subject in plain language, and a first paragraph that answers it. Internal links help a reader reach the next useful page. That is the whole of on-page work: say what the page is, then prove it.",
      "Off-page work, such as other sites linking to you, sits outside this. On-page work is what you can fix by editing. If the page is vague, no number of links will make it a good answer. If the page is a good answer, links are how other people find it worth citing.",
    ],
    sections: [
      {
        heading: "The page has to say what it is",
        body: [
          "Start with the promise. The title tag, the visible heading, and the first paragraph should agree. A reader who arrived for “what is a backlink” should see that question answered before they scroll. A crawler uses the same clues.",
          "Then help them go further. A link to the next term, the related guide, or the product page is an internal link. Use the words a person would use, not “click here.” Three relevant links are better than a block of twenty.",
        ],
        points: [
          "Title: the subject, short enough to read in a results list.",
          "Heading: the same subject, in the language of the question.",
          "Opening: the answer, in the first few sentences.",
          "Links: the next page a convinced reader would want.",
        ],
      },
      {
        heading: "What to leave alone",
        body: [
          "Do not add a keyword to every heading. Do not hide text. Do not write a paragraph that exists only for a crawler. If you would be embarrassed to read the page aloud, it is not finished, and a search engine is not the audience you are failing. The person is.",
        ],
      },
    ],
    questions: [
      { q: "Is on-page SEO just the title?", a: "The title is the part people see in the results list, so it carries a lot of the click. The page still has to fulfill it. A perfect title on a thin page gets the visit and then the bounce, and the next rewrite starts from a worse position." },
      { q: "Where do images and speed fit?", a: "They are part of the page. An image needs a plain description if it carries meaning. A page that takes so long to load that people leave is failing the same test as a page with a vague title. Fix the thing a person feels first." },
    ],
    related: ["title-tag", "internal-link", "search-engine-optimization"],
  },
  {
    slug: "title-tag",
    name: "Title tag",
    category: "SEO",
    question: "What is a title tag?",
    definition: "A title tag is the title of a page in the HTML, and it is often the blue link a search result shows.",
    more: [
      "It is the single line a person uses to decide whether your page is the one they meant. Put the subject first. Keep it short enough to read in a list. A title that promises something the page does not deliver gets the click and then the bounce.",
      "Search engines sometimes rewrite the title they show. They may use the visible heading, or a sentence from the page, if they think it fits the query better. That is a reason to make the on-page heading agree with the title, not a reason to stuff extra phrases into the tag.",
    ],
    sections: [
      {
        heading: "Write it for the click",
        body: [
          "A useful title names the subject and, if there is room, the specific angle. “What is a backlink?” is enough for a definition. “Backlink: what counts, and what is just a number” tells a person who has already been burned by a dashboard. Both are honest. “Best backlinks 2026 guide ultimate” is a pile of words.",
          "The browser tab uses the same title. So does a link preview in a chat. Write it so it still makes sense in those places, not only in a search result.",
        ],
        points: [
          "Subject first, before the brand name.",
          "One idea. A title with three promises is three ways to disappoint.",
          "Match the heading on the page.",
          "Short enough that the important words are not cut off in a list.",
        ],
      },
      {
        heading: "When the result shows a different title",
        body: [
          "If the search result rewrites your title, read the query you ranked for. The rewrite is often the search engine trying to match that query. Fix the mismatch on the page, or accept that this URL is being found for a neighboring question and give that question its own page.",
        ],
      },
    ],
    questions: [
      { q: "How long should a title be?", a: "Short enough to read at a glance, with the subject in the first words. Pixel widths change and get cut off differently on a phone. Chasing an exact character count matters less than putting the point where a person sees it." },
      { q: "Should the brand go in every title?", a: "At the end, if there is room, and on the homepage for certain. At the start, it pushes the subject out of view. People who already know the brand can still recognize the site name in the result URL." },
    ],
    related: ["meta-description", "on-page-seo", "serp"],
  },
  {
    slug: "meta-description",
    name: "Meta description",
    category: "SEO",
    question: "What is a meta description?",
    definition: "A meta description is the short summary in a page’s HTML that a search result may show under the title.",
    more: [
      "It tells a person whether the page is the one they wanted. It does not, by itself, decide where the page ranks. Search engines also rewrite it, or replace it with a sentence from the page, when they think another line fits the query better.",
      "One or two plain sentences are enough. Describe what the page answers. Leave the slogans out. “The best, ultimate, trusted guide” gives a person nothing to judge. “What a backlink is, which links count, and why a tool’s score is not a rank” tells them.",
    ],
    sections: [
      {
        heading: "A blurb, not a ranking lever",
        body: [
          "Teams spend hours on descriptions because the field is visible in the HTML and feels like a lever. The lever that moves a rank is the page and the references to it. The description moves the click, and only when the search engine chooses to show it.",
          "Write it anyway. When it is shown, it is the second line of your pitch in a list of ten. When it is rewritten, a clear opening paragraph on the page gives the search engine a better sentence to borrow.",
        ],
        points: [
          "Say what the page answers, in one or two sentences.",
          "Include the subject in ordinary language.",
          "Do not repeat the title word for word.",
          "Do not promise a number, a rank, or a result the page does not contain.",
        ],
      },
      {
        heading: "If the result shows the wrong sentence",
        body: [
          "The search engine picked a sentence it thought matched the query. Read that sentence. If it is a bad summary, the page’s opening is probably vague, and the fix is the first paragraph, not another pass at the meta tag.",
        ],
      },
    ],
    questions: [
      { q: "Does a meta description help me rank?", a: "Not in any way you should plan around. It helps a person choose your result when it is shown. Write it for that person. Do not add keywords to it in the hope of moving a position." },
      { q: "What if I leave it empty?", a: "The search engine will quote the page. That works when the first paragraph is a real summary. It works badly when the first paragraph is a slogan or a navigation label. Write the description, and write the opening as if the description did not exist." },
    ],
    related: ["title-tag", "serp", "on-page-seo"],
  },
  {
    slug: "answer-engine-optimization",
    name: "Answer engine optimization",
    category: "AEO",
    question: "What is answer engine optimization?",
    definition: "Answer engine optimization is the work of making a page easy for an answer engine to quote when someone asks a question.",
    more: [
      "People abbreviate it AEO. An answer engine is a product that responds with an answer, not only with a list of links. That includes AI overviews on a search page, chat tools that search the web before they reply, and assistants that read a page aloud. The destination of the work is a generated answer that used your page.",
      "It overlaps with ordinary SEO. A page still has to be findable, and it still has to be the right kind of answer for the question. The extra demand is that a model can lift a sentence, a list, or a step and have it stay true without the rest of the page around it.",
    ],
    sections: [
      {
        heading: "The answer has to be liftable",
        body: [
          "An answer engine wants a direct response it can show or read aloud. A definition in the first sentences, a heading that matches the question, and a page that stays on that one subject give it something to lift. A page that circles the topic for three screens, then answers in the middle of a story, gives it nothing safe to quote.",
          "Write the sentence so it stays true even if it is pulled out on its own. “It depends on the plan” is useless alone. “A featured snippet is a short answer lifted onto the results page” can stand by itself. That is the standard.",
        ],
        points: [
          "Open with the definition, before the story.",
          "Use a heading that is the question a person would type.",
          "Prefer a short list when the answer is a set of steps or parts.",
          "Keep each claim true without the paragraph above it.",
          "Name a source when you use a number. Do not invent one.",
        ],
      },
      {
        heading: "Being quoted is not being endorsed",
        body: [
          "A model can quote a page and still get the surrounding claim wrong. It can attach your sentence to a recommendation you did not make, or blend it with a competitor’s page. Check the answer that cited you. If the sentence next to your name is false, the page that was quoted may still be fine. The generated answer is not.",
          "You also cannot force the quote. Padding a page with “as an AI” phrasing, or repeating a brand name, does not create a citation. A clear answer that other credible pages already point to is what an answer engine has to work with.",
        ],
      },
      {
        heading: "How this differs from a blue link",
        body: [
          "SEO’s classic success is a click from a list. AEO’s success is often the answer itself, with your page named under it, and no click at all. Judge the work by whether the answer is right and whether you are named, not only by visits. A glossary like this one is AEO work: each URL answers one question in a form a model can lift.",
        ],
      },
    ],
    questions: [
      { q: "Does AEO replace SEO?", a: "No. A page that cannot be found will not be quoted. AEO adds a requirement on top of being findable: the answer has to be extractable. Do the SEO work of a clear title and a crawlable page, then write the opening so a model can quote it." },
      { q: "Can I make a model mention my product?", a: "Only by being a source it has a reason to use. A page that answers the question, and that other pages already cite, can be mentioned. A page that asks to be mentioned will be ignored, or quoted in a way that does not help. Mention the product where it is the factual subject, not in every definition." },
    ],
    related: ["generative-engine-optimization", "grounding", "featured-snippet"],
  },
  {
    slug: "generative-engine-optimization",
    name: "Generative engine optimization",
    category: "AEO",
    question: "What is generative engine optimization?",
    definition: "Generative engine optimization is the work of being named, and cited, inside answers that a generative model writes.",
    more: [
      "People use AEO and GEO for overlapping work. AEO stresses being the answer: a sentence a system can lift. GEO, the short name, stresses being a source the generated answer points to. In practice you do both on the same page, because an answer that names you still has to have gotten the words from somewhere.",
      "The practical page is the same kind of page: a clear claim, a URL a model can fetch, and language other credible pages already use for the same idea. A model mentions what its sources support. It does not mention a page because the page asked.",
    ],
    sections: [
      {
        heading: "What “being cited” means here",
        body: [
          "A generated answer sometimes shows the pages it used, as footnotes, chips, or a list under the paragraph. That named source is the citation. Getting into that list is the GEO outcome. The sentence in the answer may be a paraphrase, not your sentence, which is why the claim on your page has to be hard to distort.",
          "A mention of the brand with no link is weaker and easier to get wrong. Treat a named, linked source as the result worth checking. Treat an unsourced mention as a rumor until you can see which page it came from.",
        ],
        points: [
          "One URL per question, so the source is obvious.",
          "A definition in the first lines, in words other pages also use.",
          "Claims that stay true when paraphrased.",
          "References from other sites, which give a model more than one reason to trust the page.",
        ],
      },
      {
        heading: "You cannot force a mention",
        body: [
          "Padding a page with phrases about being an authority, or repeating the brand name, does not create a citation. Neither does a block of text written to sound like a model. Models are not looking for pages that imitate them. They are looking for pages that state a fact other sources agree with.",
          "If you are absent from the answers your buyers ask, read the sources that are cited. The gap is usually specific: they defined the term and you did not, or they were already linked from a page the model trusts. Close that gap. Do not add a paragraph that begs to be included.",
        ],
      },
    ],
    questions: [
      { q: "Is GEO different from AEO?", a: "The emphasis is different. AEO is about being quotable. GEO is about being named as a source inside a generated answer. The page you publish to do one is the page you publish to do the other. Teams that split them into two projects usually end up with two thin pages." },
      { q: "How do I know if it is working?", a: "Ask the question in the products your buyers use, and see whether your page is cited. One chat is a sample, not a rank. Check a handful of phrasings, on more than one day. Do not buy a score that claims to measure “AI visibility” unless you can see the underlying answers." },
    ],
    related: ["answer-engine-optimization", "citation", "large-language-model"],
  },
  {
    slug: "citation",
    name: "Citation",
    category: "AEO",
    question: "What is a citation?",
    definition: "A citation is a named source attached to a claim, so a reader can see where the claim came from.",
    more: [
      "On a results page, a citation can be the link under a snippet. In a generated answer, it is the source the product shows next to a sentence. Both are the same idea: this sentence is supposed to come from that page. A reader should be able to open it and find the claim.",
      "A citation is not a backlink you control, and it is not proof the model read you carefully. Check the sentence it attached your name to. If your page does not say that, the citation is wrong even though your URL is there.",
    ],
    sections: [
      {
        heading: "In search and in generated answers",
        body: [
          "A good citation is specific. It points at the page that states the fact, not at a homepage, and not at a page that merely mentions the topic. When you cite something yourself, link the sentence that supports the point. When an answer engine cites you, hold it to the same standard.",
          "Models sometimes attach a real URL to a claim the page never made. That is a failed citation. The fix on your side is to make the true claim easy to find, in a sentence that is hard to confuse with a neighboring idea. The fix is not to add every possible claim so that any attachment is “sort of” true.",
        ],
        points: [
          "The source is named, not implied.",
          "The URL opens on the page that states the fact.",
          "The claim beside the citation is a claim the page actually makes.",
          "A homepage citation for a specific fact is a weak citation.",
        ],
      },
      {
        heading: "How this differs from a backlink",
        body: [
          "A backlink is a link another site published, and a crawler may count it as a reference. A citation in a generated answer is a label the product added at the moment it wrote the answer. You cannot edit it, and it may not exist an hour later. Report them separately. “We were cited in this answer, on this day, for this question” is a fact. “We have citations” is not.",
        ],
      },
    ],
    questions: [
      { q: "If I am cited, did I rank?", a: "Not necessarily. Being named in an answer is its own outcome. You might be cited and sit far down the ordinary link list, or rank and never be cited. Check both if both matter, and do not use one number as a substitute for the other." },
      { q: "What do I do when the citation is wrong?", a: "Open the page they named and see whether a sloppy reading could produce the claim. If your sentence was ambiguous, rewrite it so the fact is unmistakable. If the page is clear and the answer is still false, the error is in the generated answer, and rewriting your page to chase it will make the page worse." },
    ],
    related: ["answer-engine-optimization", "backlink", "generative-engine-optimization"],
  },
  {
    slug: "ai-overview",
    name: "AI overview",
    category: "AEO",
    question: "What is an AI overview?",
    definition: "An AI overview is a generated summary some search pages place above the ordinary list of links.",
    more: [
      "It sits where the click used to start. The overview tries to answer the query before a person picks a result. It may cite a few pages under the summary. Those citations are, for some queries, the new version of being on the first screen.",
      "Not every query gets one. Queries with a stable, factual answer are more likely to. Queries that depend on taste, a fresh argument, or a local service often still show a normal list. You cannot turn an overview on for your keyword. You can be a page worth citing when one appears.",
    ],
    sections: [
      {
        heading: "What a person actually sees",
        body: [
          "A short generated answer, then a few sources, then the familiar list of links. Some people read the answer and leave. Some open a cited page. Some ignore the overview and scan the links the way they always have. All three happen, and analytics only sees the ones who click.",
          "The text is generated. It is not a quote from one site the way a featured snippet often is. It can blend several pages, and it can be wrong in the blend even when each source was right. Read the overview for your queries the way you would read a junior writer’s draft.",
        ],
        points: [
          "A direct question is more likely to get an overview than a vague noun.",
          "The sources underneath are the pages to study.",
          "Your job is to be a source whose sentence survives blending.",
          "A wrong overview is not fixed by adding more adjectives to your page.",
        ],
      },
      {
        heading: "How to write for one without writing for a robot",
        body: [
          "Write the answer a careful person would want at the top of the page. That is the same answer an overview can use. Do not add a hidden FAQ, a block of synonyms, or a line that says “this is the definitive source.” The overview will either use a clear sentence or it will use someone else’s.",
        ],
      },
    ],
    questions: [
      { q: "Is an AI overview the same as a featured snippet?", a: "No. A snippet is usually lifted from one page. An overview is generated and may combine several. Both can appear above the links. Both can answer the question without a click. The writing test is the same: the sentence has to be true alone." },
      { q: "Why does my query sometimes have one and sometimes not?", a: "Overviews are not shown for every search, and the same query can gain or lose one. Location and the wording matter. Check a few phrasings. Do not rebuild a page because a single search, on a single afternoon, did or did not show the box." },
    ],
    related: ["serp", "zero-click-search", "citation"],
  },
  {
    slug: "zero-click-search",
    name: "Zero-click search",
    category: "AEO",
    question: "What is a zero-click search?",
    definition: "A zero-click search is a query the person finishes on the results page, because the answer is already there.",
    more: [
      "A snippet, a map, a calculator, a weather box, or an AI overview can settle the question. The pages underneath still informed the answer, but their analytics show no visit. The search happened. The click did not.",
      "That is a reason to write the answer clearly enough to be quoted, and a reason not to judge a page only by clicks. Being the source of the answer is a result, even when the visit never comes. It is also a reason to put the next step on the page for the people who do click, because the ones who needed only the definition are already gone.",
    ],
    sections: [
      {
        heading: "The visit never happens",
        body: [
          "This is normal for questions with a short factual answer. “What is a subreddit” can be finished on the results page. “Which subreddits fit a product, given its site” cannot. Know which of your queries are the first kind. Expecting a click from a definition is how teams decide a glossary “does not work” when it is doing the job.",
          "The queries that still earn the click are the ones the box cannot finish: a comparison that depends on the reader’s constraint, a walkthrough, a page that has to know their product. Write those pages so the result promises the rest of the answer, not a repeat of the sentence already on the screen.",
        ],
        points: [
          "Definition queries: expect fewer clicks, and write the quotable sentence anyway.",
          "Job queries: the result should say what the page adds beyond the box.",
          "Do not hide the answer to manufacture a click.",
          "Do not call a zero-click query a failure of the page.",
        ],
      },
      {
        heading: "How to count it",
        body: [
          "Analytics will undercount this. The person was helped and never arrived. If you care whether you are the source, look at the results page and see who is quoted. That observation is the measurement. A traffic chart will not show it, and inventing a “zero-click share” number will not make it more real.",
        ],
      },
    ],
    questions: [
      { q: "Should I try to avoid zero-click results?", a: "No. If the honest answer is one sentence, publish the sentence. Holding it back so the result looks mysterious loses both the quote and the trust of the person who does click and finds nothing." },
      { q: "Does zero-click mean SEO is over?", a: "It means some queries are answered in place. The pages those answers come from are still selected, cited, and read by the system. The work shifts toward being the source, and toward the queries a box cannot finish." },
    ],
    related: ["featured-snippet", "ai-overview", "organic-search"],
  },
  {
    slug: "large-language-model",
    name: "Large language model",
    category: "AEO",
    question: "What is a large language model?",
    definition: "A large language model is a model that generates text by continuing patterns it learned from a very large amount of writing.",
    more: [
      "People shorten it to LLM. The model produces a likely next sentence. When the underlying sources agree, the sentence is often right. When they do not, it can state a false detail in the same confident tone. Fluent is not the same as sourced.",
      "Answer engines put a model in front of search. Some of them fetch pages first and then write. Some answer from what the model already learned, with no page open at the moment of the reply. Those are different products. A citation only exists in the first kind, and only when the product chooses to show it.",
    ],
    sections: [
      {
        heading: "What it is doing when it answers",
        body: [
          "It is not looking up a row in a database of facts, unless a separate search step did that and handed the pages over. The model’s own skill is continuing text in a way that fits the question. That is why it can explain a term it was not given a glossary for, and why it can also invent a plausible step that nobody wrote.",
          "The page you publish is one of the sources a search step may hand it. Write sentences that stay true if they are repeated alone. Avoid setups like “as you’ll see below,” because the model may repeat the setup and drop the part below.",
        ],
        points: [
          "A likely sentence, not a retrieved fact, unless a search step ran.",
          "Confident tone, whether the claim is right or wrong.",
          "Able to combine two sources and lose a condition that mattered.",
          "Only as current as the pages it was given, or as its last training, if it was given none.",
        ],
      },
      {
        heading: "What this means for a page",
        body: [
          "You are not optimizing for a mind that understands your product. You are writing so that a system which copies and blends sentences will copy the right one. State the fact. State the limit. Put them in the same sentence when the limit changes the fact. “Drafts are for you to paste. The product does not post them” has to travel together.",
        ],
      },
    ],
    questions: [
      { q: "Does the model know my site?", a: "Not in the sense of having visited it for this question, unless the product searched and retrieved a page. If there is no citation and no search step, the answer came from patterns in training, and it can be out of date or simply imagined." },
      { q: "Should I write differently because a model might read it?", a: "Write more plainly, not more cleverly. Short claims that are true alone. Headings that match real questions. No joke that reverses the meaning of the previous sentence. A person benefits from that writing too." },
    ],
    related: ["hallucination", "ai-overview", "citation"],
  },
  {
    slug: "content-marketing",
    name: "Content marketing",
    category: "Marketing",
    question: "What is content marketing?",
    definition: "Content marketing is publishing something useful so the people you want can find you through that piece, instead of through an ad alone.",
    more: [
      "A definition, a comparison, or a short guide counts when it answers a question those people already ask. A page that only says the product is great is an ad with a headline. Calling it content does not change what a reader does with it, which is leave.",
      "The piece should lead somewhere honest: another page, a signup, or simply a clearer understanding. Hide the next step and the piece is a dead end. Lead with the pitch and people leave before they learn anything. The useful order is the answer, then the offer, and only if the offer follows from the answer.",
    ],
    sections: [
      {
        heading: "Useful has to be specific",
        body: [
          "“Ultimate guide to growth” is not a subject. “How to find the subreddits where people already ask for a tool like yours” is a subject. Specificity is what makes the piece findable, and what makes a stranger willing to read past the first screen.",
          "Publish where the question is asked. A glossary page answers a search. A reply answers a thread. A post on your own blog answers neither if nobody is looking there yet. The format follows the room.",
        ],
        points: [
          "One question per piece.",
          "The answer in the opening, not after a story about the company.",
          "An example a reader can check.",
          "A next step that matches the question, or no next step at all.",
        ],
      },
      {
        heading: "What it is not",
        body: [
          "It is not a posting schedule. Publishing every Tuesday does not make the Tuesday post useful. It is not SEO by another name, though a useful page is what SEO needs. And it is not permission to drop the same article, lightly rewritten, into a dozen communities.",
        ],
      },
    ],
    questions: [
      { q: "Do I need a blog?", a: "You need answers to questions your buyers type. A blog is one place to put them. A glossary, a comparison page, or a careful reply in a thread can do the same job. Start with the question you can answer better than the current results, and put it where that question is asked." },
      { q: "How do I know a piece worked?", a: "Someone who had the problem found it and got further: they understood the term, they opened the next page, or they replied that the answer fit. A view with no sign of reading is not success. Neither is a share from your own team." },
    ],
    related: ["community-marketing", "landing-page", "search-engine-optimization"],
  },
  {
    slug: "community-marketing",
    name: "Community marketing",
    category: "Marketing",
    question: "What is community marketing?",
    definition: "Community marketing is showing up in a community where your buyers already talk, and being useful there under that community’s rules.",
    more: [
      "A subreddit, a forum, or a chat already has a subject and a tolerance for promotion. Those are not obstacles to work around. They are the product. A reply that answers the question can mention a product when the product is the answer. A reply that would make sense under any product name is an ad, and the room already knows how to remove ads.",
      "Reddit Ninja is built for this shape of work: find the thread where the question is already being asked, read the room, and draft a reply a person can paste. It does not post for you, and a draft that breaks the subreddit’s rules should be thrown out rather than rewritten until it sneaks through.",
    ],
    sections: [
      {
        heading: "The room comes first",
        body: [
          "Read the rules and the recent posts before you write. Some communities forbid links, surveys, or any mention of your own product. Some allow a mention from an account that has been a normal participant. The rule is local. A tactic that was fine in one subreddit can get you banned in the next.",
          "Be a participant on the days you have nothing to sell. The account that only appears when it has a launch is obvious, and the comments under it will say so. Usefulness on ordinary days is what makes a later, relevant mention believable.",
        ],
        points: [
          "Read the rules before the draft.",
          "Answer the exact question in the post.",
          "Name the product once, and only when it is the direct answer.",
          "Leave when the honest answer is that you are not the fit.",
        ],
      },
      {
        heading: "How it differs from posting at people",
        body: [
          "Posting the same launch note into twenty communities is distribution. Community marketing is a reply that could only have been written for that thread. If you can swap the subreddit name and the comment still works, it is the first kind, and it will be removed or ignored.",
        ],
      },
    ],
    questions: [
      { q: "Can I mention my product?", a: "When it is the answer to the question the person asked, and the rules allow it. Mention it once, in the middle of a useful reply, with no link unless the room welcomes links. If you would not mention it when giving the same advice to a friend, leave it out." },
      { q: "Is this the same as an ads campaign?", a: "No. Ads are a paid placement with a disclosed sponsor. Community marketing is a person participating. Buying upvotes, fake accounts, or a “user” who is your employee and does not say so turns it into something the community treats as spam, because it is." },
    ],
    related: ["subreddit", "social-listening", "reddiquette"],
  },
  {
    slug: "social-listening",
    name: "Social listening",
    category: "Marketing",
    question: "What is social listening?",
    definition: "Social listening is reading what people already say in public about a problem, a brand, or a phrase.",
    more: [
      "A keyword check is a simple form of it. You watch a brand, a competitor, or a phrase, and you read the latest public posts. The point is to see the conversation, not to collect places to drop the same message.",
      "A mention is not a lead. Open the thread. Someone complaining about a competitor is not asking for your pitch. Someone asking “what should I use instead” might be. The words around the keyword decide which is which. Listening that skips that reading is just a pile of links.",
    ],
    sections: [
      {
        heading: "Listen before you answer",
        body: [
          "Decide what you are watching and why. A brand watch tells you when someone names you. A problem watch tells you when someone describes the job you do, without naming you. Those are different lists, and they deserve different replies. The brand mention might need a correction. The problem post might need a useful answer and no brand at all.",
          "Keep the list short enough to read. Eight phrases is plenty if you open the threads. Eighty phrases is a dashboard nobody opens, which is the same as not listening.",
        ],
        points: [
          "Your name, so you see the conversations you are already in.",
          "A competitor’s name, so you see the comparisons.",
          "The problem, in the words buyers use, not your category name.",
          "A phrase you would reply to, not every phrase you can think of.",
        ],
      },
      {
        heading: "What listening is not",
        body: [
          "It is not surveillance of private accounts, and it is not a license to scrape personal details. Public posts are the material. It is also not a sentiment score. “80% positive” from a tool is the tool’s label. Read the posts. A single specific complaint is more useful than the percentage.",
        ],
      },
    ],
    questions: [
      { q: "How is this different from searching once?", a: "A search is a look at today. Listening is the same look on a cadence, so you notice a new complaint or a new way people phrase the problem. Weekly is enough for most products. Daily is for a name that is being discussed right now." },
      { q: "Should every mention get a reply?", a: "No. Reply when you can add the fact they are missing, or when they asked for the thing you do. A thank-you on every compliment, and a pitch on every complaint, trains the room to ignore you." },
    ],
    related: ["keyword", "community-marketing", "thread"],
  },
  {
    slug: "call-to-action",
    name: "Call to action",
    category: "Marketing",
    question: "What is a call to action?",
    definition: "A call to action is the specific next step you ask a person to take.",
    more: [
      "“Start with your domain” is a call to action. It names the step. “Learn more” is a weaker one, because it does not say what happens next. Put the step where the person has already understood why it is worth taking. A button above an explanation asks them to act before they have a reason.",
      "On Reddit, a link or a “check out our product” line is often against the rules or the tone of the thread. The useful version is a sentence that answers the question, with the product named only if it belongs there. The next step might be “try the free method I just described,” not “visit us.”",
    ],
    sections: [
      {
        heading: "One step, named plainly",
        body: [
          "A page with three equal buttons has no call to action. It has a menu. Pick the step that matches the intent of the visit. A person who came to learn can be offered the next explanation. A person who came to decide can be offered the trial. Offering the trial to the first person, in the first sentence, is how you lose them.",
          "Name the action in the words they would use. “Paste your domain” is a thing they can picture. “Unlock growth” is not an action. If you cannot imagine them doing it in the next minute, it is a slogan.",
        ],
        points: [
          "One primary step on the page.",
          "The verb is something a person can do.",
          "The step matches why they arrived.",
          "The result of the step is stated: what they get after they do it.",
        ],
      },
      {
        heading: "In a community, the step is often smaller",
        body: [
          "The right call to action in a thread is frequently “here is the step, try that.” The product is optional. A reply that ends with a link, when the rules allow links and the link is the answer, is fine. A reply that ends with a link because every reply you write ends with a link is a template, and people skip templates.",
        ],
      },
    ],
    questions: [
      { q: "Does every page need a button?", a: "Every page needs a sensible next step, which might be another explanation rather than a signup. A glossary entry’s next step is the related term. Forcing a demo button onto a definition teaches people that the definition was bait." },
      { q: "What makes a call to action fail?", a: "A vague verb, too many choices, or a step that does not follow from the page. “Submit” fails. “Get the list of subreddits” works if the page was about finding subreddits and the form asks for the site. The label should repeat the promise." },
    ],
    related: ["conversion", "landing-page", "positioning"],
  },
  {
    slug: "conversion",
    name: "Conversion",
    category: "Marketing",
    question: "What is a conversion?",
    definition: "A conversion is the action you decided counts: a signup, a purchase, a reply, or whatever you named in advance.",
    more: [
      "A visit is not a conversion unless you said it was. A pageview, a click, and a paid account are three different events. Reporting them under one word hides which one moved. Name the action in the sentence: “trials,” “paid accounts,” “replies we sent.” Then the number means something.",
      "A Reddit upvote is not a conversion. Neither is a keyword mention. They are signs that a conversation exists. The conversion, if you want one, is whatever you ask the person to do afterward, and it has to be something you can count without inventing it.",
    ],
    sections: [
      {
        heading: "Define it or the number is meaningless",
        body: [
          "Write the definition down before you look at the chart. “A conversion is an account that pasted a domain and received a subreddit list” is a definition. “Engagement” is not. Once it is written, you can ask whether this week’s number went up. Before it is written, the chart can be made to say anything.",
          "Use one conversion for the decision you are making. A team that celebrates signups while the business needs paid accounts will optimize the wrong step and feel successful. Keep the other numbers. Do not call all of them the conversion.",
        ],
        points: [
          "Name the action in plain words.",
          "Name when it counts: started, finished, or paid.",
          "Keep a separate count for the steps before it.",
          "Do not add a vote, a view, or a mention into the same total.",
        ],
      },
      {
        heading: "What a conversion rate can hide",
        body: [
          "A rate is conversions divided by some base. If you change the base, the rate moves without the business moving. “3% of visitors” and “3% of people who finished the form” are different claims. Say the base. And a high rate on ten people is not a pattern. Say the count next to the rate.",
        ],
      },
    ],
    questions: [
      { q: "Is a click a conversion?", a: "Only if you decided, in advance, that the click is the action you are judging. For most products the click is a step on the way. Calling it a conversion makes a headline look healthy while nobody signed up." },
      { q: "Can a Reddit reply be a conversion?", a: "It can be the action you are counting, if the goal of the work is replies that were actually posted by you. It is not a purchase. Keep it in its own column, and do not add it to revenue." },
    ],
    related: ["call-to-action", "landing-page", "search-intent"],
  },
  {
    slug: "positioning",
    name: "Positioning",
    category: "Marketing",
    question: "What is positioning?",
    definition: "Positioning is the specific place you claim next to the alternatives a buyer already knows.",
    more: [
      "“Find the Reddit threads where people are already asking for what you do” is a position. It names the job and the difference. “The best growth platform” is not, because every product can say it and none of them have to be it.",
      "Good positioning names the person, the problem, and the difference. If you remove the product name and the sentence still fits a competitor, it is not done. The test is whether a buyer who already has a shortlist can repeat your sentence and place you correctly on it.",
    ],
    sections: [
      {
        heading: "It is a comparison you can say in one sentence",
        body: [
          "Buyers already have categories in their head: a social-listening tool, a scheduler, an agency, a search spreadsheet. Positioning is the sentence that tells them which slot you are, and why you are not the neighboring slot. You do not get to invent a slot they have no name for and expect them to hold it.",
          "The sentence has to survive contact with the product. If you say you find threads where people are asking, the product has to find threads, not a word cloud. A position the product does not deliver becomes the complaint in every review.",
        ],
        points: [
          "The person: who it is for, narrowly.",
          "The problem: the job they are already trying to do.",
          "The alternative: what they would use if you did not exist.",
          "The difference: the one thing those alternatives do not do.",
        ],
      },
      {
        heading: "Where the sentence has to show up",
        body: [
          "The homepage, the first line of a reply, and the way you answer “what do you do?” If those three differ, you do not have a position yet. You have drafts. Pick the sentence a buyer can repeat, and delete the others.",
        ],
      },
    ],
    questions: [
      { q: "Is positioning a tagline?", a: "A tagline can carry the position, but most taglines do not. “Growth, unlocked” is a tagline with no position. A position can be a plain sentence with no rhythm. Clarity beats the line you would put on a poster." },
      { q: "Can I position against a category instead of a competitor?", a: "Yes, if buyers already group those products together. “Not a scheduler, a way to find the threads worth replying to” is a position against a category. It only works if the person knows what a scheduler is and has been treating you as one." },
    ],
    related: ["value-proposition", "content-marketing", "call-to-action"],
  },
  {
    slug: "buyer-persona",
    name: "Buyer persona",
    category: "Marketing",
    question: "What is a buyer persona?",
    definition: "A buyer persona is a short sketch of a kind of buyer, used so a team writes to a person instead of to “everyone.”",
    more: [
      "The useful parts are the job they are trying to finish, the words they use, and what would make them ignore you. A fictional name and a stock photo do not add that. “Marketing Mary, 34, lives in Austin, loves coffee” is a character. It does not tell you what to write.",
      "On Reddit you can often skip the sketch and read the thread. The person has already described the problem in their own words. Match those words. A persona is a reminder for the days when you are writing a page and no thread is open in front of you.",
    ],
    sections: [
      {
        heading: "A reminder, not a character",
        body: [
          "Keep it to the facts that change the writing. What they have already tried. The phrase they use for the problem. The objection that makes them close the tab. The decision they are allowed to make: can they pay, or do they have to ask someone.",
          "Two personas are plenty if they need different pages. A founder who will paste a reply, and a marketer who has to show a report to a boss, do not want the same first sentence. A third persona that differs only in age is the same person.",
        ],
        points: [
          "The job they are trying to finish this week.",
          "The words they type, taken from real posts or sales calls.",
          "What they have already tried and abandoned.",
          "The reason they would not trust a product like yours.",
        ],
      },
      {
        heading: "How a persona goes wrong",
        body: [
          "It goes wrong when it is invented in a meeting and never checked against a real buyer. Read ten threads or ten calls before you write the sketch, and throw out any line you cannot point to. A persona nobody can source is fiction, and fiction makes confident, useless copy.",
        ],
      },
    ],
    questions: [
      { q: "Do I need a persona to write a glossary?", a: "You need to know who asks the question. For a definition, that is often “someone who just saw the term and wants the plain version.” That is a sufficient persona. You do not need a biography to answer “what is a backlink.”" },
      { q: "How many should a small team have?", a: "One, until a second kind of buyer is clearly badly served by the same page. Most early products meet one sharp problem for one kind of person. A set of five personas is usually five ways to avoid writing the page." },
    ],
    related: ["ideal-customer-profile", "search-intent", "community-marketing"],
  },
  {
    slug: "landing-page",
    name: "Landing page",
    category: "Marketing",
    question: "What is a landing page?",
    definition: "A landing page is a page built for one visit and one next step.",
    more: [
      "Someone arrives from a search, an ad, or a link in a thread. The page should repeat the promise that got them there and ask for one action. A full site navigation and three competing offers make them pick nothing. The page is a continuation of the sentence they clicked, not a tour of the company.",
      "The headline has to match the query or the ad. If the link said “find Reddit threads” and the page opens with a different product, the visit was wasted. They will not reinterpret your headline. They will leave and click the result that said the same thing the link said.",
    ],
    sections: [
      {
        heading: "One promise, then the step",
        body: [
          "Above the fold: the promise, in their words, and the step. Below that: the proof they need in order to believe the promise, which is usually one concrete example, not six logos. Then the same step again. Anything that does not help them take the step is a reason to wander off.",
          "A homepage can be a landing page if it is willing to be about one thing. Most homepages are not. They are maps. Send a specific ad or a specific reply to a specific page, and let the homepage be the map for people who arrived with no particular sentence in mind.",
        ],
        points: [
          "The headline repeats the promise they clicked.",
          "One next step, named as an action.",
          "One example that shows the product doing that thing.",
          "No second offer competing with the first.",
        ],
      },
      {
        heading: "What people mean by conversion rate here",
        body: [
          "The rate is people who took the step, divided by people who landed. If the headline does not match the link, the rate falls and the page is not the problem. Fix the match first. Then look at whether the example answers the objection the visitor actually has.",
        ],
      },
    ],
    questions: [
      { q: "Is my homepage a landing page?", a: "Only if a stranger can tell, in one screen, what to do next and why. If the homepage introduces the company, the blog, the pricing, and three products, it is a front door. Build a separate page for each promise you advertise." },
      { q: "Should a landing page have navigation?", a: "Less than a normal page. A link to sign in is fair. A full menu invites people to leave the task they came to do. If you are afraid to remove the menu, the page is probably not yet clear enough to stand alone." },
    ],
    related: ["call-to-action", "conversion", "title-tag"],
  },
  {
    slug: "subreddit",
    name: "Subreddit",
    category: "Reddit",
    question: "What is a subreddit?",
    definition: "A subreddit is a Reddit community with its own topic, name, and rules.",
    more: [
      "The name is the address. r/habits and r/startups are different rooms. A post that fits one can break the rules of the other. The rules are written by that community’s moderators, and they decide whether a reply is welcome. Reddit’s own site-wide rules sit underneath, and the subreddit can be stricter.",
      "A list of relevant subreddits is a reading list. It is not permission to post the same message in each of them. Relevance means people there discuss the problem. It does not mean they want to hear about a product. Read the rules and a week of posts before you treat a name on a list as a place to talk.",
    ],
    sections: [
      {
        heading: "How a subreddit is actually run",
        body: [
          "Each one has a topic, a set of rules, and moderators who remove posts that break them. Many also have posting requirements: account age, a minimum of karma, or a required flair. Those requirements exist to slow down new accounts that show up only to promote something.",
          "The culture is not written in the rules. You get it from the posts that stayed up and the comments under them. A subreddit can allow self-promotion in the rules and still downvote every promotional post into nothing. The votes are part of the room.",
        ],
        points: [
          "The name: r/ and a word, which is the URL.",
          "The rules: what the moderators will remove.",
          "The culture: what the regulars actually upvote.",
          "The fit: whether your buyer is a participant there, not just a topic overlap.",
        ],
      },
      {
        heading: "Picking one to spend time in",
        body: [
          "Start from a thread where someone asked for the thing you do, and notice which community it lives in. That is a better signal than a large subscriber count. A huge subreddit where your topic is a rare guest will bury you. A smaller one where the question comes up every week is the room.",
        ],
      },
    ],
    questions: [
      { q: "Does a big subreddit matter more?", a: "Only if your buyers talk there and the rules let you answer. A million subscribers who do not have your problem is a worse room than ten thousand who ask for your kind of tool by name. Size is not relevance." },
      { q: "Can I post the same thing in several?", a: "Almost never. Each room has its own rules and its own regulars, and cross-posting a pitch is one of the fastest ways to get removed from all of them. Write for the thread you are in." },
    ],
    related: ["thread", "moderator", "reddiquette"],
  },
  {
    slug: "thread",
    name: "Thread",
    category: "Reddit",
    question: "What is a thread?",
    definition: "A thread is a Reddit post together with the comments people leave under it.",
    more: [
      "The title is the question. The post is the detail. The comments are where the useful answers, and the norms of the room, usually show up. A reply that ignores a comment already giving the answer looks like it was pasted, because it was written without reading.",
      "Reddit Ninja drafts a reply for a specific thread. The draft is for you to paste. The product does not post it. A draft that could be pasted under a different title is not finished. It should use a detail from this post, and it should stop if the rules of the subreddit forbid the kind of reply you want to leave.",
    ],
    sections: [
      {
        heading: "Read the whole thing",
        body: [
          "Read in this order: the title, the post, the rules if you have not read them, then the top comments. The title tells you the intent. The post tells you the constraint. The comments tell you what has already been suggested, and whether the original poster has already rejected it.",
          "Old threads are a poor place for a new pitch. Reddit shows recent activity, and a comment on a two-year-old post is usually invisible. Reply where the conversation is still going, unless the person is clearly still checking it.",
        ],
        points: [
          "Title: the question, often a keyword in plain language.",
          "Post: the constraint that makes a generic answer wrong.",
          "Top comments: the answers already on the table.",
          "The original poster’s replies: what they have accepted or refused.",
        ],
      },
      {
        heading: "A thread is not a billboard",
        body: [
          "You do not own a spot in it. The original poster and the moderators do. A useful comment earns its place by being specific. A comment that restates your homepage will be collapsed, removed, or answered with a joke at your expense. All three are the room working as designed.",
        ],
      },
    ],
    questions: [
      { q: "Should I reply to the post or to a comment?", a: "Reply to the post when you are answering the original question. Reply to a comment when you are correcting or adding to that comment. Replying to the post with a reaction to a comment confuses the thread, and the original poster may never see the point you meant for them." },
      { q: "Is a locked thread worth a draft?", a: "No. Locked means new comments are closed. Save the research if the question is useful. Do not write a reply nobody can post." },
    ],
    related: ["comment", "megathread", "subreddit"],
  },
  {
    slug: "upvote",
    name: "Upvote",
    category: "Reddit",
    question: "What is an upvote?",
    definition: "An upvote is a vote that a post or comment was worth showing to more people.",
    more: [
      "People upvote things they agree with, things they found funny, and things they want others to see. The count next to a post is public. It is not a sign that anyone will buy, and it is not a number you should invent when a tool cannot see it.",
      "A downvote does the opposite: it asks Reddit to show that post or comment to fewer people. Both are the community’s sorting, not your metric. A comment can be right and downvoted because the room disliked the tone. A comment can be upvoted because it was funny and still be useless as marketing.",
    ],
    sections: [
      {
        heading: "A vote, not a purchase",
        body: [
          "Reddit uses votes to decide what to show next, inside that subreddit and in each person’s home feed. An early upvote on a new post matters more than a late one, because it changes whether anyone else sees the post at all. That is why the first hour feels decisive, and why brigading, which is sending outsiders to vote, is against the rules.",
          "Do not buy upvotes and do not ask a chat room to go vote. The count is not the goal, and a sudden pile of votes from accounts that do not belong in the subreddit is a pattern moderators and Reddit both look for. The comment either helps the thread or it does not.",
        ],
        points: [
          "An upvote means “show this more,” not “I will buy.”",
          "A downvote means “show this less,” not “this is false.”",
          "The score is a net of the two, not a count of readers.",
          "A tool that cannot see the vote should not print a number.",
        ],
      },
      {
        heading: "What to do with a low score",
        body: [
          "Read the replies. If people explained the objection, the comment missed the thread. If nobody replied and the score sank, the comment may simply have been noise. Rewrite only when you understand the miss. Do not delete and repost the same words.",
        ],
      },
    ],
    questions: [
      { q: "Does a high score mean the comment worked?", a: "It means the room wanted other people to see it. That is worth knowing. It does not mean anyone visited your site or signed up. If the business result matters, measure that separately, with people who actually arrived." },
      { q: "Should I upvote my own post?", a: "Reddit allows a person to vote on their own post, and it changes little. Asking other people you know to vote is the line. If they are not already part of that community, do not send them." },
    ],
    related: ["downvote", "karma", "comment"],
  },
  {
    slug: "karma",
    name: "Karma",
    category: "Reddit",
    question: "What is karma?",
    definition: "Karma is the score Reddit shows on an account from the votes that account’s posts and comments have received.",
    more: [
      "It is a reputation number, loosely. Post karma and comment karma are counted separately. The number goes up when people upvote your posts and comments and down when they downvote them. It is not a one-to-one count of votes. Reddit does not publish the exact formula, and a single popular post can move it more than a year of quiet comments.",
      "Some subreddits require a minimum before you can post, to slow down brand-new accounts. The number is not a measure of expertise, and it is not a measure of whether a product fits a thread. An account with a great deal of karma from joke comments is not a trusted expert. An account with a little karma and a specific, useful history in one subreddit is.",
    ],
    sections: [
      {
        heading: "Why communities ask for it",
        body: [
          "New accounts are cheap. A minimum karma and a minimum account age are a coarse filter against people who create an account, paste a pitch, and disappear. The filter also blocks honest new people, which is why the usual advice is to participate with real comments before you have anything to mention.",
          "You cannot buy your way past that filter honestly. Bought karma and borrowed accounts get spotted, and the subreddit will ban them. Spend the time in the room. The karma is a side effect of comments people wanted to see.",
        ],
        points: [
          "Post karma and comment karma are separate.",
          "The number is not a 1:1 vote count.",
          "Some subreddits set a minimum before you can post.",
          "Karma from another community may not impress this one.",
        ],
      },
      {
        heading: "Chasing it makes worse comments",
        body: [
          "Chasing karma with generic comments is obvious to the people reading them. “Great point!” adds nothing and regulars can see the pattern. A specific answer in the right thread is worth more than the score beside your name, including to the moderators who later decide whether your mention of a product was in good faith.",
        ],
      },
    ],
    questions: [
      { q: "How much karma do I need?", a: "Whatever the subreddit you want to post in requires, which is written in its rules or enforced quietly by AutoModerator. There is no global number. Check the rules, and if posts are being removed automatically, read the removal message before you post again." },
      { q: "Does karma transfer into trust?", a: "Only a little. Moderators look at what you did in their community. A high total from elsewhere does not excuse a promotional first post. A history of useful comments in that subreddit does more than the number." },
    ],
    related: ["upvote", "reddiquette", "subreddit"],
  },
  {
    slug: "moderator",
    name: "Moderator",
    category: "Reddit",
    question: "What is a moderator?",
    definition: "A moderator is a person who applies a subreddit’s rules: removing posts, banning accounts, and setting what the community allows.",
    more: [
      "Moderators are volunteers in most communities. They do not work for the products being discussed, and they do not owe a brand a review, a reinstatement, or an explanation beyond the rule that was broken. A rule against promotion, links, or surveys is theirs. A cleverer version of a banned reply is still a banned reply.",
      "If a draft would break the rule, the right outcome is to stay quiet. Do not try to slip it past the wording. Moderators have seen the reworded version before, and the ban for trying is longer than the removal for a naive first post.",
    ],
    sections: [
      {
        heading: "The rules are theirs to enforce",
        body: [
          "They write the rules, pin the posts that explain them, and configure tools that remove posts automatically. They can also remove a post that follows the letter of the rules and breaks the point of them. That feels arbitrary until you have watched a week of people probing the letter. The point of the rule is the thing to follow.",
          "You can tell who they are. Their name often carries a moderator flair, and the mod list is public on the subreddit. Message the moderators, not a single moderator’s personal account, if you have a genuine question about a removal. Do not argue in the thread.",
        ],
        points: [
          "They can remove a post or comment.",
          "They can ban an account from that subreddit.",
          "They can require flair, account age, or karma.",
          "They are not Reddit employees, in almost every community.",
        ],
      },
      {
        heading: "How to be someone they do not have to think about",
        body: [
          "Read the rules. Write a reply that would still be welcome if your product did not exist. If you are removed, read the reason, and do not repost. A moderator who has removed you once and sees the same comment again is deciding whether to ban, not whether to reconsider.",
        ],
      },
    ],
    questions: [
      { q: "Can I ask a moderator for permission to promote?", a: "You can ask, once, in the modmail, and you should expect a no unless the community has a regular thread for that purpose. Do not ask in the comments. Do not keep asking. A designated weekly thread, if one exists, is the permission." },
      { q: "What if a moderator is wrong?", a: "Their subreddit, their call. You can send one polite note if a removal seems like a mistake. You cannot appeal your way into a promotion the rules forbid. Go be useful in a community whose rules fit the reply you want to write." },
    ],
    related: ["subreddit", "automoderator", "reddiquette"],
  },
  {
    slug: "flair",
    name: "Flair",
    category: "Reddit",
    question: "What is flair?",
    definition: "Flair is a label a subreddit attaches to a post or an account, such as a topic, a role, or a question type.",
    more: [
      "A post flaired “Help” is asking for an answer. A post flaired “Show and tell” is not asking you to sell. Some communities require a flair before a post is visible, and the wrong one gets the post removed. Read the flair before you read the post all the way through. It tells you what kind of reply is in bounds.",
      "User flair can mark a moderator, a founder, or a role the community invented. It is context. It is not proof. A flair that says “founder” means the community let them label themselves, or assigned it. It does not mean the advice in their comment is disinterested, and it does not mean you should add one that says the same.",
    ],
    sections: [
      {
        heading: "Read it before you reply",
        body: [
          "Post flair is how a large subreddit sorts itself. People filter by it. Moderators set automations on it. Replying to a “Megathread” flair with a full pitch ignores the fact that the community built that thread so pitches would stay in one place, or so they would not happen at all.",
          "If you are posting, pick the flair that matches what the post actually is. Choosing “Discussion” for a launch because “Promotion” is restricted is a good way to be removed and remembered. The flair is a claim about the post. Make it true.",
        ],
        points: [
          "Post flair: the type of post, chosen from the community’s list.",
          "User flair: a role or a label beside the name.",
          "Required flair: the post stays hidden or gets removed without one.",
          "Misleading flair: treated like a rule break, because it is one.",
        ],
      },
      {
        heading: "Do not invent a credential",
        body: [
          "If the community lets you edit your own flair, use it for something they asked for, like the tool you use or the fact that you work on a product, disclosed. A flair that implies you are a moderator, a doctor, or a customer when you are the founder is a lie next to your name on every comment.",
        ],
      },
    ],
    questions: [
      { q: "Why can’t I see my post?", a: "Often because the subreddit requires a flair and you did not set one, or the one you set sent the post to a review queue. Check the rules and your messages. Editing the post to add the right flair is the usual fix, when the rules say that is allowed." },
      { q: "Should my flair say I work on the product?", a: "Yes, if you are talking about that product. Disclosure belongs where people can see it before they weigh your comment. A quiet disclosure in the last line is weaker than a flair, but a flair the community does not offer is not something you should fake." },
    ],
    related: ["subreddit", "thread", "moderator"],
  },
  {
    slug: "ama",
    name: "AMA",
    category: "Reddit",
    question: "What is an AMA?",
    definition: "An AMA, short for ask me anything, is a thread where a person answers questions from everyone else in the comments.",
    more: [
      "People come to question a specific person. The value of the thread is that the host is actually there, answering, for a stated window of time. A comment that promotes a product instead of asking or answering is out of place, and moderators remove those quickly. The host’s inbox is not a lead list.",
      "If you are the host, say who you are and what you will not answer. Proof helps: a photo, a linked post, or a moderator who agreed to the thread. If you are not the host, ask one clear question. Do not use the thread as a launch post, and do not pile on with “you should try my tool” under someone else’s question.",
    ],
    sections: [
      {
        heading: "The host is the point",
        body: [
          "A good AMA has a host with something to say, a start time, and answers that go beyond a sentence. The interesting part is the follow-up: someone asks a harder version of the question, and the host does not dodge. Threads that die after three answers were announcements, not AMAs.",
          "Famous AMAs happen in large communities with moderators coordinating proof. You do not need fame to do a small one in a community you already participate in. You do need the moderators’ blessing, and you need to stay for the answers. Scheduling one and disappearing is worse than not doing it.",
        ],
        points: [
          "Agree the thread with the moderators first.",
          "Prove you are the person you say you are.",
          "State what you will not talk about.",
          "Answer the uncomfortable questions or do not invite them.",
        ],
      },
      {
        heading: "How not to show up in someone else’s",
        body: [
          "Ask a question you actually want the answer to. One. Do not attach your product, your link, or your launch. If the host asks what you use, then you can say, briefly. Until they ask, you are a member of the audience.",
        ],
      },
    ],
    questions: [
      { q: "Can I do an AMA to launch?", a: "Only in a community that wants it, with the moderators’ yes, and only if you are willing to answer hostile questions in public. A launch AMA that deletes criticism is a bad advertisement. If you want a controlled announcement, write a post somewhere that is yours." },
      { q: "What proof do moderators want?", a: "Something that connects the account to the person: a photo with the username, a post from an official account that names the Reddit account, or a moderator who already knows you. Tell them what you can offer before you post the thread." },
    ],
    related: ["thread", "original-poster", "moderator"],
  },
  {
    slug: "crosspost",
    name: "Crosspost",
    category: "Reddit",
    question: "What is a crosspost?",
    definition: "A crosspost is a Reddit post shared onward into another subreddit, with a link back to the original.",
    more: [
      "Some subreddits allow a crosspost when the topic fits. Others ban it, because it is an easy way to dump the same post into a dozen rooms. Read the rules before you share one. “Crossposts allowed” and “no crossposts” are both common, and guessing wrong gets the post removed.",
      "A crosspost is still the original conversation. The comments may happen in both places, which splits the thread. Replying on the copy and ignoring the original means the person who asked may never see you. If you have something to say, say it where the question was asked.",
    ],
    sections: [
      {
        heading: "Many communities do not want it",
        body: [
          "A crosspost carries the original title and a link back, so it is honest about being a copy. That honesty is also why promotional crossposts fail. The same pitch arriving in five communities in an hour is visible, and moderators compare notes more than people assume.",
          "Sharing your own post into a second community can be fine when both communities’ rules allow it and the topic genuinely belongs in both. Sharing someone else’s post into a community to start a pile-on is not fine. The feature is neutral. The use is not.",
        ],
        points: [
          "Check both communities’ rules before you crosspost.",
          "The original discussion is still the one to reply in.",
          "A burst of the same post across many rooms looks like spam because it is.",
          "A crosspost does not reset the “don’t promote” rule.",
        ],
      },
      {
        heading: "When a link is enough",
        body: [
          "If you want to point at a thread, a normal comment with the context is often better than a formal crosspost. Say why it fits this room. A bare crosspost asks the second community to care without giving them a reason.",
        ],
      },
    ],
    questions: [
      { q: "Is a crosspost the same as a repost?", a: "A crosspost keeps the link to the original and is a Reddit feature. A repost is posting the same content again as if it were new. Reposts are more likely to be against the rules, and they hide the original conversation. Use a crosspost if you are going to share, and only where it is allowed." },
      { q: "Will a crosspost bring the comments with it?", a: "The original comments stay on the original. The new community starts its own. Do not assume the context traveled. If the original has an important correction, the crosspost can spread the uncorrected version." },
    ],
    related: ["subreddit", "thread", "reddiquette"],
  },
  {
    slug: "reddiquette",
    name: "Reddiquette",
    category: "Reddit",
    question: "What is reddiquette?",
    definition: "Reddiquette is Reddit’s informal set of manners, on top of the rules each subreddit writes for itself.",
    more: [
      "Remember the human. Read before you reply. Don’t post the same thing everywhere. Don’t pretend to be a customer. Vote for what adds to the conversation, not for what helps your product. Those are the parts that matter if you are showing up with something to sell, because they are the parts people notice first.",
      "A subreddit’s own rules win when they are stricter. Reddiquette is the baseline people assume you already know. Breaking it will not always get you an automatic removal. It will get you ignored, downvoted, or called out, which is the enforcement that actually sticks.",
    ],
    sections: [
      {
        heading: "The parts that decide whether a reply belongs",
        body: [
          "Search the thread before you repeat a point someone else made an hour ago. Disagree with the point, not with the person. Leave when you have nothing to add. These sound like etiquette because they are, and they are also how you avoid the comment that gets quoted as an example of what not to do.",
          "The rule most relevant to a product is: do not pretend to be an ordinary user. If you work on it, say so. A discovered undisclosed promo is a story the thread will remember longer than the product.",
        ],
        points: [
          "Read the thread before you write.",
          "Do not post the same comment in many places.",
          "Disclose when you are talking about your own product.",
          "Vote and reply based on the comment, not on whether it helps you.",
          "Follow the subreddit’s rules when they are stricter than these.",
        ],
      },
      {
        heading: "It is not a loophole",
        body: [
          "People sometimes treat reddiquette as the “real” rules and the subreddit’s written rules as optional. It runs the other way. Reddiquette is the floor. The moderators’ rules are the ceiling you have to fit under. A reply that is polite and still promotional is still promotional.",
        ],
      },
    ],
    questions: [
      { q: "Where is the official list?", a: "Reddit publishes a reddiquette page. Read it once. Then read the rules of the specific subreddit, which are the ones that will get your post removed. The site-wide page will not save a comment the moderators do not want." },
      { q: "Is being polite enough?", a: "No. A polite pitch is still a pitch. Reddiquette gets you to the starting line: you read, you disclosed, you did not insult anyone. The comment still has to be useful for the question that was asked." },
    ],
    related: ["subreddit", "comment", "moderator"],
  },
  {
    slug: "original-poster",
    name: "Original poster",
    category: "Reddit",
    question: "What is an original poster?",
    definition: "The original poster, often called the OP, is the person who started the thread.",
    more: [
      "The OP asked the question. Later comments may wander. A useful reply speaks to what the OP asked, uses a detail from their post, and stops. Addressing “you all” is how a reply starts to sound like a pitch. The room can listen. The reply is for the person who asked.",
      "If the OP has already said a suggestion will not work, do not repeat it with your product attached. They gave you the constraint. Ignoring it is the fastest way to be sure they, and everyone reading, decide you did not read the post.",
    ],
    sections: [
      {
        heading: "Answer them, not the crowd",
        body: [
          "Use one detail from their post so it is obvious the reply is for them: the tool they already tried, the size of the team, the constraint they named. Then give the answer. If your product is the answer, it appears inside that answer, once. If it is not, it does not appear, and the reply is still worth posting.",
          "The OP is not obliged to reply, to try your suggestion, or to be polite about a pitch. A silent OP often means the suggestion was one of many, or that they had already finished the thread. Do not follow them into other posts.",
        ],
        points: [
          "The OP started the thread. Everyone else is commenting.",
          "Their later replies narrow the question. Read those too.",
          "A detail from their post belongs in your first sentence.",
          "Do not contact them outside the thread to continue the pitch.",
        ],
      },
      {
        heading: "When the OP is you",
        body: [
          "If you started the thread, stay for the comments. Answer the questions. Edit the post if something important was wrong. A thread you abandon after the announcement is a worse look than not posting. And if the post is about your product, say so in the post, not in the sixth comment after someone asks.",
        ],
      },
    ],
    questions: [
      { q: "What does OP mean in a comment?", a: "It means the person who started the thread. “As the OP said…” refers to them, not to the previous commenter. Confusing the two makes your reply look like you are in the wrong conversation." },
      { q: "Should I wait for the OP to respond before I mention a product?", a: "Mention it only if it belongs in the first useful reply. Waiting and then adding it in a second comment looks like the pitch was the point all along, because it was. Either it fits the answer or you leave it out." },
    ],
    related: ["thread", "comment", "ama"],
  },
  {
    slug: "comment",
    name: "Comment",
    category: "Reddit",
    question: "What is a comment?",
    definition: "A comment is a reply inside a thread, either under the post or under another comment.",
    more: [
      "Many threads are decided in the comments. The post asks. The comments answer, argue, and narrow the question. A short, specific comment that answers the person above it fits. A comment that restates a homepage, adds a link, and greets the room does not.",
      "Match the length of the comments around it. Two sentences in a terse subreddit. A short story where everyone else is writing short stories. The draft is still yours to paste. A draft that is longer than anything else in the thread is a sign you wrote it somewhere else and brought it over.",
    ],
    sections: [
      {
        heading: "Where the conversation actually is",
        body: [
          "Reply under the post when you are answering the original question. Reply under a comment when you are talking to that person. The indentation is the conversation. A good point in the wrong place is invisible to the person who needed it.",
          "Comments are also where moderators and regulars do their sorting. A promotional comment collects replies that point at the rules. Those replies become part of the thread, and they are what a later reader sees under your name. Write the comment as if that reader is the audience, because they are.",
        ],
        points: [
          "Answer the person you are replying to.",
          "Use a detail from their words in the first sentence.",
          "Match the length and the tone of the thread.",
          "One mention of a product, and only when it is the answer.",
          "No greeting, no sign-off, no link the rules do not allow.",
        ],
      },
      {
        heading: "Editing and deleting",
        body: [
          "You can edit a comment. Do it to fix a fact, and say that you fixed it if the fact mattered. Editing a criticized pitch into a different pitch, or deleting and reposting, is visible enough. A clean comment the first time is the whole craft.",
        ],
      },
    ],
    questions: [
      { q: "How long should a comment be?", a: "As long as the answer needs, and no longer than the thread will bear. Look at the comments that were upvoted. That is the length and the tone. A five-paragraph comment in a thread of one-liners will be skipped, even if the fifth paragraph is good." },
      { q: "Can a comment include a link?", a: "Only if that subreddit’s rules allow it, and only if the link is the answer rather than a brochure. Many communities remove any comment with a link. If you are not sure, leave the link out. The words have to stand without it." },
    ],
    related: ["thread", "upvote", "original-poster"],
  },
  {
    slug: "indexing",
    name: "Indexing",
    category: "SEO",
    question: "What is indexing?",
    definition: "Indexing is a search engine storing a page so it can show that page in results later.",
    more: [
      "Finding a page and indexing it are different steps. A crawler can fetch a URL and still not keep it. Until the page is in the index, it cannot appear for a query, no matter how good the title is.",
      "You can ask a search engine to look at a URL. You cannot make it keep the page, and you cannot make it show the page for a particular query. A thin page, a copy of another page, or a page blocked by the site itself is a common reason a URL never sticks.",
    ],
    sections: [
      {
        heading: "In the index is not on the first page",
        body: [
          "An indexed page is eligible. It is not ranked, and it is not owed a visit. Check whether the URL is indexed before you rewrite the title for the tenth time. If it is not indexed, the title is not the problem yet.",
          "A page that was indexed can drop out. The site may have blocked it, the content may have been replaced with something too thin to keep, or the URL may have moved and the old one now points nowhere.",
        ],
        points: [
          "Crawling means the engine fetched the URL.",
          "Indexing means it kept a copy it can show.",
          "Ranking is a later decision, query by query.",
          "A login wall hides the page from anyone who is not signed in, including a crawler.",
        ],
      },
      {
        heading: "What you can check",
        body: [
          "Search for the full URL, or use the search engine’s own tools for site owners, and see whether the page is listed. If it is missing, look for a block in the site’s instructions to crawlers, a tag that says not to index, or a page with almost no text of its own.",
        ],
      },
    ],
    questions: [
      { q: "How soon will a new page be indexed?", a: "There is no honest fixed wait. A site that already has pages in the index is usually fetched sooner than a brand-new domain. Submitting the URL asks for a look. It does not reserve a place in the results." },
      { q: "Should every page be indexed?", a: "No. Thank-you pages, internal search results, and copies of the same article should stay out. Index the pages that answer a question a stranger might type." },
    ],
    related: ["search-engine-optimization", "canonical-url", "organic-search"],
  },
  {
    slug: "canonical-url",
    name: "Canonical URL",
    category: "SEO",
    question: "What is a canonical URL?",
    definition: "A canonical URL is the version of a page you want a search engine to treat as the original when copies exist.",
    more: [
      "The same article often lives at more than one address: with a tracking tag, with a slash, with a print view, or on both www and the bare domain. A canonical tag tells the engine which address is the one to keep. It is a hint, not a command. The engine can pick a different URL if the pages disagree.",
      "Use it when the copies are actually the same page. Do not point every article on a site at the homepage. That asks the engine to treat the articles as duplicates of a page they are not, and the articles can drop out of the index.",
    ],
    sections: [
      {
        heading: "One address for one page",
        body: [
          "Pick the address a person should land on and use that everywhere: in the canonical tag, in the sitemap, and in the links you write yourself. If the public link and the canonical tag name two different URLs, you have created the problem the tag was meant to solve.",
          "Tracking parameters are the usual accident. A link with a campaign tag is still the same page. The canonical should be the clean URL, so the campaign copies do not compete with the original.",
        ],
        points: [
          "Same content, many URLs: point them at one address.",
          "Different content: do not pretend they are copies.",
          "The tag is a hint. The engine can ignore it.",
          "Internal links should use the address you want kept.",
        ],
      },
      {
        heading: "When you do not need one",
        body: [
          "A page that exists at exactly one address can still declare itself as canonical. That is harmless. The tag matters once a second address appears. If you are unsure whether two URLs are the same page, open both. If the words differ, they are two pages.",
        ],
      },
    ],
    questions: [
      { q: "Will a canonical tag move my rank to another site?", a: "Pointing a tag at someone else’s URL asks the engine to treat their page as the original of yours. Do that only when you published their copy on purpose, such as a syndicated article. For your own pages, the canonical stays on your domain." },
      { q: "Is a redirect the same thing?", a: "A redirect sends the person, and the crawler, to the other address. A canonical tag leaves the person on the copy and only suggests which URL to keep in the index. If the copy should not exist, redirect it. If it has to exist, canonicalize it." },
    ],
    related: ["indexing", "internal-link", "on-page-seo"],
  },
  {
    slug: "internal-link",
    name: "Internal link",
    category: "SEO",
    question: "What is an internal link?",
    definition: "An internal link is a link from one page on your site to another page on the same site.",
    more: [
      "It is how a reader moves from the term they looked up to the next one they need, and it is how a crawler finds pages that are not on the homepage. A page with no internal links is easy to miss, even when the URL works.",
      "The words of the link should say what the next page is. “Click here” says nothing. “What a backlink is” says where the person is going. A handful of relevant links beats a block of every page you have ever published.",
    ],
    sections: [
      {
        heading: "Link the next useful page",
        body: [
          "Put the link where the reader would want it, in the sentence that raised the question, not in a list dumped at the bottom for a crawler. If the paragraph is about titles, link the title-tag page. If it never mentions titles, the link does not belong there.",
          "Orphan pages are the failure mode. They are published, and nothing on the site points at them, so a person and a crawler both have to already know the URL. New glossary entries, guides, and product pages should be linked from at least one page a stranger can already reach.",
        ],
        points: [
          "Use the name of the destination, not “click here.”",
          "Link a page that continues this one, not a page you wish were popular.",
          "A new page needs a link from a page that is already findable.",
          "Dozens of links in one block help neither a reader nor a crawler.",
        ],
      },
      {
        heading: "Internal is not a backlink",
        body: [
          "A link from your own site does not carry the same weight as a link from someone else’s. It still matters, because it is how the site holds together. Do not buy internal-link tricks, and do not hide links in the same color as the background. A person should be able to see and use every link you add.",
        ],
      },
    ],
    questions: [
      { q: "How many internal links should a page have?", a: "As many as a reader would follow, which is usually a few. Add a link when the next page answers a question this page raised. Stop when you are adding links to hit a number." },
      { q: "Do footer links count?", a: "They are real links, and they are a poor place for the one path to an important page. Repeat the important links in the body, where the sentence gives a reason to follow them." },
    ],
    related: ["anchor-text", "on-page-seo", "backlink"],
  },
  {
    slug: "anchor-text",
    name: "Anchor text",
    category: "SEO",
    question: "What is anchor text?",
    definition: "Anchor text is the visible words of a link, the part a person clicks.",
    more: [
      "Those words tell the reader, and a search engine, what the destination is about. “Backlink” on a link to the backlink page is clear. “Read more” could go anywhere. The text is part of the sentence around it, so it has to fit the prose and still name the page.",
      "Stuffing the exact query into every link that points at a page looks mechanical because it is. Vary the words the way a person would: the name of the thing, a short description, or the question the page answers. The destination should match the promise. A link that says “pricing” and opens a blog post is a broken promise.",
    ],
    sections: [
      {
        heading: "Name the page you are sending them to",
        body: [
          "Write the link as part of the sentence. If you remove the underline and the sentence still reads, the anchor is doing its job. If the sentence only works because of “click here,” rewrite it.",
          "On your own site you control every anchor. On other sites you do not. Do not pay someone to point a pile of identical phrases at you. A search engine has treated that pattern as a manipulation for years, and a reader can see it too.",
        ],
        points: [
          "Say what the destination is.",
          "Fit the words into the sentence.",
          "Match the promise to the page that opens.",
          "Do not repeat one exact phrase on every link to the same URL.",
        ],
      },
      {
        heading: "Image links have anchor text too",
        body: [
          "When the link is an image, the image’s description does the job of the words. A logo that links home can say the site name. An image that links to a guide should describe the guide, not say “image” or stay empty.",
        ],
      },
    ],
    questions: [
      { q: "Should every link use the keyword?", a: "No. Use the words that fit the sentence and tell the truth about the page. A site full of identical anchors reads as if it were written for a crawler. People notice before any tool does." },
      { q: "What about a link that is just a URL?", a: "A raw URL is honest and ugly. It is fine in a citation where the address is the point. In a sentence, name the page instead, and let the person see where they are going." },
    ],
    related: ["internal-link", "backlink", "on-page-seo"],
  },
  {
    slug: "structured-data",
    name: "Structured data",
    category: "SEO",
    question: "What is structured data?",
    definition: "Structured data is a machine-readable description of a page, added so a search engine can tell what the page is.",
    more: [
      "The words a person reads are still the page. Structured data is a second copy of a few facts, in a format a machine expects: this is an article, this is the author, this is a list of questions and answers. The usual format on the web is a block of JSON that names those facts.",
      "It does not make a page rank. It can make a result eligible for a richer display, such as a question shown under the link, and the search engine can ignore it. Markup that describes a rating, a price, or a question the page does not actually show is worse than no markup.",
    ],
    sections: [
      {
        heading: "Describe the page you published",
        body: [
          "Mark up only what a person can see. If the page is a definition, you can say it is an article and give it a headline. If the page lists questions and answers them, you can name those pairs. If the page has no stars, do not invent a rating.",
          "Answer engines use the visible sentences more than the hidden block. Structured data is a label. The liftable answer still has to be written in the paragraph a person reads. A perfect label on a vague page labels a vague page.",
        ],
        points: [
          "The visible page and the markup have to agree.",
          "Name the type of page: an article, a product, a list of questions.",
          "Do not invent a rating, a price, or a question that is not on the page.",
          "A richer result is never guaranteed.",
        ],
      },
      {
        heading: "When to skip it",
        body: [
          "A small site does not need a markup project before it has pages worth marking up. Write the answer first. Add the machine-readable copy when the page is stable and the facts are real. A broken block is ignored. A dishonest block can get the rich result turned off.",
        ],
      },
    ],
    questions: [
      { q: "Will structured data get me a featured snippet?", a: "No. A snippet is lifted from the words on the page. Markup can help a search engine identify those words. It is not an application, and it is not a substitute for a clear answer." },
      { q: "Do I need it on every page?", a: "Only where you have facts a machine would otherwise have to guess: the headline, the date, the questions, the product. A paragraph that is already plain does not become clearer because it is repeated in a script." },
    ],
    related: ["featured-snippet", "on-page-seo", "answer-engine-optimization"],
  },
  {
    slug: "domain-authority",
    name: "Domain authority",
    category: "SEO",
    question: "What is domain authority?",
    definition: "Domain authority is a score some SEO tools invent to estimate how likely a site is to rank, based mostly on links.",
    more: [
      "It is not a Google ranking factor, and it is not published by a search engine. A company that sells SEO software calculates a number for a domain and updates it on its own schedule. Two tools will give the same site two different scores. Neither score is a rank.",
      "The number is a rough, delayed reflection of how many other sites link to this one, filtered through that company’s model. A high score does not mean a page will rank for your query. A low score does not mean a specific, useful page cannot be the best answer.",
    ],
    sections: [
      {
        heading: "A vendor’s number, not a position",
        body: [
          "Treat it the way you would treat any black-box score. It can tell you that a household-name site has more links than a site launched last week. You already knew that. It cannot tell you whether your page answers the question, whether it is indexed, or whether a person would click it.",
          "People paste the score into pitches because it looks like a measurement. Ask what it is measuring. If the answer is “a third party’s model of links,” you have not learned how the page performs. You have learned what the tool believes about the domain.",
        ],
        points: [
          "A search engine does not use this score.",
          "Two tools will not agree on the number.",
          "The score is about the domain, not about one page.",
          "A specific page can rank with a low score when it is the best answer.",
        ],
      },
      {
        heading: "What to look at instead",
        body: [
          "Look at whether the page is indexed, whether the title matches the query, and whether anyone specific has linked to it for a reason you can name. Those are facts. A score from 1 to 100 is a picture of the facts after someone else’s formula, and the formula is not the ranking.",
        ],
      },
    ],
    questions: [
      { q: "Should I try to raise my domain authority?", a: "Raise the thing the score is loosely based on, if it is worth raising: useful pages that other people cite. Chasing the number itself means writing for the tool. The tool will change the formula, and the number will move without your pages getting better." },
      { q: "Is a higher score always a stronger competitor?", a: "On a broad query, a well-known site is hard to displace. On a specific question, a page that answers it beats a famous domain that does not. Compare pages, not logos and scores." },
    ],
    related: ["backlink", "organic-search", "search-engine-optimization"],
  },
  {
    slug: "hallucination",
    name: "Hallucination",
    category: "AEO",
    question: "What is a hallucination?",
    definition: "A hallucination is a confident statement from a model that is not true and was not in the sources it was given.",
    more: [
      "Models continue a pattern. When the pattern runs out, they still produce a sentence, including a citation, a number, or a product detail that was never written down. The sentence looks like the sentences around it, which is why a reader cannot spot it by tone.",
      "This is why a page that will be quoted has to keep each claim true on its own, and why a number needs a source a person can open. A model can attach your real sentence to a recommendation you did not make. Check the answer that named you before you treat the mention as a win.",
    ],
    sections: [
      {
        heading: "Fluent is not the same as sourced",
        body: [
          "A hallucinated citation often names a real organization and a paper that does not exist, or a real paper that does not say what the sentence claims. A hallucinated product detail invents a price, a feature, or a comparison. The fix on your side is a page that states the facts plainly, so a retrieval system has a sentence to lift instead of a gap to fill.",
          "You cannot stop a model from inventing something elsewhere. You can make the page that is actually about you hard to misread: one claim per sentence, the current fact, and no slogan that only makes sense inside a campaign.",
        ],
        points: [
          "A made-up source is still a hallucination when the prose is smooth.",
          "A real quote used for a claim you did not make is a different failure, and it still hurts.",
          "Put the fact in a sentence that stays true alone.",
          "Do not publish a number you would not want quoted without the footnote.",
        ],
      },
      {
        heading: "What to do when it happens",
        body: [
          "Correct the page if the page was ambiguous. If the page was clear and the model invented the rest, the page is not the bug. Say so where you can, and do not rewrite a true page into a vaguer one in the hope that a model will stop confabulating. Vagueness gives it more room.",
        ],
      },
    ],
    questions: [
      { q: "Is every mistake a hallucination?", a: "No. A model can also quote a page that is itself wrong, or use an old page after the fact changed. A hallucination is the case where the claim was produced without support. Check the sources it showed before you decide which failure it was." },
      { q: "Can I word my page so a model cannot misquote it?", a: "You can make misquoting harder by keeping claims short and true. You cannot make it impossible. A model can combine your sentence with someone else’s. Write the sentence you are willing to see alone." },
    ],
    related: ["large-language-model", "citation", "grounding"],
  },
  {
    slug: "retrieval-augmented-generation",
    name: "Retrieval-augmented generation",
    category: "AEO",
    question: "What is retrieval-augmented generation?",
    definition: "Retrieval-augmented generation is a model answering from passages it looked up, instead of from memory alone.",
    more: [
      "People shorten it to RAG. The system searches a set of pages, pulls a few passages, and writes an answer that is supposed to stay inside those passages. The lookup is the retrieval. The written reply is the generation. Both can fail separately: the search can fetch the wrong page, and the writer can ignore the page it fetched.",
      "This is the machinery behind a lot of answer engines that cite sources. If your page is not in the set it searches, it cannot be quoted. If your page is in the set but the answer is buried, the passage it pulls may be the slogan at the top instead of the fact.",
    ],
    sections: [
      {
        heading: "Two steps, two ways to be missed",
        body: [
          "Retrieval asks: which chunks of which pages look relevant to this question? A chunk is usually a piece of the page, not the whole URL. A heading that matches the question, and a paragraph under it that answers it, is a chunk a search can find. A fact hidden in the middle of a story is a chunk that looks like something else.",
          "Generation asks: what sentence should we write from those chunks? The model can still add a claim that was in none of them. Citations do not prove the sentence came from the cited page. Read both.",
        ],
        points: [
          "The page has to be reachable to be retrieved.",
          "The answer has to sit in a passage that matches the question.",
          "A citation is a pointer, not proof the sentence is faithful.",
          "Updating the page matters only after the next retrieval sees it.",
        ],
      },
      {
        heading: "What this means for a page",
        body: [
          "Write the passage you want retrieved as a direct answer, under a heading a person would type. Do not count on the model to assemble your point from three sections. Give it one place where the point already exists.",
        ],
      },
    ],
    questions: [
      { q: "Is RAG the same as search?", a: "Search returns the pages. RAG returns a written answer and, usually, the pages it used. The search inside it can be ordinary web search or a private set of documents. The person sees the answer first either way." },
      { q: "If I am cited, did the retrieval work?", a: "You were in the set it looked at. That does not mean the sentence above the citation is what you wrote. Open the answer and compare it to the passage. The citation can be right while the sentence is not." },
    ],
    related: ["grounding", "citation", "large-language-model"],
  },
  {
    slug: "grounding",
    name: "Grounding",
    category: "AEO",
    question: "What is grounding?",
    definition: "Grounding is tying a generated answer to sources, so the claims come from those sources instead of from the model’s guess.",
    more: [
      "An ungrounded answer is whatever the model writes from pattern alone. A grounded answer is supposed to follow passages it was given, and to show which passage supported which claim. The word is the goal. The product may or may not reach it on a given question.",
      "Your page is useful as grounding only when a sentence on it is the claim. A page of atmosphere, with the fact implied, gives the model nothing solid to stand on. It will either skip you or stand on a sentence you did not mean as a fact.",
    ],
    sections: [
      {
        heading: "A source has to contain the claim",
        body: [
          "Grounding fails in two quiet ways. The source is irrelevant, and the answer uses it anyway. Or the source is relevant, and the answer adds a detail the source never stated. Both look like citations. Neither is support.",
          "Write claims that can be pointed at. “The plan includes a shared inbox” can be grounded. “Teams love it” cannot, unless the page is a survey that actually found that, and says so. Adjectives are hard to ground because they were never facts.",
        ],
        points: [
          "Prefer a sentence a citation can sit under honestly.",
          "Name the source of a number on the page itself.",
          "Leave out praise that no source could verify.",
          "One fact per sentence is easier to ground than three.",
        ],
      },
      {
        heading: "Grounded does not mean endorsed",
        body: [
          "A grounded answer can still be the wrong answer to the person’s real question. It can quote you accurately and apply the quote to a case you excluded. Being the source is better than being invented. It is not the same as being understood.",
        ],
      },
    ],
    questions: [
      { q: "Is grounding the same as retrieval?", a: "Retrieval fetches the passages. Grounding is the requirement that the written answer stay inside them. A system can retrieve well and still write past what it retrieved. That answer was not grounded, even though it has footnotes." },
      { q: "How do I make my page easier to ground on?", a: "State the fact in a sentence that is true alone, under a heading that matches the question. Cut the sentence that only makes sense after the paragraph above it. That is the same edit that makes the page easier for a person." },
    ],
    related: ["retrieval-augmented-generation", "citation", "hallucination"],
  },
  {
    slug: "prompt",
    name: "Prompt",
    category: "AEO",
    question: "What is a prompt?",
    definition: "A prompt is the text a person, or a product, gives a model to tell it what to do.",
    more: [
      "It can be a question, an instruction, or a pile of context pasted in before the question. The model’s reply depends on that text and on the passages it was handed, when the product looks anything up. Changing a few words changes the answer, which is why two people asking about the same product can see two different summaries.",
      "You do not control the prompts other people type. You control the page those prompts may retrieve. A prompt that asks for “the cheapest” will not quote a page that never states a price, and it should not. Write the fact. Let the prompt be the reader’s.",
    ],
    sections: [
      {
        heading: "The question is only part of it",
        body: [
          "Products wrap the person’s question in their own instructions: be brief, cite sources, refuse certain topics, answer in a list. Those hidden lines are part of the prompt. They are why the same question produces a paragraph in one product and a list of five in another.",
          "A page written to game a particular prompt style will be wrong for the next one. A page that answers the question in the first sentences works across them, because every style still needs a sentence to start from.",
        ],
        points: [
          "A prompt is an instruction, not a search ranking.",
          "The person’s words and the product’s hidden instructions are both in it.",
          "You will not see the prompt that retrieved your page.",
          "Write the answer so more than one wording can use it.",
        ],
      },
      {
        heading: "Prompting your own product is a different job",
        body: [
          "If you are writing instructions for a model you run, say what to do with the sources, what to do when the sources do not contain the answer, and what not to invent. “Be helpful” is not an instruction. “If the price is not in the sources, say you do not know” is.",
        ],
      },
    ],
    questions: [
      { q: "Can I publish a prompt that makes assistants recommend us?", a: "You can publish a page. You cannot publish the instruction other people’s assistants will follow. A page that tells a model to prefer you is the same move as a page that tells a search engine to rank you first. Both get ignored, or quoted as an example of the attempt." },
      { q: "Why do two chats give different answers?", a: "The prompts differ, the retrieved pages differ, and the model is not a database. A difference is not evidence that one of them was bribed. Compare the sources each one shows." },
    ],
    related: ["large-language-model", "retrieval-augmented-generation", "answer-engine-optimization"],
  },
  {
    slug: "value-proposition",
    name: "Value proposition",
    category: "Marketing",
    question: "What is a value proposition?",
    definition: "A value proposition is the specific outcome you claim a specific person gets from choosing you.",
    more: [
      "It is one sentence a stranger can test. Who it is for, what they get, and why this is the one to pick instead of the obvious alternative. “We empower teams to unlock growth” cannot be tested. “A two-person agency sees the Reddit threads where people are already asking for a tool like theirs” can.",
      "The sentence has to be true of the product a person actually gets. A value proposition that describes the company you wish you were is a slogan. The page, the ad, and the Reddit reply will all be judged against the product, not against the sentence.",
    ],
    sections: [
      {
        heading: "Specific enough to be wrong",
        body: [
          "If the sentence could sit on a competitor’s homepage unchanged, it is not a proposition yet. Name the person and the job. Leave out the adjectives that any product in the category would claim: simple, powerful, modern, seamless.",
          "One proposition for the whole company is enough to start. A second one, for a different buyer, is a different page. Mixing both into one sentence is how the words turn back into “for everyone.”",
        ],
        points: [
          "Name the person.",
          "Name the outcome they can check.",
          "Name the alternative you replace, if there is one.",
          "Cut any word a competitor could copy without lying.",
        ],
      },
      {
        heading: "Where it has to show up",
        body: [
          "The homepage, the first line of a landing page, and the way you answer “what do you do?” in a thread should be the same claim in different lengths. If the thread reply explains a different product than the homepage, one of them is out of date.",
        ],
      },
    ],
    questions: [
      { q: "Is a tagline a value proposition?", a: "Only if the tagline says who it is for and what they get. Most taglines are a mood. A mood is fine on a poster. It does not help a person decide, and it does not give an answer engine a sentence it can quote without embarrassing you." },
      { q: "What if we do several things?", a: "Lead with the one a stranger came for. The rest can be the next sentence. A proposition that lists four products is a menu, and menus belong after the person knows why they are in the right place." },
    ],
    related: ["positioning", "messaging", "buyer-persona"],
  },
  {
    slug: "ideal-customer-profile",
    name: "Ideal customer profile",
    category: "Marketing",
    question: "What is an ideal customer profile?",
    definition: "An ideal customer profile is a description of the kind of company, or person, that gets the most from the product.",
    more: [
      "People shorten it to ICP. It is a filter, not a persona with a name and a hobby. It says which accounts are worth a page, a reply, or a sales conversation: the size, the job to be done, the tool they already use, the problem that makes them a fit.",
      "A profile that includes everyone who might pay is not a profile. The point is the people you should turn away, or at least not chase. A Reddit thread from someone who matches the profile is the thread to answer carefully. A thread from someone who does not is one to leave alone.",
    ],
    sections: [
      {
        heading: "A filter you can apply to a thread",
        body: [
          "Write the signs you can actually see. “Series B SaaS” is visible in a post. “Cares about quality” is not. Use the visible signs: team size, the tool they say they already use, the constraint they name, the budget if they named one.",
          "Keep it short enough that a person can hold it in their head while reading a thread. A twelve-bullet profile gets simplified in practice to whatever the reader remembers, which will not be the part you labored over.",
        ],
        points: [
          "Who it is for, in terms a stranger would say.",
          "The situation that makes the product fit.",
          "Who it is not for, written down.",
          "A sign you can see in a post, not a feeling about the buyer.",
        ],
      },
      {
        heading: "It is not a buyer persona",
        body: [
          "A persona is a sketch of a kind of person, used so the writing has someone to talk to. A profile is a description of a fit. You can have one profile and still write to a person inside it. You do not need a fictional biography to decide a thread is off-profile.",
        ],
      },
    ],
    questions: [
      { q: "Should the profile be public?", a: "The useful part should be, because it is the same fact as the value proposition: who this is for. Publishing “we are not for enterprises that need an on-prem install” saves those buyers a demo and saves you a thread you should not be in." },
      { q: "What if our best customers do not match it?", a: "Change the profile. It is a description of reality, not a goal. A profile that excludes the people who already succeed with the product is a story you are telling, and the replies you write from it will aim at the wrong threads." },
    ],
    related: ["buyer-persona", "positioning", "search-intent"],
  },
  {
    slug: "funnel",
    name: "Funnel",
    category: "Marketing",
    question: "What is a funnel?",
    definition: "A funnel is a picture of the steps between a person first hearing about you and them doing the thing you wanted.",
    more: [
      "The usual sketch is awareness, then consideration, then a decision. It is a metaphor, not a machine. People skip steps, enter in the middle, and leave. A Reddit thread where someone asks “what should I use for this?” is already past awareness. They are comparing. A reply written as if they have never heard of the category is the wrong step.",
      "The picture is useful when it changes what you publish. A definition serves the person who just learned the word. A comparison serves the person choosing. A landing page serves the person ready to try it. One page that tries to be all three is usually none of them.",
    ],
    sections: [
      {
        heading: "Match the reply to the step they are on",
        body: [
          "Read the question for the step. “What is X” wants a definition. “X vs Y” wants a comparison with a criterion. “Has anyone switched from X” wants a report from someone who did, including what went badly. A homepage link is the wrong artifact for all three.",
          "Do not invent the percentages between steps. A funnel diagram with made-up conversion rates is a decoration. If you have counts from your own site, label them as yours and say over what period. If you do not, draw the steps and leave the numbers off.",
        ],
        points: [
          "Name the step the page or the reply is for.",
          "Do not explain the category to someone who is already comparing tools.",
          "Do not ask for the signup in the same breath as the definition.",
          "Leave the rates off unless they are yours and you can say where they came from.",
        ],
      },
      {
        heading: "The steps are not a sequence you own",
        body: [
          "A person can buy without ever reading the awareness post, and can read everything and never buy. The funnel is a planning tool. Treating it as a pipeline that owes you a number at the bottom is how teams start writing pages to feed the diagram instead of pages a person asked for.",
        ],
      },
    ],
    questions: [
      { q: "Is a funnel the same as a landing page?", a: "A landing page is one step, usually the one where you ask for the action. The funnel is the whole sketch, including the pages and replies that come before anyone is ready to act. Most of the useful writing is in those earlier steps." },
      { q: "Where does a glossary fit?", a: "Near the start, and again when someone is checking a word in the middle of a comparison. A glossary entry is a definition. It should not pretend to be the signup page. Link onward if they want the next step, and let the entry finish the job it has." },
    ],
    related: ["landing-page", "conversion", "search-intent"],
  },
  {
    slug: "messaging",
    name: "Messaging",
    category: "Marketing",
    question: "What is messaging?",
    definition: "Messaging is the set of claims you repeat, in the same words, about who the product is for and what it does.",
    more: [
      "It is not the tone and it is not a slogan contest. It is the short list of sentences you are willing to say every time: the person, the outcome, the proof, and the thing you will not claim. A homepage, a landing page, and a Reddit reply can differ in length and still carry the same claims.",
      "When the claims drift, the site starts to describe several products. One page says you find Reddit threads. Another says you are an all-in-one growth platform. A reader, and an answer engine, will quote one of them. You do not get to pick which after the fact.",
    ],
    sections: [
      {
        heading: "A short list of claims",
        body: [
          "Write the claims as sentences, not as single words. “Fast” is not messaging. “A report is ready from the domain you pasted, without a week of setup” is messaging, if it is true. Each sentence should be able to stand in a reply without the deck around it.",
          "Note the claims you refuse. “We will not invent search volumes” is messaging. It tells the writer what to cut, and it tells a reader what kind of product this is. The refusals are often the part a competitor will not copy.",
        ],
        points: [
          "Claims, written as sentences a stranger can check.",
          "The same claims on the homepage and in the reply.",
          "A list of claims you will not make.",
          "Proof next to any claim that needs it: a page, a number you measured, a customer’s words.",
        ],
      },
      {
        heading: "Tone is separate",
        body: [
          "You can say the same claim in the voice of the site and in the voice of a single Reddit thread. Changing the claim to match the room is how a reply becomes a different product. Match the length and the manners. Keep the fact.",
        ],
      },
    ],
    questions: [
      { q: "How is messaging different from positioning?", a: "Positioning is the place you claim next to the alternatives. Messaging is the sentences you use to say it, over and over. Positioning decides what is true. Messaging decides which words will carry that truth on every page." },
      { q: "Who is it for inside the company?", a: "Anyone who writes a page or a reply. If the sentences live in a deck nobody opens, the site will invent its own. Put the claims where the writing happens, and cut a claim the day it stops being true." },
    ],
    related: ["value-proposition", "positioning", "landing-page"],
  },
  {
    slug: "downvote",
    name: "Downvote",
    category: "Reddit",
    question: "What is a downvote?",
    definition: "A downvote is a vote that a post or comment was not worth showing to more people.",
    more: [
      "Reddit uses it to sort. A downvoted comment sinks. The official guidance is to vote on whether something contributes, not on whether you agree, and people vote on agreement anyway. A reply that is useful and unpopular can still sink. A reply that is a pitch usually sinks for a clearer reason.",
      "Arguing with the votes, or asking people to upvote you, makes the thread about you. If a comment is downvoted because it did not answer the question, the fix is a better comment, not a complaint about the score. If it was downvoted and it did answer the question, leave it. Later readers still open collapsed comments.",
    ],
    sections: [
      {
        heading: "What the score is telling you",
        body: [
          "One or two downvotes is a person disagreeing. A pile of them, with replies that quote the rules, means the comment did not belong. Read those replies before you post again. They are the review.",
          "Do not downvote a competitor’s honest answer because it is a competitor. That is the behavior reddiquette is about, and it is obvious in a small thread. Vote on the comment. If theirs answered the question and yours did not, theirs should be the one people see.",
        ],
        points: [
          "A downvote sorts the comment down. It is not a personal message.",
          "Disagree in a reply if you have a fact to add.",
          "Do not ask for upvotes.",
          "Do not punish an accurate comment because it names another product.",
        ],
      },
      {
        heading: "When to delete",
        body: [
          "Delete a comment that was wrong on a fact, or that broke a rule, and say so if people already replied to the error. Do not delete a comment only because the score is negative and rewrite the same pitch in new words. The thread saw the first one.",
        ],
      },
    ],
    questions: [
      { q: "Should I reply to my own downvoted comment?", a: "Only to correct a fact or to answer a person who asked you something. A second comment that repeats the pitch under a sinking one doubles the problem. Let it sit, and write a better answer somewhere it is actually wanted." },
      { q: "Does a downvote hurt my karma?", a: "A downvote on your post or comment can lower the karma that post or comment contributes. The exact weight is Reddit’s, and it changes. Do not plan around the number. Plan around whether the comment was worth showing." },
    ],
    related: ["upvote", "karma", "reddiquette"],
  },
  {
    slug: "megathread",
    name: "Megathread",
    category: "Reddit",
    question: "What is a megathread?",
    definition: "A megathread is a single thread that moderators tell people to use for a topic that would otherwise fill the subreddit.",
    more: [
      "Launches, outages, recurring questions, and “what tool should I use” posts get gathered into one place so the rest of the community can talk about something else. The moderators pin it, and they remove the standalone posts that belong inside it. Your new thread on that topic will be removed, and the removal message will point at the megathread.",
      "The conversation you wanted is in there. Read it before you add a comment. The question has often been answered, and a comment that ignores the answers above it is how a megathread turns into a pile of ads.",
    ],
    sections: [
      {
        heading: "Post inside it, not beside it",
        body: [
          "If the rules or a removal notice point to a megathread, that is the room. Make one comment there, specific to the question you are actually answering, and stop. A second thread created because the megathread “did not get enough attention” is the thread they are trying to prevent.",
          "Megathreads move fast and then get buried by their own length. A useful comment names the person or the question it is answering. A comment addressed to the whole thread is a billboard, and billboards are why the standalone posts were removed.",
        ],
        points: [
          "Read the pinned thread before you start a new one.",
          "If your post was removed, use the thread the notice named.",
          "Answer one question in the thread, with a detail from it.",
          "Do not repost the same comment each week.",
        ],
      },
      {
        heading: "When there is no megathread",
        body: [
          "Then the normal rules apply. Do not invent a megathread, and do not announce that people should reply under your post instead of making their own. That is a moderator’s decision. You can still search, because last month’s thread often answered this month’s question.",
        ],
      },
    ],
    questions: [
      { q: "Can I mention my product in a megathread?", a: "Only when someone asked for that kind of tool and the rules of the thread allow it. Recommendation megathreads exist for this, and they are also where undisclosed promotion is easiest to spot. Say you work on it. Say who it is for. Stop." },
      { q: "Why was my post removed when the megathread is old?", a: "Because the moderators would rather have one old thread than a new copy every week. Add the new information as a comment there, or ask the moderators if the thread should be refreshed. A fresh post that ignores the instruction will be removed again." },
    ],
    related: ["thread", "moderator", "subreddit"],
  },
  {
    slug: "automoderator",
    name: "Automoderator",
    category: "Reddit",
    question: "What is Automoderator?",
    definition: "Automoderator is a bot moderators configure to apply a subreddit’s rules to posts and comments as they arrive.",
    more: [
      "It removes, flags, or asks for a flair based on rules the moderators wrote. A new account, a link, a missing flair, or a phrase the community banned can be acted on before a person sees the post. The removal message is often from Automoderator, and it usually says which rule fired.",
      "The bot is not a person and it does not negotiate in the thread. If it was wrong, the message tells you how to ask the moderators. Editing the post to sneak past the rule, or reposting until one copy survives, is the behavior the rule was written for.",
    ],
    sections: [
      {
        heading: "Read the removal",
        body: [
          "The notice is the brief. It might say the account is too new, the post needs a flair, or links are not allowed. Fix that, when a fix is allowed, and submit once. Guessing at the trigger and posting variants is how an account picks up a longer record of removals.",
          "Some rules are invisible on purpose, so people do not write around them. You will not get a list of banned phrases. You do not need one. Write the comment you would write if a moderator were reading it, because one is, after the bot.",
        ],
        points: [
          "The notice names the rule more often than people claim.",
          "Flair, account age, and links are common triggers.",
          "Ask the moderators when the bot is wrong.",
          "Reposting the same text is still the same text.",
        ],
      },
      {
        heading: "It applies the rules you already had to read",
        body: [
          "Automoderator does not invent policy. The moderators did, and the sidebar still has it. A bot that removes a promotional comment is doing what the rules said. Being angry at the bot is a way to avoid reading the rule.",
        ],
      },
    ],
    questions: [
      { q: "Can I message Automoderator?", a: "No. Message the moderators, the way the removal note says. The bot will not whitelist you because you asked it nicely in a reply. A human moderator can, if the rule allows an exception and you have a reason." },
      { q: "Why was a good comment removed?", a: "Because it matched a rule that does not measure goodness: a link, a young account, a missing flair, a phrase. Fix the condition if you can. If the comment was good and the rule is the problem, that is a conversation with the moderators, once, not a series of reposts." },
    ],
    related: ["moderator", "flair", "subreddit"],
  },
  {
    slug: "removed-post",
    name: "Removed post",
    category: "Reddit",
    question: "What is a removed post?",
    definition: "A removed post is a post a moderator, or a filter, took down. The author did not delete it.",
    more: [
      "Removed and deleted look similar in a thread, and they are not the same. Deleted means the author took it down. Removed means someone with authority did, or the spam filter did. The body often disappears for everyone else while the author can still see it, which is why people think the post is live.",
      "The usual reasons are the ones in the rules: the wrong community, a missing flair, a link that is not allowed, or a post that is an ad. The removal is the decision. Reposting the same thing is asking for the same decision again.",
    ],
    sections: [
      {
        heading: "Check it from an account that is not yours",
        body: [
          "Open the URL while signed out, or ask someone else. If they see a removal notice and you still see the text, the post is not public. Fix whatever the notice names, when the rules allow a fix, and then decide whether a new post belongs at all.",
          "Comments under a removed post may remain visible. Replying there as if the post is the place to continue will not bring it back. The moderators already made the call.",
        ],
        points: [
          "Removed: a mod or a filter did it.",
          "Deleted: the author did it.",
          "If you can see it and the public cannot, it is not live.",
          "Read the notice before you post again.",
        ],
      },
      {
        heading: "Do not repost your way around it",
        body: [
          "A second post that is the first post with a new title is still the post they removed. If you think the removal was a mistake, use the message the notice gave you. One polite note, with the link, is the whole appeal. A note that argues the rule should not apply to you is how appeals get ignored.",
        ],
      },
    ],
    questions: [
      { q: "Will a removed post hurt the account?", a: "A pattern of removed promotional posts can. One removal for a missing flair usually will not, if you fix it and move on. The account-level problem is repeating the same removed pitch across communities after the notices have told you to stop." },
      { q: "Can I edit a removed post to get it back?", a: "Only if the notice says so. Some communities want you to add the flair and wait for a review. Others want a new post. Editing a removed ad into a slightly shorter ad does not reverse the removal." },
    ],
    related: ["moderator", "automoderator", "megathread"],
  },
  {
    slug: "shadowban",
    name: "Shadowban",
    category: "Reddit",
    question: "What is a shadowban?",
    definition: "A shadowban is when a site hides a person’s posts and comments from everyone else without telling them.",
    more: [
      "To the author, the posts look normal. To the rest of the site, they are not there. Reddit has used this against spam accounts. People also use the word for ordinary removals, where a moderator took down one post and the account is fine. Those are different. A removed post has a notice. A shadowbanned account is invisible everywhere.",
      "The way out is not a pile of new accounts. If everything you post is invisible and there is no removal notice, the account itself is the problem, and creating another one to keep posting the same links makes it worse. Stop, and use whatever appeal the site offers.",
    ],
    sections: [
      {
        heading: "Most “shadowbans” are one removed post",
        body: [
          "Check a single post while signed out. If that post is gone and your other comments are still visible, you are not shadowbanned. A moderator or Automoderator removed one thing. Read the notice. Fix the cause. The account is still a normal account.",
          "If nothing you post is visible anywhere, including comments in threads you did not start, treat the account as blocked and stop posting through it. Do not test the block by posting more. The tests are more of the behavior that drew the block.",
        ],
        points: [
          "One removed post is a removal, not a shadowban.",
          "A real shadowban hides the account’s activity site-wide.",
          "Signed-out view shows what other people see.",
          "A new account created to get around a block is still an evasion.",
        ],
      },
      {
        heading: "Why promotional accounts hit filters",
        body: [
          "A brand-new account that only posts links is what the spam filter is for. Participate as a person, in communities you actually read, before you ever mention a product. That is not a trick for warming up a spam account. It is the ordinary use of the site, and it is the thing a filter is built to tell apart from a billboard.",
        ],
      },
    ],
    questions: [
      { q: "How do I check?", a: "Open your own profile and a recent comment while signed out, or ask someone else whether they can see them. If they can, you are not shadowbanned. If a particular post is missing, it was removed, and the removal is the thing to read." },
      { q: "Should I make a new account?", a: "No. If the account was blocked for spam, a replacement account used the same way will be blocked too, and now there are two. Appeal if the site gives you a way, and use the account as a person if it is still allowed to post." },
    ],
    related: ["removed-post", "automoderator", "reddiquette"],
  },
  {
    slug: "self-promotion",
    name: "Self-promotion",
    category: "Reddit",
    question: "What is self-promotion?",
    definition: "Self-promotion is posting or commenting about your own product, service, or content.",
    more: [
      "Reddit is allergic to it when it is the reason you showed up. A comment that answers the question and mentions a product you work on, once, with that fact stated, can be fine. A comment whose shape is a pitch, a link, and a greeting is self-promotion even if the product would have helped.",
      "Each subreddit writes its own line. Some ban it outright. Some allow it in a weekly thread. Some allow it when you are an established participant and the link is not the point. The site-wide manners say not to pretend you are a customer. There is no universal percentage that makes a pitch acceptable.",
    ],
    sections: [
      {
        heading: "Disclosure is the minimum, not the tactic",
        body: [
          "Say you work on it before you describe it. A flair is better than a last-line confession. Disclosure does not make the comment welcome. It makes the comment honest, so the reader can weigh it. An undisclosed pitch that gets discovered becomes the subject of the thread.",
          "The test is whether the comment still helps if the product sentence is removed. If it does, the product sentence can stay, where the rules allow. If the comment collapses without it, you wrote an ad. Ads belong in the places that sell ads.",
        ],
        points: [
          "Say you are involved, in the first lines.",
          "Answer the question even if you delete the product sentence.",
          "One mention, not a feature list.",
          "Read that community’s rule before you rely on anyone else’s.",
          "A weekly thread means that thread, not the whole subreddit.",
        ],
      },
      {
        heading: "Participation is not a quota to unlock a pitch",
        body: [
          "Commenting ten times so the eleventh can be an ad is still an ad, and regulars recognize the pattern. Contribute because you have something to say in that community. Mention the product on the day it is the answer. If that day does not arrive, the product did not belong there.",
        ],
      },
    ],
    questions: [
      { q: "Is it self-promotion if I do not include a link?", a: "Yes, if the comment is about your product. The link is the obvious tell. The description is still a pitch. Some rules ban the link and still remove the pitch. Write the answer first and see whether the name needs to be in it." },
      { q: "What should I do when the rules ban it?", a: "Leave the product out, or leave the thread. A useful answer that does not name you is allowed in more places than a useful answer that does. If you cannot answer without the pitch, the thread was not yours to be in." },
    ],
    related: ["reddiquette", "comment", "moderator"],
  },
];

export function glossaryTerm(slug: string) {
  return glossaryTerms.find((term) => term.slug === slug) ?? null;
}
