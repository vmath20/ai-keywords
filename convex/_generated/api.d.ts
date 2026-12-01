/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as check from "../check.js";
import type * as checkData from "../checkData.js";
import type * as composio from "../composio.js";
import type * as crons from "../crons.js";
import type * as generate from "../generate.js";
import type * as gsc from "../gsc.js";
import type * as guard from "../guard.js";
import type * as http from "../http.js";
import type * as intake from "../intake.js";
import type * as logos from "../logos.js";
import type * as pages from "../pages.js";
import type * as pagesData from "../pagesData.js";
import type * as projects from "../projects.js";
import type * as prompts from "../prompts.js";
import type * as reddit from "../reddit.js";
import type * as scan from "../scan.js";
import type * as scanData from "../scanData.js";
import type * as taxonomy from "../taxonomy.js";
import type * as users from "../users.js";
import type * as validators from "../validators.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  check: typeof check;
  checkData: typeof checkData;
  composio: typeof composio;
  crons: typeof crons;
  generate: typeof generate;
  gsc: typeof gsc;
  guard: typeof guard;
  http: typeof http;
  intake: typeof intake;
  logos: typeof logos;
  pages: typeof pages;
  pagesData: typeof pagesData;
  projects: typeof projects;
  prompts: typeof prompts;
  reddit: typeof reddit;
  scan: typeof scan;
  scanData: typeof scanData;
  taxonomy: typeof taxonomy;
  users: typeof users;
  validators: typeof validators;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authGoogle: import("@convex-dev/auth/components/google/_generated/component.js").ComponentApi<"authGoogle">;
};
