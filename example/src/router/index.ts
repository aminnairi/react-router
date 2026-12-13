import { createRouter, slideLeftTransition, slideRightTransition } from "@aminnairi/react-router";
import { home } from "./pages/home";
import { user } from "./pages/user";
import { about } from "./pages/about";
import { users } from "./pages/users";
import { Fallback } from "./fallback";
import { Issue } from "./issue";

export const { RouterProvider, useLocale, RouterView, useNavigateToPage, useNavigateBack, useIsActivePage, } = createRouter({
  transition: {
    forward: slideLeftTransition,
    backward: slideRightTransition,
  },
  prefix: "github",
  locales: ["en", "fr"],
  issue: Issue,
  fallback: Fallback,
  pages: [
    home,
    user,
    about,
    users
  ]
});
