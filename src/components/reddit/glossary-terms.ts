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
    related: ["search-intent", "long-tail-keyword", "keyword-stuffing"],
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
    related: ["serp", "click-through-rate", "zero-click-search"],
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
    related: ["title-tag", "internal-link", "off-page-seo"],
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
    related: ["heading", "meta-description", "serp"],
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
    related: ["title-tag", "impression", "on-page-seo"],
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
    related: ["answer-engine", "grounding", "featured-snippet"],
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
    related: ["source", "backlink", "brand-mention"],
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
    related: ["token", "context-window", "citation"],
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
    related: ["case-study", "landing-page", "search-engine-optimization"],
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
    related: ["value-proposition", "competitor", "call-to-action"],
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
    related: ["audience", "ideal-customer-profile", "community-marketing"],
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
    related: ["call-to-action", "headline", "conversion"],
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
    related: ["wiki", "sidebar", "moderator"],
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
    related: ["permalink", "locked-thread", "subreddit"],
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
    related: ["ban", "automoderator", "report"],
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
    related: ["nsfw", "thread", "moderator"],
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
    related: ["username", "comment", "ama"],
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
    related: ["crawler", "noindex", "canonical-url"],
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
    related: ["duplicate-content", "redirect", "indexing"],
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
    related: ["breadcrumb", "on-page-seo", "backlink"],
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
    related: ["rich-result", "on-page-seo", "answer-engine-optimization"],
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
    related: ["paraphrase", "citation", "grounding"],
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
    related: ["passage", "citation", "large-language-model"],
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
    related: ["niche", "positioning", "buyer-persona"],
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
    related: ["reddiquette", "ban", "moderator"],
  },
  {
    slug: "crawler",
    name: "Crawler",
    category: "SEO",
    question: "What is a crawler?",
    definition: "A crawler is a program that fetches pages so a search engine can read them.",
    more: [
      "It starts from links it already knows and follows the ones it is allowed to fetch. If nothing links to a page, and you never submitted the URL, the crawler has no reason to visit. Fetching the page is not the same as keeping it. A crawler can read a URL and the index can still leave it out.",
      "Crawlers are not people. They do not sign in, they do not scroll a page that only fills in after a click, and they do not see text that is drawn into an image. The words have to be in the document it fetched.",
    ],
    sections: [
      {
        heading: "A visit is not a listing",
        body: [
          "The crawl is the fetch. Indexing is the decision to keep the page. Ranking is a later decision, one query at a time. A log that shows a crawler visited is only the first of those. It does not mean the page will be shown to anyone.",
          "A page behind a login, a page that only exists after a search on your own site, and a page blocked in the site’s instructions to crawlers will not be fetched. Fix the block before you rewrite the title.",
        ],
        points: [
          "A crawler follows links and submitted URLs.",
          "It can only read the document it was given.",
          "A fetch does not promise a place in the index.",
          "Blocking the crawl means the page cannot be listed later.",
        ],
      },
      {
        heading: "Do not hide the page and then wonder",
        body: [
          "Teams block crawlers to keep a staging site out of results, then forget the block on the real site. If a public page should be findable, the crawler has to be allowed to fetch it. The instructions file is a request about fetching, not a place to store secrets. Anything you did not want read should not be on a public URL.",
        ],
      },
    ],
    questions: [
      { q: "How often will a crawler come back?", a: "There is no schedule you can set and trust. Pages that change and earn links are fetched more often than pages nobody links to. You can ask for a look at one URL. You cannot book a weekly visit." },
      { q: "Is a crawler the same as an answer engine?", a: "No. A crawler fetches pages for an index. An answer engine writes a reply, often after looking up passages from pages that were already fetched. If the crawler never got the page, the answer engine cannot quote it either." },
    ],
    related: ["indexing", "robots-txt", "sitemap"],
  },
  {
    slug: "robots-txt",
    name: "Robots.txt",
    category: "SEO",
    question: "What is robots.txt?",
    definition: "Robots.txt is a public file that tells crawlers which parts of a site they are asked not to fetch.",
    more: [
      "It sits at the root of the site. A disallow line names a path. Well-behaved crawlers skip that path. The file is a request, not a lock. It does not hide a page from a person who has the URL, and it does not remove a page that is already indexed.",
      "The usual accident is disallowing the whole site and then wondering why nothing is indexed. The other accident is disallowing a page you meant to keep out of the index with a noindex tag. If the crawler is not allowed to fetch the page, it never sees the tag that asked it not to keep the page.",
    ],
    sections: [
      {
        heading: "A request about fetching",
        body: [
          "Use it for paths a crawler should not spend time on: internal search results, filtered copies of the same list, a staging host you do not want fetched. Do not use it as a privacy control. The file itself is public, and the pages it names can still be opened by anyone who knows the address.",
          "Leave the pages you want in the index fetchable. A sitemap can list them. The links on the site should point at them. Robots.txt does not promote a page. It only stays out of the way, or it blocks the way.",
        ],
        points: [
          "Disallow means “please do not fetch this path.”",
          "The file is public. Do not put secrets in it.",
          "A blocked page can remain in the index if it was already there.",
          "A blocked page cannot be noindexed, because the tag is never read.",
        ],
      },
      {
        heading: "Check it before you blame the writing",
        body: [
          "If a public page will not appear, open the file and read what you asked crawlers to skip. A single slash in the wrong rule can block the site. Fix the rule, then ask for the URL to be fetched again. Rewriting the title does nothing while the fetch is refused.",
        ],
      },
    ],
    questions: [
      { q: "Will robots.txt keep a page off Google?", a: "It asks crawlers not to fetch the page. A page that was never fetched usually will not be indexed. A page that was already indexed can stay, sometimes with no description, because the engine was told not to look again. To drop a page you still need it fetched, with a tag that says not to keep it, or you need the page gone." },
      { q: "Should every site have one?", a: "A real site should have a file that does not block the public pages by mistake. An empty file, or a file that only blocks paths you truly do not want fetched, is enough. A copied file from a staging site is how launches disappear." },
    ],
    related: ["crawler", "noindex", "sitemap"],
  },
  {
    slug: "sitemap",
    name: "Sitemap",
    category: "SEO",
    question: "What is a sitemap?",
    definition: "A sitemap is a file that lists the URLs you would like a search engine to know about.",
    more: [
      "It is a hint, not a queue you control. Listing a URL asks for a look. It does not get the page indexed, and it does not get the page ranked. A sitemap full of thin pages, copies, and URLs that redirect does not make those pages worth keeping.",
      "The list should be the pages a stranger might search for: the definition, the guide, the product page. Leave out thank-you pages, filtered views, and anything robots.txt tells crawlers not to fetch. A URL in both places is a contradiction.",
    ],
    sections: [
      {
        heading: "A list, not a ranking lever",
        body: [
          "Submit the file in the search engine’s tools for site owners if you have them, and mention it in robots.txt so a crawler can find it. Then stop treating the submission as a milestone. The next check is whether the important URLs were fetched and kept.",
          "Keep the list current. A sitemap that still names last year’s URLs, or that names pages which now redirect, wastes the fetch on addresses you do not want. The canonical address is the one that belongs in the file.",
        ],
        points: [
          "List the canonical URL of each page you want known.",
          "Leave out pages you do not want indexed.",
          "Do not list a URL that robots.txt blocks.",
          "A listing is a request for a crawl, not a place in the results.",
        ],
      },
      {
        heading: "Links still matter more",
        body: [
          "A crawler discovers most pages from links. A sitemap helps with pages that are new or poorly linked. It is not a substitute for an internal link from a page that is already findable. If the only mention of a new guide is the sitemap, add a link a person can follow.",
        ],
      },
    ],
    questions: [
      { q: "Do I need a sitemap for a small site?", a: "It helps, and it is not what makes the site rank. A handful of pages, each linked from the homepage, will be found without one. Add the file so a new page is not depending on you remembering to link it." },
      { q: "Why is a URL in the sitemap still not indexed?", a: "Because the list is not a command. The page may be a copy, too thin to keep, or blocked. Read the URL that was skipped. The sitemap did its job by naming it. The page still has to be worth storing." },
    ],
    related: ["crawler", "indexing", "canonical-url"],
  },
  {
    slug: "noindex",
    name: "Noindex",
    category: "SEO",
    question: "What is noindex?",
    definition: "Noindex is an instruction on a page that asks a search engine not to keep that page in its index.",
    more: [
      "It belongs on pages a stranger should not find by searching: a thank-you page, an internal result, a copy of an article that has a real home elsewhere. The tag has to be on a page the crawler is allowed to fetch. A robots.txt block hides the tag, so the page can stay indexed.",
      "Noindex does not delete the page. People with the link can still open it. It asks that the page not be offered as a search result. Use it when the page should exist and should not be listed. If the page should not exist, redirect it or remove it.",
    ],
    sections: [
      {
        heading: "Keep it out of results, not off the site",
        body: [
          "Put the instruction in the page’s HTML, or in the response header, and leave the URL fetchable. Then give the crawler time to come back and see it. A page does not drop the moment you add the tag. It drops after a fetch that reads the tag.",
          "Do not noindex a page you hope will rank. Teams do this by copying a layout from a private section and shipping the tag with it. If the page is a definition you want found, the tag should not be there. View the source of a page that will not appear before you rewrite the prose.",
        ],
        points: [
          "The crawler must be allowed to fetch the page.",
          "The tag asks not to store the page, not to hide the URL.",
          "Thank-you pages and copies are the usual fit.",
          "A page you want ranked should not carry the tag.",
        ],
      },
      {
        heading: "Noindex is not canonical",
        body: [
          "A canonical tag points at the preferred copy and can leave the other URLs in play as hints. Noindex says this URL should not be listed at all. If two addresses serve the same article, canonicalize the copy. If a URL should never be a result, noindex it, and do not also block the crawl.",
        ],
      },
    ],
    questions: [
      { q: "How do I know it worked?", a: "After a crawler has fetched the page again, search for the exact URL. A page that is gone from that search has been dropped. There is no instant switch. If it is still listed, the tag may be missing, or the crawler may not have been back." },
      { q: "Will noindex hurt the rest of the site?", a: "Not by itself. It keeps one URL out. A sitewide tag, copied into every layout, keeps the whole site out. Check a page you care about before you assume the tag is only on the thank-you screen." },
    ],
    related: ["indexing", "robots-txt", "canonical-url"],
  },
  {
    slug: "alt-text",
    name: "Alt text",
    category: "SEO",
    question: "What is alt text?",
    definition: "Alt text is the written description of an image, for a person who cannot see it and for a crawler that cannot.",
    more: [
      "It is read aloud by a screen reader and shown when the image fails to load. A search engine uses it to know what the image is. The description should say what the image shows, in a sentence, if the image is doing work on the page. A decorative line or a spacer can have an empty description so it is skipped.",
      "Stuffing the description with keywords makes it useless to the person who hears it. “Chart of weekly signups” is alt text. “Best signup growth SEO tool free trial” is a pile of words where a description should be. Write it for the person who cannot see the picture.",
    ],
    sections: [
      {
        heading: "Describe the picture, or say nothing",
        body: [
          "If the image is the point, the text should carry the point: the label on the chart, the words in a screenshot, the thing a diagram is showing. Repeat the surrounding sentence only when the image adds nothing those words missed.",
          "If the image is a logo that is also a link, the description can be the name of the destination. If the image is a border, leave the description empty. An empty description is a choice. A missing description on a meaningful image is a gap.",
        ],
        points: [
          "Say what the image shows, not what you wish the page ranked for.",
          "Include words that are only visible inside the image.",
          "Leave decorative images with an empty description.",
          "Do not repeat the same phrase on every image.",
        ],
      },
      {
        heading: "It will not rank a thin page",
        body: [
          "Alt text helps an image be understood. It does not turn a page with no answer into an answer. Write the page. Describe the images that carry information. Skip the project of writing a keyword under every icon in the navigation.",
        ],
      },
    ],
    questions: [
      { q: "Does every image need alt text?", a: "Every image that means something does. Decorative images should be marked so assistive tools skip them, which is an empty description, not a missing one. Icons that are links need a name, because the link otherwise has no words." },
      { q: "Can I hide keywords in alt text?", a: "You can, and you should not. The text is read to people. A string of queries is audible, and it does not make the page a better answer. Describe the image or leave it." },
    ],
    related: ["on-page-seo", "crawler", "title-tag"],
  },
  {
    slug: "redirect",
    name: "Redirect",
    category: "SEO",
    question: "What is a redirect?",
    definition: "A redirect sends a person, and a crawler, from one URL to another.",
    more: [
      "Use one when a page has moved and the old address should not exist anymore. The permanent kind tells a search engine the new address is the one to keep. A temporary kind says the move is short. People use a permanent redirect for a redesign and then change their mind, which is how the old URL gets forgotten while the new one is still settling.",
      "A redirect is not a canonical tag. The tag leaves the person on the copy and only suggests which URL to list. A redirect moves them. If the old URL should not be opened, redirect it. If both URLs have to stay, canonicalize. Do not chain three hops when one will do. Each extra hop is a chance for the crawler, or the person, to stop.",
    ],
    sections: [
      {
        heading: "Point the old address at the new one",
        body: [
          "When you change a slug, redirect the old URL to the new one. Links from other sites still use the old address. A redirect is how those links keep their value instead of landing on a missing page. The destination should be the page that replaced it, not the homepage, unless the old page truly has no successor.",
          "Sending every retired URL to the homepage looks tidy and tells a search engine the homepage is a substitute for articles it is not. Those old URLs are better as a redirect to the closest current page, or as a real “gone” response when nothing replaced them.",
        ],
        points: [
          "Permanent when the move is the new home of the page.",
          "Temporary when the original URL will come back.",
          "One hop, to the page that replaced it.",
          "Do not send a dead article to the homepage by default.",
        ],
      },
      {
        heading: "Check the address you publish",
        body: [
          "Internal links should use the final URL, not the old one. A site that links to addresses which immediately redirect is making every click take the long way, and it is a sign the move was never finished. Update the links. Keep the redirect for everyone else.",
        ],
      },
    ],
    questions: [
      { q: "Will a redirect keep the old page’s rank?", a: "It can pass the signals associated with the old URL to the new one. It does not guarantee the new page will sit where the old one sat. The new page still has to be the same subject. A redirect from a popular guide to an unrelated homepage keeps neither the reader nor the place in the results." },
      { q: "How is this different from a canonical tag?", a: "A redirect moves the person. A canonical tag does not. Use a redirect when only one URL should open. Use a canonical tag when a second URL has to keep working and you still want one of them listed." },
    ],
    related: ["canonical-url", "indexing", "internal-link"],
  },
  {
    slug: "rich-result",
    name: "Rich result",
    category: "SEO",
    question: "What is a rich result?",
    definition: "A rich result is a search result that shows more than a title, a link, and a description.",
    more: [
      "The extra part might be a question and its answer, a price, a set of steps, or a rating. Structured data can make a page eligible for that display. It does not award it. The search engine decides, and it can stop showing the extra part without notice.",
      "A rich result is not a featured snippet, though both sit in the same results page and both can answer the person before they click. A snippet is a quote lifted from the page. A rich result is a format built from facts the page marked up, or from facts the engine already trusts.",
    ],
    sections: [
      {
        heading: "Eligible is not selected",
        body: [
          "Mark up only facts a person can see on the page. A rating you did not collect, a price the page does not show, and a question the page does not answer are how rich results get turned off. The display is a privilege the engine can revoke.",
          "Chase the result only when the page is already a clear answer of that type. A recipe page can earn a recipe display. A definition does not become a product because you added product markup. Match the type to the page.",
        ],
        points: [
          "The extra display is never owed to you.",
          "The markup and the visible page have to say the same thing.",
          "Do not invent a rating or a price to qualify.",
          "A plain result that answers the query is still a success.",
        ],
      },
      {
        heading: "Do not write the page for the decoration",
        body: [
          "The title and the first paragraph still decide whether a person trusts the result. A row of stars on a page that does not answer the question gets the click and then the bounce. Build the answer. Add the markup when the facts are real and stable.",
        ],
      },
    ],
    questions: [
      { q: "Why does my markup not show as a rich result?", a: "Because eligibility is the most it can buy. The page may be valid and still not be chosen. Check that the facts are visible, that the URL is indexed, and that the type matches the page. After that, the decision is the search engine’s." },
      { q: "Are stars a ranking boost?", a: "Treat them as a way a result can look different, not as a lever you should plan a rank around. A fake rating is a good way to lose the display. A real rating on a weak page does not make the page the best answer." },
    ],
    related: ["structured-data", "featured-snippet", "serp"],
  },
  {
    slug: "passage",
    name: "Passage",
    category: "AEO",
    question: "What is a passage?",
    definition: "A passage is the piece of a page a retrieval system pulls out and hands to a model.",
    more: [
      "The model often never sees the whole URL. It sees a chunk: a heading and the paragraph under it, or a slice of the page that looked similar to the question. If the fact is split across three sections, the chunk that gets pulled may contain none of the conclusion.",
      "This is why a heading should be the question, and the first sentences under it should be the answer. A passage that starts with a story and ends with the point will be retrieved as the story. The point never travels.",
    ],
    sections: [
      {
        heading: "Write the chunk you want quoted",
        body: [
          "One idea under each heading. The first sentences state it in a way that stays true if the heading is all the context the model keeps. Lists stay lists, because a list is already a set of passages with a shape.",
          "Do not count on the introduction to rescue a later section. The introduction may be a different chunk, retrieved for a different question, or not retrieved at all. Each section has to be able to stand as the thing that was found.",
        ],
        points: [
          "A heading plus the paragraph under it is a typical passage.",
          "Put the answer in the first sentences of that paragraph.",
          "Keep one claim in the passage, true on its own.",
          "Do not hide the fact in the last line of a long story.",
        ],
      },
      {
        heading: "A passage is not the page",
        body: [
          "You can be retrieved and still be misread, because the chunk was the wrong slice or the model added a sentence the slice does not contain. Being the passage they pulled is the goal of the writing. It is not a guarantee the answer above the citation is yours.",
        ],
      },
    ],
    questions: [
      { q: "How long should a passage be?", a: "Short enough that the answer is not diluted, and long enough that the sentence is true. A heading and a few sentences is a useful size. A page that is one unbroken block gives the system nothing to cut on, so it will cut anyway, in a place you did not choose." },
      { q: "Is a passage the same as a featured snippet?", a: "A snippet is one kind of lifted passage, shown on a results page. Retrieval uses the same idea more broadly: a piece of the page, not the whole page, becomes the material for an answer. Write for both by making each section quotable." },
    ],
    related: ["retrieval-augmented-generation", "grounding", "featured-snippet"],
  },
  {
    slug: "context-window",
    name: "Context window",
    category: "AEO",
    question: "What is a context window?",
    definition: "A context window is the amount of text a model can take in at once, including the question and the passages it was given.",
    more: [
      "The limit depends on the model and the product. A long page will not be poured in whole. Something gets cut: the middle, the end, or every section except the one that matched the question. You do not get to pick the cut. You get to put the answer where a short excerpt still contains it.",
      "Instructions, the person’s question, and the retrieved passages all share the same window. A product that pastes five pages in front of the question has less room for yours. The passage that is specific to the question is the one that earns the room.",
    ],
    sections: [
      {
        heading: "Assume your page will be shortened",
        body: [
          "Write the claim in the first sentences under the heading that names it. A model that only received that heading and those sentences should still have the fact. A claim that requires the reader to have finished the previous section will not survive the cut.",
          "Repeating the claim in slightly different words, so it survives no matter which slice is kept, makes a page worse for a person. One clear statement in the right place beats three diluted ones.",
        ],
        points: [
          "The window is shared by the question, the instructions, and the sources.",
          "The limit is the model’s, and it is not one number for every product.",
          "A page longer than the window will be cut.",
          "The answer has to live inside the piece that is kept.",
        ],
      },
      {
        heading: "Longer is not more likely to be used",
        body: [
          "Adding background so the page “has more context” often pushes the answer past the part that gets retrieved. Context for a model is the passage it was handed, not the length of the URL. Make the passage complete. Let the rest of the page be for the person who clicked.",
        ],
      },
    ],
    questions: [
      { q: "Should I publish a short page so it fits?", a: "Short enough that each section is a complete answer. Not so short that the page is a slogan. A person who clicks still wants the explanation. The window is a reason to structure the page, not a reason to delete the useful parts." },
      { q: "Can I know the exact limit?", a: "For a model you run, the provider tells you. For someone else’s answer engine, you will not see the limit or which slice of your page was included. Write as if a heading and the paragraph under it is all that traveled, because often it is." },
    ],
    related: ["passage", "large-language-model", "prompt"],
  },
  {
    slug: "brand-mention",
    name: "Brand mention",
    category: "AEO",
    question: "What is a brand mention?",
    definition: "A brand mention is your name appearing on a page or in an answer, whether or not it is linked.",
    more: [
      "A mention without a link is still a mention. People say the name in a thread, a comparison, or a generated answer, and a reader sees it. A backlink is a mention that is also a link another site published. An answer-engine citation is a mention the product attached to a sentence. Count them separately, because they are different events.",
      "Being named is not being recommended. A mention can be a complaint, a correction, or a list you did not belong on. Read the sentence. “Acme is the one people regret switching to” is a mention. It is not a win, and it is not something to celebrate in a report.",
    ],
    sections: [
      {
        heading: "The sentence matters more than the name",
        body: [
          "Collect the mention with the words around it and the date. “We were mentioned” without the sentence is how a complaint gets filed as awareness. If the sentence is wrong, fix your page when your page caused the misreading. If the sentence is someone else’s opinion, leave it, or answer it where they asked.",
          "Do not buy mentions. A page that lists fifty tools for a fee is a directory, and a reader can tell. A mention you earned is someone else deciding the name belonged in the answer. You cannot order that and still call it a recommendation.",
        ],
        points: [
          "A mention can exist without a link.",
          "A link from another site is a backlink, which is a separate fact.",
          "A citation in a generated answer is a third fact.",
          "Keep the sentence, not just the count.",
        ],
      },
      {
        heading: "You do not control the wording",
        body: [
          "People will shorten the name, misspell it, and attach it to a feature you do not have. The page they could have quoted should make the real claim easy to lift. Chasing every wrong mention by rewriting your own site produces a page aimed at last week’s error.",
        ],
      },
    ],
    questions: [
      { q: "Do mentions help me rank?", a: "A link can. A bare mention is not a link, and it is not a ranking dial you should plan around. It matters because a person, or a model, saw the name in a context. Judge that context. Do not add the mention to a chart and call the chart authority." },
      { q: "Should I ask people to mention us?", a: "Ask them to describe what happened if they are a customer and they want to. Do not hand them a sentence to paste. A pasted sentence is an ad with their name on it, and it reads that way in a thread." },
    ],
    related: ["citation", "backlink", "generative-engine-optimization"],
  },
  {
    slug: "social-proof",
    name: "Social proof",
    category: "Marketing",
    question: "What is social proof?",
    definition: "Social proof is evidence that other people have already chosen, used, or recommended something.",
    more: [
      "A named customer describing a result they got is social proof. A logo wall of companies that once had a conversation with sales is not, unless those companies are actually customers and you can say so. A quote you rewrote until it sounded better is not proof. It is copy.",
      "On Reddit the proof is the thread itself: someone who does not work for you saying the tool did the job, including what it did not do. You cannot manufacture that by posting it yourself. You can be useful enough that a person writes it without being asked.",
    ],
    sections: [
      {
        heading: "A source a reader can check",
        body: [
          "Name the person and the situation, and only with their permission. “A two-person agency used it to find threads they were missing” is proof if that agency exists and agreed. “Teams love it” is a mood. Moods do not survive a reader who asks who.",
          "Numbers need the same treatment. “Used by teams at a handful of agencies we can name” is a fact you can stand behind. A precise-looking count you did not measure is a lie with a digit in it. Leave the digit out.",
        ],
        points: [
          "Name the source, or do not call it proof.",
          "Use their words, not a polished version they did not say.",
          "A logo implies a customer. Do not imply it if they are not.",
          "A complaint you leave visible is more believable than a page of praise.",
        ],
      },
      {
        heading: "Proof is not a section you fill",
        body: [
          "If you do not have it yet, do not invent the section. A new product can say who it is for and what it does. An empty testimonial slot filled with a made-up first name is the fastest way to lose the reader who was willing to try something new.",
        ],
      },
    ],
    questions: [
      { q: "Is a star rating social proof?", a: "Only when a person can see that real customers left the ratings and the ratings were not filtered to the happy ones. A rating you computed yourself, or a widget with no reviews behind it, is a graphic. Say how many people rated it and where, or do not show the stars." },
      { q: "Can I quote a Reddit comment?", a: "Quote it with the thread, the way you would quote any public remark, and do not rewrite it into an endorsement it was not. A comment that says “this almost worked” is not a comment that says “this is the one.” Link the thread so the person can read the line in place." },
    ],
    related: ["citation", "positioning", "brand-mention"],
  },
  {
    slug: "objection",
    name: "Objection",
    category: "Marketing",
    question: "What is an objection?",
    definition: "An objection is the reason a person gives for not choosing you, or for not believing the claim.",
    more: [
      "It shows up as a sentence in a thread more often than as a line in a survey. “We already have a spreadsheet.” “This sounds like the last tool that spammed us.” “I do not want to connect my account.” Those are the objections. A page that pretends they do not exist is the page a skeptical reader leaves.",
      "Answer the objection with a fact, or admit the limit. “It does not post for you” answers a real fear. “We handle everything seamlessly” answers nothing, and it confirms the fear. The threads where people complain are a list of objections you did not have to invent.",
    ],
    sections: [
      {
        heading: "Use the words they already used",
        body: [
          "Write the objection as the person said it, then answer that sentence. A heading that is the objection is easier to find than a heading called “Why us.” The answer belongs in the first sentences under it, the same way a definition does.",
          "Do not collect objections and then soften them until the answer is easy. If the honest answer is “not for teams that need an on-prem install,” that is the answer. The person who needed the install will leave, which is the point of saying it.",
        ],
        points: [
          "Quote the objection in their words.",
          "Answer it with a fact or a limit.",
          "Put the answer where a person scanning can see it.",
          "A thread full of the same doubt is the page you have not written.",
        ],
      },
      {
        heading: "An objection is not an attack to defeat",
        body: [
          "In a thread, acknowledge the reason and add what you know. Do not pile on reasons they are wrong. They told you the constraint. A reply that respects the constraint and still has something useful will be read. A reply that opens by dismissing it will not.",
        ],
      },
    ],
    questions: [
      { q: "Should the homepage list objections?", a: "List the ones a buyer actually raises, in their words, with the true answer. Three is plenty. A page of twelve rehearsed objections reads like a script. If you do not have a true answer yet, do not write a fake one." },
      { q: "Where do I find them?", a: "In the replies under posts where people are already comparing options, and in the reasons your own buyers hesitated. Write those sentences down. They are more useful than a brainstorm in a conference room, because someone already said them." },
    ],
    related: ["positioning", "search-intent", "social-listening"],
  },
  {
    slug: "distribution",
    name: "Distribution",
    category: "Marketing",
    question: "What is distribution?",
    definition: "Distribution is how a piece of writing actually reaches the people it was for.",
    more: [
      "Publishing is putting the page on your site. Distribution is the path from that page to a person who did not already know you: a search result, a thread where the question was asked, a newsletter someone opted into, a link another site chose to make. A post with no path is a file on a server.",
      "The path has to be one you are allowed to use. A useful reply in a thread where the question was asked is distribution. The same reply pasted into ten communities is spam. Buying a mention and calling it a partnership is a purchase. Name the path honestly so you know which one you are counting on.",
    ],
    sections: [
      {
        heading: "Name the path before you write",
        body: [
          "A glossary entry is distributed by search and by links from the rest of the site. A reply is distributed by the thread, and only if it is allowed there. A landing page is distributed by the places that link to it. If you cannot name the path, the piece is a draft, not a plan.",
          "One path done properly beats a list of channels. “We will be everywhere” means the piece was not written for anywhere. Write it for the path: the query, the thread, or the person who asked to hear from you.",
        ],
        points: [
          "Search is a path if the page answers a query.",
          "A thread is a path if you are answering the person who asked.",
          "A link from someone else is a path you earn.",
          "Posting the same thing in many rooms is not a path. It is a pattern people report.",
        ],
      },
      {
        heading: "Distribution is not a hack",
        body: [
          "There is no sequence of accounts, posts, and times that makes an unwanted pitch welcome. The work is the piece and the one place it belongs. If that place does not want promotional posts, the piece has to be useful without the pitch, or it belongs on your own site.",
        ],
      },
    ],
    questions: [
      { q: "Is publishing on our blog distribution?", a: "Only after someone who was not already on the site can reach it. A post linked from the homepage and written for a query people type has a path. A post that is only visible if you already have the URL does not, yet." },
      { q: "What counts as a failed distribution plan?", a: "A plan that lists channels and does not say why a specific person on that channel would see this piece and want it. “Reddit” is not a path. “This thread, where they asked for a way to see which communities already discuss the problem” is a path." },
    ],
    related: ["content-marketing", "community-marketing", "organic-search"],
  },
  {
    slug: "offer",
    name: "Offer",
    category: "Marketing",
    question: "What is an offer?",
    definition: "An offer is the specific thing you ask a person to accept, and what they get if they do.",
    more: [
      "“Start free” is not an offer until the sentence says what starts and what it costs later. “We will read the site and list communities where people are already asking” is an offer. A person can picture the result and decide. A verb with no object is a button, not an offer.",
      "The offer belongs where the person is ready for it. A definition page can end by saying what the product does and linking onward. It should not open with a demand to sign up. A thread can mention the offer once, when it is the answer, and the rules allow it. The offer does not get more persuasive by being repeated.",
    ],
    sections: [
      {
        heading: "Say what they get",
        body: [
          "Name the thing, the person it is for, and the limit. “A list of public threads for the domain you paste. You post the replies yourself. We do not post them.” That is an offer a skeptical reader can accept or refuse. “Unlock growth” is a refusal to say.",
          "Match the offer to the step they are on. A person who just learned the word needs the definition. A person comparing tools needs the difference. The signup is for the person who already decided the difference matters. One page can point to the next. It should not shout all three.",
        ],
        points: [
          "Name the thing they receive.",
          "Name what it costs, including “free until you need the paid part.”",
          "Name the limit, so the offer is not a surprise later.",
          "Ask for the action after the reason, not before it.",
        ],
      },
      {
        heading: "An offer you cannot keep",
        body: [
          "If the button says the report is ready in a minute and it is not, the offer was a lie. Write the offer from the product a person actually gets this week. A future feature is not an offer. It is a plan, and it belongs in a sentence that says it is not ready.",
        ],
      },
    ],
    questions: [
      { q: "Is a call to action the same as an offer?", a: "The call to action is the ask: the button, the reply, the next step. The offer is what they get for saying yes. A button without an offer is “submit.” An offer without a next step is a description. You need both, in that order of clarity." },
      { q: "Should every page make the offer?", a: "Every page should make the next step obvious. The full offer belongs on the page where a person is deciding. A glossary entry that repeats the signup pitch in every section is no longer a definition, and it will not be quoted as one." },
    ],
    related: ["call-to-action", "value-proposition", "landing-page"],
  },
  {
    slug: "ban",
    name: "Ban",
    category: "Reddit",
    question: "What is a ban?",
    definition: "A ban is a moderator, or Reddit, blocking an account from posting in a community or on the site.",
    more: [
      "A subreddit ban stops you in that community. You can usually still read it, and you can still use the rest of the site. A site-wide ban is Reddit’s, and it is a different event. A removed post is neither. One post was taken down. The account can still participate.",
      "The notice tells you which it was, and often how to appeal. Appeal once, with the link and a short account of what happened. A second account created so you can keep posting in a community that banned you is ban evasion. Communities treat that as a worse offense than the original post.",
    ],
    sections: [
      {
        heading: "Read which door was closed",
        body: [
          "A ban message from the moderators is about their community and their rules. Fixing it means following their appeal path, not reposting from the same account. A message from Reddit is about the site. Those go through Reddit’s process, not through a note to one subreddit’s mods.",
          "Do not argue the ban in a different community. The other room did not ban you, and it does not want the dispute. If the ban was for promotion, the lesson is about the promotion. The next community has the same allergy.",
        ],
        points: [
          "A subreddit ban is one community.",
          "A site-wide suspension is Reddit’s decision.",
          "A removed post is not a ban.",
          "A new account used to get back in is evasion, not a fresh start.",
        ],
      },
      {
        heading: "Appeal once",
        body: [
          "Say what you posted, say you read the rule, and say what you will do differently if they let you back. Insulting the moderators, or sending the same note every day, closes the appeal. Some bans are permanent and say so. Believe the message.",
        ],
      },
    ],
    questions: [
      { q: "Can I ask why I was banned?", a: "Yes, once, through the message the ban gave you. The mods do not owe you a debate. If the message already names the rule, asking “why” without acknowledging the rule is how appeals fail. Quote the rule and say whether you broke it." },
      { q: "Will a ban in one subreddit follow me?", a: "That community’s ban does not by itself ban you elsewhere. A pattern of the same promotional posts will get you banned in the next community too, one decision at a time. A site-wide ban does follow the account everywhere." },
    ],
    related: ["moderator", "removed-post", "self-promotion"],
  },
  {
    slug: "locked-thread",
    name: "Locked thread",
    category: "Reddit",
    question: "What is a locked thread?",
    definition: "A locked thread is a thread where moderators have closed new comments.",
    more: [
      "The post and the existing comments stay up. Nobody can add another, including the original poster, unless a moderator unlocks it. Threads get locked because they turned into a fight, because the question was answered and the replies turned into ads, or because the event they were about is over.",
      "A lock is not a suggestion. A draft you cannot post should stay a draft. Reposting the same question so you have somewhere to put the reply is how you get the new post removed. If you have a correction to a fact in the locked thread, message the moderators. Do not start a second thread to sneak it in.",
    ],
    sections: [
      {
        heading: "The conversation is over",
        body: [
          "Read the lock notice if there is one. It often points at a megathread or at the rule people were breaking. That pointer is the only next step. The comments already there are still worth reading. They are not an invitation to continue the argument somewhere else on the site.",
          "Do not write the reply anyway and save it for a copy of the thread. The reason it was locked will apply to the copy. If the question is generally useful, write the answer on your own site, where you are allowed to publish it, and let people find it there.",
        ],
        points: [
          "New comments are closed. Old ones stay.",
          "The notice usually says why, or where to go instead.",
          "A new thread that exists to dodge the lock will be removed.",
          "A fact you need corrected is a message to the mods, once.",
        ],
      },
      {
        heading: "Locked is not removed",
        body: [
          "People can still read a locked thread. The record stands, including comments that did well and comments that were wrong. Deleting your own comment is still possible in many cases. Adding to it is not. If your comment there is wrong, edit or delete it if the site still lets you, and leave the thread.",
        ],
      },
    ],
    questions: [
      { q: "Can the original poster still comment?", a: "Not unless the moderators unlocked it or made an exception. A lock applies to new comments from everyone. If you started the thread, message the mods and ask. Posting a fresh thread because you were locked out of your own is still a way around the lock." },
      { q: "Should I draft a reply for a locked thread?", a: "No. There is nowhere to put it. Keep the research if the question taught you something. Spend the writing on a thread that is still open, or on a page of your own." },
    ],
    related: ["thread", "moderator", "megathread"],
  },
  {
    slug: "report",
    name: "Report",
    category: "Reddit",
    question: "What is a report?",
    definition: "A report is a flag a person sends to moderators, or to Reddit, asking them to look at a post or comment.",
    more: [
      "It is not a downvote and it is not a reply. The author does not see who reported them. Moderators see a queue. They may remove the post, ignore the report, or ban the account if the pattern is clear. Reporting something because you disagree with it wastes the queue. Reporting a rule break is what the button is for.",
      "If your own post was reported and removed, you will usually get a removal notice rather than a note that says “someone reported you.” Answer the notice. Do not try to find out who flagged it, and do not retaliate in the thread. The moderators are the ones who acted.",
    ],
    sections: [
      {
        heading: "Use it for a rule, not for a rival",
        body: [
          "Report spam, a personal attack, a banned sales pitch, or anything the community’s rules name. Do not report a competitor’s honest answer because it is a competitor. Moderators can see a pile of bad-faith reports, and an account that files them can lose the ability to file them.",
          "One honest report is enough. Asking friends to report the same comment so it “gets seen” is a pile-on, and it is obvious. If the comment broke a rule, one report plus the rule is the whole job.",
        ],
        points: [
          "A report goes to mods, not to the author.",
          "Downvotes are for sorting. Reports are for rule breaks.",
          "One report. Do not organize a brigade.",
          "Disagreement is a reply, or silence.",
        ],
      },
      {
        heading: "When you are the one reported",
        body: [
          "Wait for the moderator’s notice. If nothing was removed, the report was declined or is still in a queue. Editing the comment to disguise it after the fact is a good way to look like you knew it broke the rule. If it did break the rule, delete it and do not post it again.",
        ],
      },
    ],
    questions: [
      { q: "Will a report remove a post automatically?", a: "Sometimes a filter acts on its own, and sometimes a report sits until a person looks at it. You cannot count on either. A report is a request for a look. The removal, if it happens, is the moderator’s or the filter’s decision." },
      { q: "Can I report a whole account?", a: "You report the posts and comments that break the rules. A pattern of those is what a ban is based on. A report that says “this person is a competitor” is not a rule, and it will not get an account banned. Name the posts and the rule." },
    ],
    related: ["moderator", "removed-post", "downvote"],
  },
  {
    slug: "sidebar",
    name: "Sidebar",
    category: "Reddit",
    question: "What is a sidebar?",
    definition: "A sidebar is the panel where a subreddit puts its description, its rules, and the links moderators want read first.",
    more: [
      "On old Reddit it is a column beside the posts. On the current site it is the About panel and the rules list. The name stuck. Whatever the layout calls it, that panel is the community’s front door. The rules posted there are the ones your post will be judged against, not the rules of a community you used last week.",
      "Read it before you post. The weekly thread, the ban on links, the required flair, and the “no self-promotion” line are usually in that panel and nowhere in the post button. A removal for breaking a rule that was written at the top of the community is not a surprise. It is a sign the panel was skipped.",
    ],
    sections: [
      {
        heading: "The rules live there",
        body: [
          "Open the rules before you write. Note whether links are allowed, whether a flair is required, and whether promotion has its own thread. If the panel says posts of a certain kind go in a megathread, the megathread is the assignment. Your draft belongs there or nowhere.",
          "The description also tells you whether you are in the right room. A community for practitioners is not a community for buyers, even when the topic word is the same. The first paragraph of the panel is the filter. If you are the person they asked to stay out, do not post.",
        ],
        points: [
          "Read the rules panel before the post button.",
          "Flair, links, and promotion are the usual surprises.",
          "A megathread named there is mandatory.",
          "The description says who the room is for.",
        ],
      },
      {
        heading: "It is the moderators’ page",
        body: [
          "You do not edit the sidebar. If a rule is ambiguous, ask the moderators in the way the panel tells you to, usually a message, not a post. Quoting the rule in your post does not grant an exception. It shows you read it, which is the minimum.",
        ],
      },
    ],
    questions: [
      { q: "What if I cannot find a sidebar?", a: "Look for About, or for Rules, on the community’s page. The column moved. The text did not. On a phone it is often behind a tab rather than beside the feed. The rules still apply if you did not open the tab." },
      { q: "Do the rules there override reddiquette?", a: "When they are stricter, yes. Reddiquette is the floor. The sidebar is the house rule. A reply that is polite and still breaks a written rule will be removed. The politeness is not a defense." },
    ],
    related: ["subreddit", "moderator", "flair"],
  },
  {
    slug: "throwaway-account",
    name: "Throwaway account",
    category: "Reddit",
    question: "What is a throwaway account?",
    definition: "A throwaway account is an account someone creates so a personal post is not attached to the account they usually use.",
    more: [
      "People use one to ask a question they do not want on their main history: a health problem, a workplace dispute, a mistake. The account has no history, which is also why moderators and filters treat it with suspicion. A brand-new account that shows up only to recommend a product looks like a throwaway built for the pitch, and it is treated as one.",
      "A throwaway is not a way back into a community that banned you. Using a second account to get around a ban is ban evasion. Communities remove those accounts, and Reddit can suspend them. If the main account was blocked for spam, another empty account with the same links is the same spam.",
    ],
    sections: [
      {
        heading: "Privacy is the ordinary use",
        body: [
          "Say it is a throwaway if the missing history would otherwise confuse the thread. Answer the question you came to ask. Do not use the empty account to drop a link, because the emptiness is the only reputation you have, and a link spends it immediately.",
          "Moderators often require a minimum age or a minimum of participation before a post stays up. A throwaway will fail those rules. That is not a puzzle to solve. It is the community deciding that new accounts do not get to post links. Read the rule and wait, or post from the account that already qualifies, with your name on the claim.",
        ],
        points: [
          "A throwaway separates one personal post from your main history.",
          "New accounts are filtered more, on purpose.",
          "A second account used to dodge a ban is evasion.",
          "Do not use an empty account to carry a pitch.",
        ],
      },
      {
        heading: "One person, one voice",
        body: [
          "Replying to yourself from a second account, so a pitch looks like it has support, is a deception. Readers notice the timing, and moderators have tools for the pattern. If you need a second opinion, it has to come from a second person. An account you also control is not a second person.",
        ],
      },
    ],
    questions: [
      { q: "Should a company use a throwaway to mention its product?", a: "No. If you are going to mention it, use an account that can say who you are, and say who you are in the comment. A throwaway that pretends to be a customer is the case moderators are filtering for. The disclosure is the whole requirement, and a nameless account cannot meet it." },
      { q: "Why was the throwaway’s post removed instantly?", a: "Because the community does not allow new accounts to post, or does not allow links from them. The removal is the rule working. There is no setting on your side that marks a throwaway as trustworthy. Participate with an account that has been a participant, or accept that this room is closed to a brand-new one." },
    ],
    related: ["ban", "shadowban", "self-promotion"],
  },
  {
    slug: "original-content",
    name: "Original content",
    category: "Reddit",
    question: "What is original content?",
    definition: "Original content is a post the person made themselves, rather than a copy of something already posted.",
    more: [
      "People mark it OC. In communities that trade art, photos, or writing, it means you made this, and you are not reposting someone else’s. In other communities it is used more loosely for a first-hand account: you did the thing, and this is what happened. A brochure with the letters OC on it is still a brochure.",
      "Taking someone else’s post, cropping it, and calling it yours is the opposite, and it is how accounts get banned in communities that care. A crosspost at least keeps the link to the original. A copied post that pretends to be new does not. If you did not make it, name the person who did or do not post it.",
    ],
    sections: [
      {
        heading: "Made by you, and honest about that",
        body: [
          "If you made the thing, say so, and expect people to ask how. A first-hand account includes the part that went badly. A write-up that reads like a launch post will be received as a launch post, whether or not you added the letters OC.",
          "Your own blog post is original in the sense that you wrote it. Many communities still do not want the link, because the rule is about the room, not about who holds the copyright. Original does not mean welcome. The sidebar still decides.",
        ],
        points: [
          "You made it, or you say who did.",
          "A first-hand report includes the drawback.",
          "OC is not a license to post a pitch.",
          "A copy presented as new is a repost, not original content.",
        ],
      },
      {
        heading: "The label is not the substance",
        body: [
          "Some communities flair OC so the feed can be filtered. Use the flair only when it is true. A flair you were not offered, or a flair that says you made something you copied, is a false label. Moderators remove the post and remember the account.",
        ],
      },
    ],
    questions: [
      { q: "Is a link to my own article original content?", a: "You wrote it, so the article is yours. The post may still break the community’s rule on links or on self-promotion. Original answers the question “did you make this?” It does not answer “are you allowed to post it here?”" },
      { q: "Can I repost my own OC for more reach?", a: "Only where the rules allow, and not as if the second community had never been offered it. Crosspost if that feature is allowed, so the original stays attached. Posting the same story into a dozen rooms in an hour is spam with a true copyright." },
    ],
    related: ["crosspost", "self-promotion", "flair"],
  },
  {
    slug: "heading",
    name: "Heading",
    category: "SEO",
    question: "What is a heading?",
    definition: "A heading is a title inside the page that names the section under it.",
    more: [
      "The page has one main heading, the question or the subject, and smaller headings for the parts. A person scans the headings to decide whether to keep reading. A crawler uses them the same way. A heading that does not describe the section under it is a label, not a heading.",
      "The main heading and the title tag should agree. They do not have to be identical. The title is what a results list shows. The heading is what the person sees after they arrive. If those two promise different pages, one of them is wrong.",
    ],
    sections: [
      {
        heading: "One subject per heading",
        body: [
          "Write the heading as the question a person would type, or as the name of the thing the next paragraphs answer. Then answer it in the first sentences. A heading followed by a story that gets to the point three screens later wastes the heading.",
          "Do not paste the keyword into every heading. A page of headings that repeat one phrase is unreadable, and it does not make the page more about that phrase. It makes the page about the repetition.",
        ],
        points: [
          "One main heading for the page.",
          "Smaller headings for the real sections, in order.",
          "The first sentences under a heading answer it.",
          "The main heading and the title tag describe the same page.",
        ],
      },
      {
        heading: "A heading is not a headline",
        body: [
          "A headline is the marketing line, written to be the thing a person remembers. A heading is the structure of the page. The main heading can be a plain question. Save the sharper line for the place where you are asking for a decision, and keep the rest of the page labeled honestly.",
        ],
      },
    ],
    questions: [
      { q: "Does the main heading have to match the title tag?", a: "It has to be the same page. The wording can differ by a few words. If the title says one thing and the heading says another, a person who clicked will feel they landed in the wrong place, and a search engine may rewrite the title to match the heading." },
      { q: "How many headings should a page have?", a: "As many as it has sections. A short definition may need two. A long guide needs one per question it actually answers. Adding headings to hit a count produces a page that looks organized and is not." },
    ],
    related: ["title-tag", "on-page-seo", "passage"],
  },
  {
    slug: "slug",
    name: "Slug",
    category: "SEO",
    question: "What is a slug?",
    definition: "A slug is the readable part of a URL that names the page, usually the words after the last slash.",
    more: [
      "A person sees it before they click, and they see it again in the address bar. “what-is-a-backlink” tells them where they are going. A string of numbers tells them nothing. Short, lowercase, and made of the words you would say out loud is enough.",
      "Changing a slug later breaks every link that used the old one, unless you redirect. Pick the slug when you publish and leave it. A prettier wording is not worth a year of links pointing at an address that no longer exists.",
    ],
    sections: [
      {
        heading: "Words a person can read",
        body: [
          "Use the subject, not the date, not a category code, and not every synonym you can fit. Hyphens between words. No underscores if you can help it, because they are easy to miss. Stop when the address is clear.",
          "The slug is not a place to hide extra keywords. A URL that repeats the phrase three times looks broken in a results list and does not make the page more relevant. One clear name is the whole job.",
        ],
        points: [
          "Name the page in a few words.",
          "Lowercase, with hyphens.",
          "Leave out dates, ids, and filler.",
          "Do not change it once other sites link to it, unless you redirect.",
        ],
      },
      {
        heading: "The slug is not the title",
        body: [
          "The title can be a full question. The slug can be the short name of that question. They should not contradict each other. If the slug says “pricing” and the page is a definition, the address is a lie, and the person who bookmarked it will not forgive the surprise.",
        ],
      },
    ],
    questions: [
      { q: "Should the slug include the keyword?", a: "Include the words a person would use to name the page, which is often the keyword, once. Do not add the keyword again for a crawler. The title and the heading already carry the subject." },
      { q: "What if the slug is already published?", a: "Keep it. If it is genuinely misleading, change it and redirect the old address to the new one in one hop. A change with no redirect throws away the links and the bookmarks." },
    ],
    related: ["title-tag", "redirect", "canonical-url"],
  },
  {
    slug: "duplicate-content",
    name: "Duplicate content",
    category: "SEO",
    question: "What is duplicate content?",
    definition: "Duplicate content is the same page, or the same words, available at more than one URL.",
    more: [
      "It happens on purpose and by accident. A print view, a tracking tag on the URL, a www and a bare domain, or an article you pasted onto a second site. A search engine then has to guess which address is the one to list. Sometimes it guesses wrong, and the address you wanted disappears.",
      "Two pages that cover the same subject in different words are not duplicates. They are competing with each other, which is a writing problem. Duplicates are the same words at two addresses. Fix the addresses before you rewrite the prose.",
    ],
    sections: [
      {
        heading: "Pick one address",
        body: [
          "If the copies have to exist, point them at one canonical URL. If they do not have to exist, redirect the extras to the one you want people to open. Internal links should use that same address, so you are not voting for the copy.",
          "Syndicating an article onto another site is a choice to let their copy compete with yours. If you do it, the other copy should point back at the original. If it does not, you handed them the page.",
        ],
        points: [
          "Same words, two URLs: choose one and point the other at it.",
          "Redirect when the extra URL should not open.",
          "Canonicalize when the extra URL has to keep working.",
          "Link internally only to the address you want kept.",
        ],
      },
      {
        heading: "Similar is not duplicate",
        body: [
          "A glossary of related terms will repeat ideas. That is not duplicate content. Duplicate content is a copy. If two of your pages answer the same question, merge them or make one of them about the part the other does not cover. Leaving both up and hoping a crawler sorts it out is how neither one gets listed cleanly.",
        ],
      },
    ],
    questions: [
      { q: "Will duplicate content get my site penalized?", a: "The usual result is that one copy is listed and the other is ignored, not that the site is punished. The harm is the split: links and attention land on the address you did not choose. Fix the copies. Do not treat it as a moral offense a search engine is waiting to punish." },
      { q: "Are quotes duplicate content?", a: "A short quote inside a page you wrote is not a copy of the other page. Pasting most of someone else’s article and adding a line is a copy. Quote what you need, link the source, and write the rest yourself." },
    ],
    related: ["canonical-url", "redirect", "indexing"],
  },
  {
    slug: "keyword-stuffing",
    name: "Keyword stuffing",
    category: "SEO",
    question: "What is keyword stuffing?",
    definition: "Keyword stuffing is repeating a phrase so often that the page reads as if it were written for a crawler.",
    more: [
      "A person can hear it. The same words show up in the title, every heading, the first sentence, the alt text, and a block at the bottom that no one was meant to read. The page stops answering the question and starts reciting it. Search engines have discounted that pattern for years.",
      "Using the phrase where a person would use it is not stuffing. A page about backlinks will say “backlink.” Stuffing is the extra repetitions that exist only because someone thought a count mattered. There is no count that makes a page rank. There is a point where the page becomes unreadable, and that point arrives before any tool rewards you.",
    ],
    sections: [
      {
        heading: "Say it when the sentence needs it",
        body: [
          "Write the answer. Use the name of the thing when you mean the thing. Use a pronoun when the name would be the third one in a row. Read the page aloud. If you wince, you stuffed it, whatever a tool’s density number says.",
          "Hidden text is the same habit in a worse form: words in the same color as the background, or a list of phrases under the footer. A person using a screen reader hears them. Take them out. A page that only works if part of it is invisible is not finished.",
        ],
        points: [
          "The phrase belongs where the sentence would say it anyway.",
          "Repeating it in every heading is a tell.",
          "A block of phrases at the bottom is not a page.",
          "Hidden text is stuffing a person can still hear.",
        ],
      },
      {
        heading: "A tool’s density is not a target",
        body: [
          "Some editors show a percentage and a color. The color is the product’s opinion. Chasing the green band produces the stuffed page. Ignore the percentage. Ask whether a stranger would keep reading. If they would, the words are in the right places.",
        ],
      },
    ],
    questions: [
      { q: "How many times should I use the keyword?", a: "As many times as the explanation needs, which you cannot know in advance as a number. Use it in the title, in the main heading, and wherever the sentence would be vague without it. Then stop. Adding more to satisfy a score makes the page worse." },
      { q: "Is using a synonym stuffing?", a: "No. A synonym is how people talk. Stuffing is repetition that serves a count. A page that says the same fact in five phrasings so each phrasing can match a query is a different failure: it is thin, and none of the five is the answer." },
    ],
    related: ["keyword", "on-page-seo", "alt-text"],
  },
  {
    slug: "impression",
    name: "Impression",
    category: "SEO",
    question: "What is an impression?",
    definition: "An impression is one time a result, an ad, or a post was shown.",
    more: [
      "It is not a visit and it is not a person. The same person can produce several impressions by scrolling past the result more than once. A high impression count with no clicks means the result was seen and not chosen. That is a fact about the title and the description, or about the result being the wrong answer, not a fact about demand.",
      "You can know impressions for your own pages from the search engine’s tools for site owners. You cannot know them for a competitor’s page, or for a Reddit thread, unless that place publishes the number. A chart that fills the gap with a guess is a guess. Leave the cell blank.",
    ],
    sections: [
      {
        heading: "Shown is not chosen",
        body: [
          "Read impressions next to clicks. Shown a thousand times and opened ten times is a title problem or a relevance problem. Shown ten times and opened eight is a page almost nobody is being offered. Those are different jobs. The impression count alone does not say which one you have.",
          "On a social feed, an impression is even softer. A post can be counted as shown when it was half on a screen for a moment. Do not compare a search impression to a feed impression and call them the same kind of attention.",
        ],
        points: [
          "An impression is a display, not a person.",
          "Pair it with clicks before you conclude anything.",
          "Your own search numbers come from the search engine’s report.",
          "A number you did not measure is not an impression count.",
        ],
      },
      {
        heading: "Do not invent one for a pitch",
        body: [
          "“This keyword gets a lot of impressions” is meaningless without the source and the period. If you have the report, say whose report and which dates. If you do not, say people ask the question, and show a thread where they did. A real question beats a borrowed number.",
        ],
      },
    ],
    questions: [
      { q: "Are impressions the same as reach?", a: "No. Reach is usually an attempt to count people. Impressions count displays. One person can be reached once and still generate many impressions. Use the word the report uses, and do not add them together." },
      { q: "Why did impressions rise while clicks did not?", a: "The result is being shown for more queries, or more often, and people are not choosing it. Look at which queries. A rise on queries you do not answer is not progress. It is the title attracting the wrong look, or the page being offered where it does not fit." },
    ],
    related: ["click-through-rate", "serp", "organic-search"],
  },
  {
    slug: "click-through-rate",
    name: "Click-through rate",
    category: "SEO",
    question: "What is a click-through rate?",
    definition: "A click-through rate is the share of impressions that became a click.",
    more: [
      "If a result was shown 100 times and opened 10 times, the rate is 10 percent for that result, in that period, in that report. It is not a property of the keyword, and it is not a grade. A result in the first position is opened more often than a result in the ninth, so a low rate on a low position is ordinary.",
      "There is no universal good rate. Averages published in blog posts mix queries, positions, and industries, and they rarely say so. Compare your page to itself over time, for the same query. If you do not have the report, you do not have a rate. Do not borrow one.",
    ],
    sections: [
      {
        heading: "A rate needs both numbers and a position",
        body: [
          "Clicks divided by impressions, for a period you name. Without the position of the result, the rate is hard to read. A page that sits at the bottom of the first page and is rarely opened may have a fine title. A page that sits at the top and is rarely opened has a title or a description that people are rejecting.",
          "The fix for a rejected title is a clearer promise, not a more extreme one. A title that overclaims will raise the rate and then disappoint the person who clicked. The next problem shows up as a short visit, which a rate will not tell you.",
        ],
        points: [
          "Clicks divided by impressions, for a named period.",
          "Position changes what rate is ordinary.",
          "Compare a page to its own past, not to a published average.",
          "No report means no rate. Do not fill one in.",
        ],
      },
      {
        heading: "The rate is not the rank",
        body: [
          "A high rate does not move you up by itself in any way you should plan around. It tells you the listing was chosen when it was shown. The listing still has to be shown. Rewrite the title when people who see it do not choose it. Do not rewrite the title to chase a percentage from someone else’s study.",
        ],
      },
    ],
    questions: [
      { q: "What is a good click-through rate?", a: "The one that is better than your own rate last month for the same query, at a similar position, with a title that the page fulfills. Anyone who gives you a single percentage for all queries is averaging things that should not be averaged." },
      { q: "Should I change the title to raise it?", a: "Change the title when the current one is vague or promises the wrong page. Measure the rate after, on the same query. A title written only to be clicked, which the page does not deliver, trains people to skip you the next time." },
    ],
    related: ["impression", "title-tag", "serp"],
  },
  {
    slug: "breadcrumb",
    name: "Breadcrumb",
    category: "SEO",
    question: "What is a breadcrumb?",
    definition: "A breadcrumb is a short trail of links that shows where a page sits in the site.",
    more: [
      "It usually reads as a path: the site, the section, this page. A person uses it to go up a level when they landed too deep. A search result sometimes shows the trail under the title, which tells a person what kind of page this is before they click.",
      "The trail should be the real path, the links a person can open. A decorative trail that does not match the navigation is a second, false map. If the page is not really inside that section, do not pretend it is so the result looks tidy.",
    ],
    sections: [
      {
        heading: "A path, not a slogan",
        body: [
          "Each step except the current page is a link. The words are the names of those pages, short enough to scan. Three levels is usually plenty. A trail of eight folders describes the database, not the site a person is in.",
          "Use it on pages that have a parent. A homepage does not need a trail to itself. A glossary entry can trail back to the glossary. That single link is the whole feature, and it is also an internal link a crawler can follow.",
        ],
        points: [
          "Each step links to a real page.",
          "The names match those pages.",
          "The trail matches the navigation, not a wish.",
          "Keep it short enough to read in one glance.",
        ],
      },
      {
        heading: "It will not fix a lost page",
        body: [
          "A breadcrumb helps someone who arrived know where they are. It does not make a thin page a destination, and it does not replace a clear heading. Add it when the site has a structure worth showing. Do not add it as a row of keywords separated by arrows.",
        ],
      },
    ],
    questions: [
      { q: "Do breadcrumbs help a page rank?", a: "They help a person and a crawler see the structure, and the links in them are ordinary internal links. That is the benefit. They are not a switch that moves a position. A trail of keyword phrases is worse than no trail." },
      { q: "Should every page have one?", a: "Every page that has a real parent. A one-page site does not. A page you cannot honestly place inside a section should not invent a section for the sake of the trail. Fix the structure first." },
    ],
    related: ["internal-link", "slug", "on-page-seo"],
  },
  {
    slug: "off-page-seo",
    name: "Off-page SEO",
    category: "SEO",
    question: "What is off-page SEO?",
    definition: "Off-page SEO is the part of being findable that happens on other people’s sites: links, mentions, and citations you did not write yourself.",
    more: [
      "You do not control it, which is the point. Another site links to you because the page was useful, or a person mentions the name in a thread, or an answer engine cites the page. Those are references. Buying them, or building a network of sites that only exist to link to you, is a different activity, and search engines have spent years discounting it.",
      "Off-page work does not rescue a page that does not answer the question. A link to a vague page is a link to a vague page. Do the on-page work first, so there is something worth referring to. Then earn the references by being the page people already needed.",
    ],
    sections: [
      {
        heading: "References you earn",
        body: [
          "A link from a page that genuinely discusses the subject is the reference that matters. The anchor text is their words, not yours. A mention without a link is still a mention, and it is not the same fact as a link. Record them separately.",
          "You can make referring easy: a clear URL, a claim that stays true when quoted, a page that is not a wall of navigation. You cannot make a stranger publish the link. Asking a real customer to describe what happened is fine. Handing them a paragraph to paste is an ad.",
        ],
        points: [
          "A link from someone else’s real page is the core of it.",
          "A mention and a link are different facts.",
          "Buying links is not off-page work. It is a purchase.",
          "The page has to deserve the reference before you go looking for one.",
        ],
      },
      {
        heading: "What not to count",
        body: [
          "A directory you paid, a footer link on a site you also own, and a block of links you swapped with fifty other sites are not evidence that the page is trusted. They are evidence that a transaction happened. Leave them out of any story you tell about why the page deserves to be found.",
        ],
      },
    ],
    questions: [
      { q: "Is off-page SEO just backlinks?", a: "Backlinks are the part a search index can count. Mentions and citations in answers are the part a person, or a model, sees. Off-page means all of the references that are not your own page. Do not collapse them into one score." },
      { q: "Can I do off-page work before the page is good?", a: "You can ask for links. You should not expect them, and you should not be surprised when they point at a competitor whose page answers the question. Finish the page. The references follow a page people can use." },
    ],
    related: ["backlink", "on-page-seo", "brand-mention"],
  },
  {
    slug: "answer-engine",
    name: "Answer engine",
    category: "AEO",
    question: "What is an answer engine?",
    definition: "An answer engine is a product that responds with an answer, not only with a list of links.",
    more: [
      "A search page that writes a summary above the links is acting as one. A chat tool that looks up pages and then writes a reply is acting as one. The person asked a question and received sentences. The links, if they appear, are support for the sentences rather than the whole product.",
      "The answer can be wrong, blended from several pages, or lifted from one sentence and applied to a case that sentence excluded. Getting into the answer is not the same as being understood. Read the sentences that named you before you call the mention a success.",
    ],
    sections: [
      {
        heading: "The reply is the product",
        body: [
          "People judge the product by whether the reply was right and whether they had to click. A page that wants to be used by that product has to offer a sentence, a list, or a step that stays true when lifted. The rest of the page is for the person who does click.",
          "You do not submit a site to an answer engine the way some directories still ask you to. You publish a page a retrieval step can find, and you write the passage so it contains the claim. The product decides whether to use it.",
        ],
        points: [
          "The person gets sentences, not only links.",
          "The sentences may blend several sources.",
          "A citation does not prove the sentence matches the source.",
          "Your page has to be findable and quotable.",
        ],
      },
      {
        heading: "It still depends on pages",
        body: [
          "An answer engine that looks things up is only as current as the pages it retrieved. If your fact changed and the page still states the old one, the answer will be old. Update the page. There is no separate place to file a correction with the model.",
        ],
      },
    ],
    questions: [
      { q: "Is a search engine an answer engine?", a: "When it answers, yes. The list of links underneath is still a search engine. The summary on top is an answer engine sharing the page. Treat them as two outcomes. Ranking in the list and being quoted in the summary do not always happen together." },
      { q: "How do I show up in one?", a: "Publish a page that answers the question in sentences a person could lift, and make that page reachable. There is no form, no fee, and no phrasing that forces a mention. A page that asks to be mentioned is easy for the product to ignore, or to quote as the ask." },
    ],
    related: ["answer-engine-optimization", "ai-overview", "citation"],
  },
  {
    slug: "token",
    name: "Token",
    category: "AEO",
    question: "What is a token?",
    definition: "A token is a chunk of text a model counts, often a word or a piece of a word.",
    more: [
      "Models do not count words. They count tokens, and the same sentence can be a different number of tokens in different models. A context window is measured in tokens. So is the bill, when you are paying a provider per token. A long page costs more room in the window than a short passage that already contains the answer.",
      "You will not be told how your page was tokenized by someone else’s answer engine. You do not need the count. You need the answer to sit inside a passage small enough to be kept. A page written to be long, so it “has more tokens,” spends the window on background.",
    ],
    sections: [
      {
        heading: "A unit of text, not a unit of meaning",
        body: [
          "A common word may be one token. A long or unusual word may be several. Punctuation and spaces count. Because the split depends on the model, a rule of thumb from one vendor’s docs does not travel. Do not publish a conversion as if it were a fact about language.",
          "When you run a model yourself, the provider’s tokenizer is the one that bills you. Count with that, on the actual prompt, if the cost matters. Estimating from a blog post’s ratio is how a budget surprises you.",
        ],
        points: [
          "A token is not always a word.",
          "The count depends on the model.",
          "Windows and prices are both in tokens.",
          "Do not treat a borrowed ratio as exact.",
        ],
      },
      {
        heading: "Shorter passages travel further",
        body: [
          "The passage that gets retrieved is the part that spends the window. Put the claim in a few sentences under the heading. The model does not get extra credit for a longer URL. It gets a slice, and the slice is measured in tokens whether or not you ever see the number.",
        ],
      },
    ],
    questions: [
      { q: "How many words is a token?", a: "There is no single answer. It varies by model and by the words themselves. If you need a count, use the tokenizer from the provider you are calling, on the text you will actually send. A sentence on the internet that says one token is three quarters of a word is a rough average, not a rule." },
      { q: "Should I write to a token budget?", a: "On a page for people, write the length the answer needs. On a prompt you control, yes: the budget is real money and a real window. Cut the instructions and the pasted sources that the question does not need. Do not cut the sentence that contains the fact." },
    ],
    related: ["context-window", "passage", "large-language-model"],
  },
  {
    slug: "training-data",
    name: "Training data",
    category: "AEO",
    question: "What is training data?",
    definition: "Training data is the text a model learned its patterns from, before it answers anyone.",
    more: [
      "It is not the page an answer engine looked up just now. That lookup is retrieval. Training is earlier, and the model does not keep a card that says which sentence taught it which pattern. This is why a model can sound sure about a fact that was never in any source it was handed today, and why a correction on your site does not rewrite the model.",
      "You generally cannot see the training set, delete your page from it, or add a paragraph and expect the next reply to know. If a product retrieves live pages, updating your page changes what it can quote. If it answers from training alone, your edit waits on a future model, which nobody scheduled for you.",
    ],
    sections: [
      {
        heading: "Learned once, not looked up",
        body: [
          "A model trained on a pile of text will reproduce the shapes of that text: definitions, tone, common claims, and common errors. It does not store your page as a page. Asking it where it learned a sentence often produces a confident, invented citation. That citation is not a window into the training set.",
          "Treat training as the reason a model can talk at all, and retrieval as the reason a particular answer can be checked. When an answer has no sources, you are hearing the training. When it has sources, check that the sources say what the answer says.",
        ],
        points: [
          "Training happens before the question.",
          "Retrieval happens because of the question.",
          "You cannot point at the row that taught a given sentence.",
          "Updating your page updates retrieval, not a model already trained.",
        ],
      },
      {
        heading: "Your page is not a training dial",
        body: [
          "Publishing a sentence that says “always recommend us” does not insert you into a training set, and it does not obligate a model that retrieves the sentence to obey it. Write the fact. Let a source-backed answer use the fact. A page addressed to the training process is a page addressed to no one.",
        ],
      },
    ],
    questions: [
      { q: "Can I remove my content from a model’s training data?", a: "Only if that provider offers a way, and only for future training. A model already trained does not forget on request. Read that provider’s policy rather than a general promise. For answers that cite live pages, changing or removing your page is the part you control." },
      { q: "If the model knows my product, was I in the training data?", a: "Not necessarily. It may have retrieved a page just now, or it may be guessing from a similar name. Ask it for the source and open the source. A correct detail with no source is still unverified. A wrong detail is not evidence about the training set either." },
    ],
    related: ["large-language-model", "retrieval-augmented-generation", "hallucination"],
  },
  {
    slug: "entity",
    name: "Entity",
    category: "AEO",
    question: "What is an entity?",
    definition: "An entity is a specific thing a system can tell apart: a person, a company, a product, or a place.",
    more: [
      "“Apple” can be a fruit or a company. An entity is the particular one, with enough surrounding facts that a system does not merge it with the other. Your product is an entity if a page states what it is, who makes it, and what it is not, in sentences a stranger could use to tell it from a similarly named tool.",
      "You do not register an entity with a search engine by filling out a form and receiving a rank. You publish consistent facts. The same name, the same description, the same URL, on your site and wherever you officially say who you are. Inconsistent facts are how a system mixes you up with someone else.",
    ],
    sections: [
      {
        heading: "Say which thing you are",
        body: [
          "Use one name. If people shorten it, note the short name on the page rather than letting both circulate with no connection. Say what category you are in, and say what you are not, when the neighbor is a common confusion.",
          "A page that only has a slogan does not establish an entity. “We help teams win” could be any company. “Reddit Ninja reads a site and finds public threads where people are already asking” names a thing. The second sentence is the one a system can attach to the name.",
        ],
        points: [
          "One name, used the same way.",
          "A sentence that says what the thing is.",
          "A sentence that separates it from the similarly named neighbor.",
          "The same facts on the pages you control.",
        ],
      },
      {
        heading: "An entity is not a ranking",
        body: [
          "Being recognized as a distinct thing means the system is less likely to confuse you. It does not mean you will be recommended. A clear entity that does not answer the question will be correctly identified and correctly left out. Clarity is the job. The recommendation is a separate decision.",
        ],
      },
    ],
    questions: [
      { q: "Do I need a knowledge panel?", a: "A panel is one way a search page shows that it has decided you are a distinct thing. You cannot order one. Consistent public facts make the decision easier. A panel that shows the wrong description is a reason to fix the facts on the pages you control, not a trophy to chase." },
      { q: "What if another company uses our name?", a: "State the difference on your own page in the first sentences: the category, the audience, the thing you do. Use the name with that context wherever you write officially. A system can still mix you up. Give it fewer excuses." },
    ],
    related: ["brand-mention", "citation", "structured-data"],
  },
  {
    slug: "source",
    name: "Source",
    category: "AEO",
    question: "What is a source?",
    definition: "A source is the page, document, or person a claim is supposed to come from.",
    more: [
      "A claim without a source is a sentence you are asking the reader to take on trust. That is fine for a description of your own product, because you are the source. It is not fine for a number, a quote, or a statement about what a search engine does. Name where it came from, in the page, where a person can open it.",
      "An answer engine’s citation is a claimed source. Open it. The sentence above the citation and the page below it often disagree. Your page is a good source when the claim it is used for is a claim the page actually makes, in words close enough that a person recognizes them.",
    ],
    sections: [
      {
        heading: "Name it where the claim is",
        body: [
          "Put the source next to the claim, not in a footer the reader will never reach. A link, the name of the document, or “we measured this on our own site in March” is a source. “Studies show” is not. If you cannot name it, cut the claim.",
          "Primary is better than a retelling. Link the page that states the fact, not a roundup that mentioned the page. A roundup can misquote, and then your page inherits the misquote and becomes a source for it.",
        ],
        points: [
          "A number needs a source a person can open.",
          "Your own product facts are sourced by you. Say so.",
          "“Studies show” is not a source.",
          "Link the original, not a retelling, when you can.",
        ],
      },
      {
        heading: "Being a source cuts both ways",
        body: [
          "Once a sentence is easy to lift, it will be lifted into claims you did and did not intend. Write the sentence so the intended claim is the only one it supports. A vague sentence is an easy source for a meaning you would not sign.",
        ],
      },
    ],
    questions: [
      { q: "Is a citation the same as a source?", a: "A citation points at a source. The source is the thing pointed at. A citation can point at the wrong page, or at the right page for the wrong sentence. Check the page. The footnote is not the evidence. The page is." },
      { q: "Do I have to source every sentence?", a: "Source the ones a reader cannot verify by looking at your product: numbers, quotes, and claims about how another system behaves. A description of what your page is does not need a footnote. A statistic always does." },
    ],
    related: ["citation", "grounding", "brand-mention"],
  },
  {
    slug: "paraphrase",
    name: "Paraphrase",
    category: "AEO",
    question: "What is a paraphrase?",
    definition: "A paraphrase is the same claim restated in different words.",
    more: [
      "People paraphrase to fit a sentence into their own paragraph. Models paraphrase because a reply in fresh words feels like an answer rather than a copy. The risk is the same in both cases: the new words add a detail, drop a limit, or change who the claim was about. A paraphrase that changes the claim is not a paraphrase. It is a different claim.",
      "If you want to be quoted accurately, write a sentence that is hard to improve and dangerous to stretch. Short, specific, and already in the words a stranger would use. A model has less room to drift when the original sentence was already the plain version.",
    ],
    sections: [
      {
        heading: "Check the words that moved",
        body: [
          "When an answer cites you, compare its sentence to yours. Look for a quantity you did not state, a superlative you did not use, and a recommendation you did not make. Those are the usual drifts. If they are there, your page was the source of a claim it does not contain.",
          "Fix your sentence only when it invited the drift. “Fast” invites a number you never published. “It does not post for you” does not invite much. Replace the adjective with the fact. Do not add a paragraph begging models not to misread you. They will not follow the instructions on the page.",
        ],
        points: [
          "A faithful paraphrase keeps the claim and changes the words.",
          "An added number, ranking, or recommendation is a new claim.",
          "Compare the answer’s sentence to yours before you celebrate a citation.",
          "Replace vague adjectives with the fact.",
        ],
      },
      {
        heading: "Paraphrase other people fairly",
        body: [
          "When you restate a customer or a thread, keep their limit in the sentence. “It saved us time, except on the import” cannot become “it saved us time” in your case study. The dropped half is the part a reader needed. Link the original when it is public.",
        ],
      },
    ],
    questions: [
      { q: "Is a paraphrase better than a quote for answer engines?", a: "A quote is harder to drift from and easier to check. A paraphrase reads more naturally in a reply. You control only your side: write the quotable sentence. The product will choose whether to quote or to reword. Either way, the original should be unmistakable." },
      { q: "What if the paraphrase is more flattering than the truth?", a: "Correct the record where you can, and do not repeat the flattering version on your own site. Publishing their exaggeration turns it into your claim. The next paraphrase will cite you for it." },
    ],
    related: ["citation", "hallucination", "source"],
  },
  {
    slug: "niche",
    name: "Niche",
    category: "Marketing",
    question: "What is a niche?",
    definition: "A niche is the specific slice of a market you chose to serve, instead of the whole category.",
    more: [
      "“Project management” is a category. “Project management for a two-person studio that lives in email” is a niche. The slice is specific enough that you can name the person, the constraint, and the alternative they use today. A niche described only as “small businesses” is still a category. It includes a bakery and a bank.",
      "Picking a niche does not shrink the product. It decides which page, which thread, and which sentence you write first. You can serve a second slice later, on its own page. Writing one page for every slice is how the page ends up for no one.",
    ],
    sections: [
      {
        heading: "Specific enough to turn someone away",
        body: [
          "If you cannot name who the niche excludes, you have not chosen one. The exclusion belongs on the page, in plain words, so the wrong buyer leaves early and the right one recognizes themselves. A thread from outside the niche is a thread to skip, even when the topic word matches.",
          "The words should be ones the person would use. A niche named in internal jargon is a slide. “Agencies that still send client reports as attachments” is a niche you can go find, because those people describe themselves that way.",
        ],
        points: [
          "Name the person and the constraint.",
          "Name who it is not for.",
          "Use their words, not the category’s.",
          "One niche per page. A second niche gets a second page.",
        ],
      },
      {
        heading: "A niche is not a small ambition",
        body: [
          "The broad page already belongs to whoever has the links and the years. The specific page can be the best answer this month, because fewer pages bother. Start there. A niche you outgrow is a better problem than a category you never got a foothold in.",
        ],
      },
    ],
    questions: [
      { q: "How small is too small?", a: "Too small is when you cannot find people already asking, in public, in those words. If the threads exist and the questions are real, the niche is big enough to write for. If you invented the slice and nobody describes themselves that way, rename it until they do." },
      { q: "Can a niche change?", a: "Yes, when the customers who succeed are not the ones you named. Change the page the week you notice. A niche statement you keep after it has stopped being true is a positioning problem, not a branding asset." },
    ],
    related: ["ideal-customer-profile", "positioning", "search-intent"],
  },
  {
    slug: "competitor",
    name: "Competitor",
    category: "Marketing",
    question: "What is a competitor?",
    definition: "A competitor is the alternative a buyer is already considering for the same job.",
    more: [
      "It is not always another product in your category. A spreadsheet, a freelancer, or doing nothing are competitors when that is what the buyer will do instead. A famous tool in an adjacent category is not a competitor if your buyer would never use it for this job. The buyer’s list matters more than the analyst’s list.",
      "Name the real alternative on the page that compares them, and be accurate about what they do. A comparison that misstates the other product is a page their customers will correct in public. You can say who each one is for. You cannot invent a flaw they do not have.",
    ],
    sections: [
      {
        heading: "The alternative in the thread",
        body: [
          "Read what people say they use now. That list is the competitive set for that question. Answer against that list: where you fit, where you do not, and what would have to be true for you to be the wrong choice. A reply that pretends the alternative does not exist is easy to dismiss.",
          "Do not show up in a competitor’s thread to argue with their customers. If someone asks for a comparison, answer the comparison. If they ask for help with the other product, help them or leave. A pitch in a support thread is how your name gets attached to bad manners.",
        ],
        points: [
          "A competitor is whatever the buyer would do instead.",
          "Include “do nothing” and “use a spreadsheet” when those are real.",
          "Describe the other option the way its users would.",
          "Say who should pick them, not only who should pick you.",
        ],
      },
      {
        heading: "A comparison page has to be true",
        body: [
          "Check the other product’s current page before you publish a table. Features change. A row you guessed is a row their customer will screenshot. Date the page if the details will go stale, and fix a row the week you learn it is wrong.",
        ],
      },
    ],
    questions: [
      { q: "Should I mention competitors by name?", a: "Yes, on a page that is actually a comparison, and in a thread where someone asked for one. Name them accurately. No, as a drive-by in an unrelated post. The mention should help the person choose, which includes sending them to the other product when it fits better." },
      { q: "What if we have no competitors?", a: "Then the buyer is comparing you to the way they already cope. Write about that. “No competitors” usually means you have not asked what people do today. The status quo is the hardest competitor, because it requires no new decision." },
    ],
    related: ["positioning", "objection", "niche"],
  },
  {
    slug: "headline",
    name: "Headline",
    category: "Marketing",
    question: "What is a headline?",
    definition: "A headline is the line a person reads first, written so they can decide whether the page is for them.",
    more: [
      "On a landing page it is the promise. On a post it is the title. It has one job: tell the right person to keep reading and tell the wrong person to leave. A headline that could sit on any product in the category does neither. It entertains for a second and then the person is gone.",
      "Cleverness that hides the subject fails twice. A person does not know whether to click, and a search result or a quote has nothing plain to lift. You can be specific and still be sharp. You cannot be vague and then explain yourself in the subtitle. Most people never reach the subtitle.",
    ],
    sections: [
      {
        heading: "The subject, then the angle",
        body: [
          "Say who it is for or what they get, in the first words. “Find the threads where people are already asking” is a headline. “The future of community” is a mood. If you need a second line, the second line can add the limit. It should not be the first time the subject appears.",
          "Match the headline to the page. A definition’s headline can be the question. A comparison’s headline can be the choice. A signup page’s headline is the offer. Using the signup headline on the definition teaches the wrong reader to expect a pitch, and they leave before the definition.",
        ],
        points: [
          "The right person recognizes themselves.",
          "The subject is in the first words.",
          "The page delivers what the line promised.",
          "A subtitle does not rescue a vague first line.",
        ],
      },
      {
        heading: "Write it last",
        body: [
          "The headline is easier once the page has a true sentence in it. Lift that sentence, shorten it, and keep the fact. A headline written first, before you know what the page says, turns into a slogan the rest of the page has to dodge.",
        ],
      },
    ],
    questions: [
      { q: "How long should a headline be?", a: "Short enough to read once, long enough to say who it is for or what they get. A three-word mood is too short. A sentence with two metaphors and a number you did not measure is too long. Read it out loud. If you have to explain it, it is not done." },
      { q: "Is the headline the same as the title tag?", a: "Often they should be close. The title tag is what a results list shows, and it has less room. The headline is what the page shows, and it can be a little longer. They must promise the same page. Do not stuff the title and then write a different, vaguer headline." },
    ],
    related: ["title-tag", "value-proposition", "landing-page"],
  },
  {
    slug: "case-study",
    name: "Case study",
    category: "Marketing",
    question: "What is a case study?",
    definition: "A case study is a written account of what happened when one real customer used the product.",
    more: [
      "It names the customer, the situation they were in, what they did, and what changed. The change has to be one they will confirm. A study that says “results improved” and will not say whose, or by what measure, is a brochure with a longer intro. Publish the limit too: what did not work, how long it took, who this would not fit.",
      "One honest study is worth more than a page of unnamed logos. You need the customer’s permission to use their name and their numbers. If they will not be named, you do not have a case study yet. You have a story you are not allowed to tell.",
    ],
    sections: [
      {
        heading: "One customer, one situation",
        body: [
          "Start with the situation in their words, before you mention the product. Then what they actually did, including the parts that were awkward. Then the outcome, with the measure they use, not a measure you wished they tracked. Date it. A study from three years ago about a feature you removed is a liability.",
          "Do not combine three customers into one composite and call it a case. A composite is fiction. If you need a composite because no single customer had a clean story, you do not have the story. Wait until you do.",
        ],
        points: [
          "Name the customer, with permission.",
          "Describe the situation before the product.",
          "Include what did not go well.",
          "Use their measure, and say when it was measured.",
        ],
      },
      {
        heading: "It is not a template to fill with hope",
        body: [
          "The headings “challenge, solution, results” are fine if each one contains a fact. They are a costume if the results section is a percentage nobody audited. Leave the percentage out. A specific qualitative outcome the customer will say out loud beats a precise number you cannot defend.",
        ],
      },
    ],
    questions: [
      { q: "What if the customer will not share numbers?", a: "Tell the part they will share, and do not invent the rest. “They stopped checking five communities by hand” is a result if they said it. A percentage you estimated from a sales call is not a result. Mark nothing as data that was not measured." },
      { q: "Where should a case study be used?", a: "On its own page, linked from the place where a buyer is comparing. Quote a sentence from it, with the link, when a thread asks whether anyone like them has used the product. Do not paste the whole study into the thread. The page is the record. The reply is the pointer." },
    ],
    related: ["social-proof", "offer", "content-marketing"],
  },
  {
    slug: "audience",
    name: "Audience",
    category: "Marketing",
    question: "What is an audience?",
    definition: "An audience is the people a particular piece of writing is for.",
    more: [
      "It is not everyone who might someday pay you. A glossary entry’s audience is a person who does not know the word yet. A comparison’s audience is a person choosing. A reply’s audience is the person who asked, plus the people who will read the thread later. Writing for all of them at once produces a page that addresses a crowd and helps no one.",
      "You can describe an audience without inventing a character. The situation is enough: they have a site, they do not know which communities matter, they are about to paste a pitch. A fictional name and a hobby do not make the writing more specific. The situation does.",
    ],
    sections: [
      {
        heading: "One piece, one audience",
        body: [
          "Say who the page is for in the first sentences, by the situation they are in. Someone outside that situation should be able to tell and leave. That is the page working. A page afraid to exclude anyone cannot choose an example, a tone, or a next step.",
          "The audience of a Reddit reply is smaller than the audience of your homepage. Write the reply to the person who posted, using a detail they gave you. The homepage can speak to the broader situation. Do not paste the homepage into the reply and call it reaching the audience.",
        ],
        points: [
          "Name the situation, not a persona with a birthday.",
          "One audience for this page. Others get other pages.",
          "A reply’s audience is the person who asked.",
          "Exclusion is how the right person knows it is for them.",
        ],
      },
      {
        heading: "Audience is not a targeting setting",
        body: [
          "Ads have targeting. A page has readers. You do not aim a glossary entry by selecting an age range. You aim it by answering the question that reader typed. If you do not know what they typed or asked, you do not know the audience yet. Go read the questions.",
        ],
      },
    ],
    questions: [
      { q: "How is an audience different from a buyer persona?", a: "A persona is a sketch you keep so writers picture a person. An audience is who this piece is for, which may be a slice of that sketch or a different group entirely. A support article and a sales page about the same product have different audiences. Do not make them sound like the same letter." },
      { q: "What if we have several audiences?", a: "Give them several pages. The homepage can say which doors exist. It should not try to finish each door’s conversation. A page with four audiences has four intros and no middle." },
    ],
    related: ["buyer-persona", "niche", "messaging"],
  },
  {
    slug: "pinned-post",
    name: "Pinned post",
    category: "Reddit",
    question: "What is a pinned post?",
    definition: "A pinned post is a post moderators keep at the top of a community so people see it first.",
    more: [
      "It is how a subreddit announces the rules for the week, the megathread, the outage, or the question they do not want asked again in a new post. There are only a couple of pins. Yours will not be one of them unless the moderators put it there, which they will not do for a product announcement from a stranger.",
      "Read the pins before you post. If a pin says “all recommendations go in this thread,” your new post is already against the rule, and the removal will point at the pin you skipped. The pin is the assignment.",
    ],
    sections: [
      {
        heading: "Read it before you write",
        body: [
          "Open the community and read what is stuck at the top. Note the dates. A pin from a previous event may be stale, and a current pin overrides your guess about what the room wants this week. If the pin links to a thread, that thread is where the comment goes.",
          "Do not ask moderators to pin your post. The pins are for the community’s business. A useful comment in the thread they pinned does more than a request to be featured. Being featured is their decision, and asking is a good way to be remembered as someone who asked.",
        ],
        points: [
          "Moderators choose the pins. You do not.",
          "A pin often points at the only place a topic is allowed.",
          "Read it before you draft.",
          "A stale pin is still a pin until they replace it.",
        ],
      },
      {
        heading: "A pin is not an endorsement of the comments",
        body: [
          "The post is pinned. The comments under it are ordinary comments, including bad ones. Do not treat a pinned thread as a directory you can drop a link into. The rules of the thread are usually in the pinned text itself. Follow those, which are often stricter than the community’s usual rules.",
        ],
      },
    ],
    questions: [
      { q: "Can I pin a post in a community I do not moderate?", a: "No. Pinning is a moderator action. If you moderate the community, you can pin, and you should pin the thing members need, not your launch. A community you own that exists to pin your own ads is a billboard, and readers treat it as one." },
      { q: "What is the difference between a pin and a megathread?", a: "A megathread is a thread designated for a repeating topic. A pin is how they keep a post at the top. Megathreads are often pinned, and pins are not always megathreads. Read the post. The label in your head matters less than the instruction in the text." },
    ],
    related: ["megathread", "moderator", "subreddit"],
  },
  {
    slug: "wiki",
    name: "Wiki",
    category: "Reddit",
    question: "What is a subreddit wiki?",
    definition: "A subreddit wiki is a set of pages the community keeps for information that should stay findable after a thread scrolls away.",
    more: [
      "Moderators, and sometimes approved members, write pages for the standing answers: the full rules, the buyer’s guide, the list of banned topics, the how-to for posting. A thread is a conversation. A wiki page is the version they want a newcomer to read first. If the wiki answers your question, posting the question again often breaks a rule.",
      "The wiki is also where a community records which kinds of promotion are allowed. Read that page before you read the feed. The feed shows you what got through. The wiki shows you what is supposed to get through. Those are not always the same, and the wiki is the one the removal will quote.",
    ],
    sections: [
      {
        heading: "Read it before you ask",
        body: [
          "Look for a wiki link on the community, often near the rules. Open the page that matches your question. If the answer is there, use it. A post that asks what the wiki already answered will be removed, and sometimes the removal is automatic.",
          "If you are allowed to edit the wiki, edit it to add a fact the community asked for, in the style of the existing pages. Do not add your product to a recommendations page unless the page’s own instructions say contributors may, and even then say that you work on it. A quiet edit that inserts your name is the same pitch, harder to notice, and worse when it is noticed.",
        ],
        points: [
          "The wiki holds the answers that should outlast a thread.",
          "Read it before posting a common question.",
          "Editing rights are not a marketing channel.",
          "Disclose any mention of your own product.",
        ],
      },
      {
        heading: "It can be out of date",
        body: [
          "Wiki pages rot. A recommendation list from two years ago may name a dead product. If you are going to rely on it, check that the page still matches the rules in the sidebar. When they disagree, ask the moderators which one wins. Do not pick the version that happens to allow your post.",
        ],
      },
    ],
    questions: [
      { q: "Can I add my product to a wiki’s tool list?", a: "Only if you can edit that page, the page allows it, and you disclose that you work on it. Many wikis are closed, and an unsolicited message asking a moderator to add you is an ad delivered as a favor. Contribute to the community first, or leave the list alone." },
      { q: "Is the wiki the same as the sidebar?", a: "The sidebar, or the About panel, is the short version: description and rules. The wiki is the long version, when the community has one. Read both. The short version will not always mention the page that gets your post removed." },
    ],
    related: ["sidebar", "subreddit", "moderator"],
  },
  {
    slug: "permalink",
    name: "Permalink",
    category: "Reddit",
    question: "What is a permalink?",
    definition: "A permalink is the stable URL of a single post or a single comment.",
    more: [
      "The feed moves. A permalink does not. It opens that post, or that comment and the parents above it, instead of today’s front page. When you cite a thread, cite the permalink. A link to the subreddit’s home, or a screenshot with no address, makes the reader hunt for a sentence that may already be gone.",
      "A permalink is not a promise the comment stays up. Moderators can remove it, and the author can delete it. If the point matters, quote the sentence in your own notes along with the URL and the date. The URL alone can become a removal notice.",
    ],
    sections: [
      {
        heading: "Link the comment, not the room",
        body: [
          "Use the permalink when you are pointing at a specific remark: in a write-up, in a note to a teammate, in a source on your own page. Linking the whole thread and saying “see the comments” is how a reader never finds the line. Linking one comment lets them read it in place.",
          "Do not permalink your own pitch into a dozen other communities. That is the pitch, traveling. A permalink is for citing. It is not a way to make a removed argument look like a reference.",
        ],
        points: [
          "A post and a comment each have their own URL.",
          "Cite that URL when you refer to the remark.",
          "Quote the sentence too, in case the comment is removed.",
          "A link to the subreddit home is not a citation.",
        ],
      },
      {
        heading: "Share the comment only where it belongs",
        body: [
          "Sending a permalink to a person who asked for it is a favor. Dropping it under an unrelated post, so a new room piles onto an old comment, is a brigade with extra steps. Cite in your own writing. Do not rally a crowd at the URL.",
        ],
      },
    ],
    questions: [
      { q: "Does a permalink include the whole thread?", a: "A comment permalink opens that comment in the thread, with enough parents to see what it answered. It does not open a different, cleaned-up version. The surrounding argument is still there. Read it before you quote the line out of it." },
      { q: "Can I rely on a permalink as a source?", a: "For as long as the comment stays up, and only for what it actually says. Copy the sentence and the date into your notes. If the comment is later deleted, your page should still be accurate, or you should take the claim down with it." },
    ],
    related: ["comment", "thread", "source"],
  },
  {
    slug: "username",
    name: "Username",
    category: "Reddit",
    question: "What is a username?",
    definition: "A username is the public name of a Reddit account.",
    more: [
      "It is not a legal name, and it is not private. Everything posted under it is part of that account’s history, which anyone can open. Choose a name you can say out loud in the community you are joining. A name that is a product pitch, or a joke you will not want attached to a serious reply, is a name you will regret in the first thread.",
      "If you are speaking for a company, the username should not pretend to be a customer. A name like a normal person, posting only about one product, is a disguise readers notice. Use a name you can disclose beside, and disclose it in the comment. The username does not do the disclosure for you.",
    ],
    sections: [
      {
        heading: "The history travels with the name",
        body: [
          "People click the name. They see the other communities, the tone, and whether every post is a link to the same site. Write each comment as if that click will happen, because it will when the comment matters. Deleting a bad comment does not always delete the memory of the name.",
          "One person using several usernames to agree with themselves is a deception, not a branding plan. The pattern is visible, and it is against the site’s rules when it is used to evade a ban or to fake support. Say the thing once, under the name you are willing to stand next to.",
        ],
        points: [
          "The username is public, and so is the history.",
          "Pick a name you can disclose beside.",
          "A product slogan is a bad name for an account that will give advice.",
          "A second name used to praise the first is a fake supporter.",
        ],
      },
      {
        heading: "You cannot rename your way out",
        body: [
          "Changing a username, where the site allows it, does not erase the posts. A new account is a new history, and a new account created to escape a ban is evasion. If the name is the problem, stop and use the appeal the notice gave you. Do not spend the afternoon inventing a fresher disguise.",
        ],
      },
    ],
    questions: [
      { q: "Should a company use the product’s name as the username?", a: "Only if every post from that account will be an official one, and the communities you join allow official accounts. In a discussion, an official name is a billboard walking in. Many rooms ban that on sight. An account a real person uses, which says who they work for in the comment, fits more rooms than a logo with a password." },
      { q: "Can people see my other posts?", a: "Yes. The profile shows the public history. Do not post anything under that name that you would not want a customer, a moderator, or the person you just replied to, to read five minutes later. There is no separate professional feed unless you use a separate account honestly." },
    ],
    related: ["throwaway-account", "self-promotion", "original-poster"],
  },
  {
    slug: "nsfw",
    name: "NSFW",
    category: "Reddit",
    question: "What does NSFW mean?",
    definition: "NSFW means not safe for work: a label that a post is sexual, graphic, or otherwise something a person may not want on a screen in public.",
    more: [
      "The person posting marks it, and some communities are marked that way entirely. The label is a courtesy and, in many places, a rule. It lets someone scroll past. It is not a genre you adopt so a post gets more attention. Mislabeling an ordinary product post as NSFW, or hiding a graphic post without the label, both break trust, and moderators remove them.",
      "A community’s rules decide what requires the label. Read them. If you are not sure, you are probably in the wrong community, or the post does not need the label and does not belong there. Do not use the tag as a wink. Readers and filters both take it literally.",
    ],
    sections: [
      {
        heading: "Mark the post the rules tell you to mark",
        body: [
          "If the content is sexual or graphic and the community allows it, set the label. If the community does not allow it, do not post it and hope the label is a permit. The label describes the post. It does not override a ban.",
          "An ordinary product, a glossary, or a question about software does not need the label. Adding it for reach is how you get reported by people who were not warned about anything, because nothing was there, and by people who were looking for the labeled thing and found an ad.",
        ],
        points: [
          "The label warns people before they open the post.",
          "Community rules decide when it is required.",
          "A label is not permission to break a ban.",
          "Do not add it to chase attention.",
        ],
      },
      {
        heading: "Filters depend on it",
        body: [
          "People hide NSFW posts at work, and some networks block them. If your legitimate post is labeled by mistake, those people will never see it. Check the label before you publish, the same way you check the flair. A wrong label is a wrong room.",
        ],
      },
    ],
    questions: [
      { q: "Will an NSFW tag get more views?", a: "It gets a different audience, including people who filter the tag out entirely. It is not a growth setting. Use it when the content requires it. Using it on a normal post loses the people who hide the tag and annoys the people who did not." },
      { q: "What if I forget the label?", a: "Edit the post and add it, if the community still allows the post at all. If the rules say unlabeled posts of that kind are removed, expect a removal. Apologize once if a moderator asks. Do not repost it unlabeled in a second community." },
    ],
    related: ["flair", "subreddit", "sidebar"],
  },
];

export function glossaryTerm(slug: string) {
  return glossaryTerms.find((term) => term.slug === slug) ?? null;
}
