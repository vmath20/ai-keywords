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
    related: ["keyword", "organic-search", "on-page-seo"],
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
    related: ["search-engine-optimization", "citation", "on-page-seo"],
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
    related: ["serp", "zero-click-search", "answer-engine-optimization"],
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
    related: ["title-tag", "meta-description", "search-engine-optimization"],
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
    related: ["generative-engine-optimization", "citation", "featured-snippet"],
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
    related: ["generative-engine-optimization", "ai-overview", "citation"],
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
    related: ["buyer-persona", "content-marketing", "call-to-action"],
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
    related: ["positioning", "search-intent", "community-marketing"],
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
    related: ["comment", "original-poster", "subreddit"],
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
    related: ["karma", "comment", "thread"],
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
    related: ["subreddit", "flair", "reddiquette"],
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
];

export function glossaryTerm(slug: string) {
  return glossaryTerms.find((term) => term.slug === slug) ?? null;
}
