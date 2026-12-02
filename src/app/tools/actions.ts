"use server";

import { bestTime, checkAccount, checkPost, findComments, relatedSubs } from "@/lib/tools/reddit";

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
