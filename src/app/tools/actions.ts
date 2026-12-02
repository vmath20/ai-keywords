"use server";

import { audienceMap, bestTime, checkAccount, checkPost, compareSubs, findComments, mentionTrend, relatedSubs, scoreSpread } from "@/lib/tools/reddit";

export async function runAccountCheck(username: string) {
  return checkAccount(username);
}

export async function runPostCheck(input: { subreddit: string; title: string; body: string }) {
  return checkPost(input);
}

export async function runBestTime(subreddit: string) {
  return bestTime(subreddit);
}

export async function runRelated(subreddit: string) {
  return relatedSubs(subreddit);
}

export async function runCommentSearch(query: string) {
  return findComments(query);
}

export async function runAudienceMap(query: string) {
  return audienceMap(query);
}

export async function runMentionTrend(query: string) {
  return mentionTrend(query);
}

export async function runCompare(input: string) {
  return compareSubs(input);
}

export async function runScoreSpread(subreddit: string) {
  return scoreSpread(subreddit);
}
