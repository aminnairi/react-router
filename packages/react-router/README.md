# @aminnairi/react-router

Type-safe router for the React library

## Documentation

- [Requirements](#requirements)
- [Usage](#usage)
  - [Project initialization](#project-initialization)
  - [Dependencies installation](#dependencies-installation)
  - [Library installation](#library-installation)
  - [Setup](#setup)
  - [Startup](#startup)
- [API](#api)
  - [createPage](#createpage)
  - [useNavigateToPage](#usenavigatetopage)
  - [Controlling the navigation direction](#controlling-the-navigation-direction)
  - [useNavigateBack](#usenavigateback)
  - [createRouter](#createrouter)
  - [useIsActivePage](#useisactivepage)
  - [useLocale](#uselocale)
  - [usePrefix](#useprefix)
  - [usePath](#usepath)
  - [The query page parameter](#the-query-page-parameter)
  - [The fragment page parameter](#the-fragment-page-parameter)
- [Features](#features)
  - [TypeScript](#typescript)
  - [No codegen](#no-codegen)
  - [Simplicity](#simplicity)
  - [Transition](#transition)
  - [Error handling](#error-handling)
- [License](#license)
- [Contributing](../CONTRIBUTING.md)
- [Changelogs](#changelogs)
  - [Versions](#versions)
  - [4.1.0](#410)
  - [4.0.1](#401)
  - [4.0.0](#400)
  - [3.0.0](#300)
  - [2.1.0](#210)
  - [2.0.1](#201)
  - [2.0.0](#200)
  - [1.1.0](#110)
  - [1.0.1](#101)
  - [1.0.0](#100)
  - [0.1.1](#011)
  - [0.1.0](#010)

## Requirements

- [Node](https://nodejs.org/)
- [NPM](https://npmjs.com/)

## Usage

### Project initialization

```bash
npm create vite -- --template react-ts project
cd project
```

### Dependencies installation

```bash
npm install
```

### Library installation

```bash
npm install @aminnairi/react-router
```

### Setup

```bash
mkdir src/router
mkdir src/router/pages
touch src/router/pages/home.tsx
```

```tsx
import { createPage } from "@aminnairi/react-router";

export const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home page</h1>;
  },
});
```

```bash
touch src/router/fallback.tsx
```

```tsx
import { useNavigateToPage } from ".";
import { home } from "./pages/home";

export const Fallback = () => {
  const navigateToHomePage = useNavigateToPage(home);

  return <button onClick={navigateToHomePage}>Go back home</button>;
};
```

```bash
touch src/router/issue.tsx
```

```tsx
import { Fragment } from "react";
import { useNavigateToPage } from ".";
import { home } from "./pages/home";

export const Issue = () => {
  const navigateToHomePage = useNavigateToPage(home);

  return (
    <Fragment>
      <h1>An issue occurred</h1>
      <button onClick={navigateToHomePage}>Go back home</button>
    </Fragment>
  );
};
```

```bash
touch src/router/index.ts
```

```ts
import { createRouter } from "@aminnairi/react-router";
import { Fallback } from "./fallback";
import { Issue } from "./issue";
import { home } from "./pages/home";

export const { RouterProvider, RouterView, useNavigateToPage } = createRouter({
  fallback: Fallback,
  issue: Issue,
  pages: [home],
});
```

```bash
touch src/App.tsx
```

```tsx
import { RouterView } from "./router";

export default function App() {
  return <RouterView />;
}
```

```bash
touch src/main.tsx
```

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "./router";
import App from "./App";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </StrictMode>,
);
```

### Startup

```bash
npm run dev
```

## API

### createPage

Creates a new page definition that can then later be used to create a router. It takes the path of the page to create as well as the element that needs to be rendered when a client navigates to this page.

```tsx
import { createPage } from "@aminnairi/react-router";

createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});
```

You can then inject the page inside a router.

```tsx
import { createPage, createRouter } from "@aminnairi/react-router";

const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});
```

You can define a page that has dynamic parameters, and get back into the element the needed parameters.

```tsx
import { createPage } from "@aminnairi/react-router";

createPage({
  path: "/users/:user",
  element: function User({ parameters: { user } }) {
    return <h1>User#{user}</h1>;
  },
});
```

And you can have of course more than one dynamic parameter.

```tsx
import { createPage } from "@aminnairi/react-router";

createPage({
  path: "/users/:user/articles/:article",
  element: function UserArticle({ parameters: { user, article } }) {
    return (
      <h1>
        Article#{article} of user#{user}
      </h1>
    );
  },
});
```

### useNavigateToPage

You can navigate from one page from another.

Note: This hook is returned from `createRouter`, not imported directly from the library.

```tsx
import { Fragment } from "react";
import { createPage, createRouter } from "@aminnairi/react-router";

const login = createPage({
  path: "/login",
  element: function Login() {
    return <h1>Login</h1>;
  },
});

const about = createPage({
  path: "/about",
  element: function About() {
    const navigateToLoginPage = useNavigateToPage(login);

    return (
      <Fragment>
        <h1>About Us</h1>
        <button onClick={navigateToLoginPage}>Login</button>
      </Fragment>
    );
  },
});

const { useNavigateToPage } = createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [login, about],
});

createPage({
  path: "/",
  element: function Home() {
    const navigateToAboutPage = useNavigateToPage(about);

    return (
      <Fragment>
        <h1>Home</h1>
        <button onClick={navigateToAboutPage}>About Us</button>
      </Fragment>
    );
  },
});
```

And you can of course navigate to pages that have dynamic parameters as well.

```tsx
import { Fragment } from "react";
import { createPage, createRouter } from "@aminnairi/react-router";

const user = createPage({
  path: "/users/:user",
  element: function User({ parameters: { user } }) {
    return <h1>User#{user}</h1>;
  },
});

const { useNavigateToPage } = createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [user],
});

createPage({
  path: "/",
  element: function Home() {
    const navigateToUserPage = useNavigateToPage(user);

    return (
      <Fragment>
        <h1>Home</h1>
        <button onClick={() => navigateToUserPage({ user: "123" })}>
          User#123
        </button>
      </Fragment>
    );
  },
});
```

The function returned by `useNavigateToPage` also accepts optional navigation options as its last argument — `{ query, fragment, replace }` — to set the query string and fragment of the target URL, or to replace the current history entry instead of pushing a new one. See [The query page parameter](#the-query-page-parameter) and [The fragment page parameter](#the-fragment-page-parameter) for details and examples.



### Controlling the navigation direction

`useNavigateToPage` accepts an optional second argument — the navigation direction (`"forward"` or `"backward"`) — to control which transition plays, without a separate hook:

```tsx
import { useNavigateToPage } from "../router";
import { home } from "../router/pages/home";

export default function About() {
  const navigateBackToHomePage = useNavigateToPage(home, "backward");

  return <button onClick={navigateBackToHomePage}>Back to home</button>;
}
```

The navigation itself still moves forward in the browser history (it pushes a new history entry, exactly like a plain `useNavigateToPage` call); only the transition is played backward — with a directional `transition` option the `backward` transition is selected, and with a single transition function it receives `"backward"` as its direction. This is useful when the destination logically sits "before" the current page in your app, for example a home or list page reached from a detail page.

The direction can also be set per call, through the `direction` navigation option, which takes precedence over the hook-level second argument:

```tsx
const navigateToHomePage = useNavigateToPage(home);
navigateToHomePage({ direction: "backward" });
```

Note this is different from `useNavigateBack`, which goes back in the browser history itself (`history.back()`).

### useNavigateBack

Allow you to navigate back to the previous page in the browser history, for instance from a back button. This is equivalent to pressing the browser back button: the router treats it as a backward navigation (so the `backward` transition applies, if one is configured).

Note: This hook is returned from `createRouter`, not imported directly from the library.

```tsx
import { IconButton } from "@mui/material";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { useNavigateBack } from "../router";

export default function Layout({ children }) {
  const navigateBack = useNavigateBack();

  return (
    <IconButton onClick={navigateBack} aria-label="Back">
      <ArrowBack />
    </IconButton>
  );
}
```

### createRouter

Creates a router that you can then use to display the view, which is the page matching the current browser's location.

```tsx
import { Fragment, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createRouter, createPage } from "@aminnairi/react-router";

const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

const { RouterProvider, RouterView } = createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

const root = createRoot(rootElement);

const App = () => {
  return (
    <Fragment>
      <header>
        <h1>App</h1>
      </header>
      <main>
        <RouterView />
      </main>
      <footer>Credit © Yourself 2025</footer>
    </Fragment>
  );
};

root.render(
  <StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </StrictMode>,
);
```

You can also activate the View Transition Web API if you want before each page renders. This is nice because by default, the browser already has some styling that allows for a smooth and simple transition between pages.

All you have to do is to provide a `transition` function in the arguments of the `createRouter` function. This function receives the navigation direction (`"forward"` or `"backward"`) and a `next` callback to render the next page.

You can also provide different transitions for forward and backward navigation, by passing an object with both a `forward` and a `backward` transition instead of a single function. The direction is inferred by the router: navigations initiated in the app are forward, while browser back/forward traversals (`popstate`) are matched against the navigation history the router keeps, so using the browser back button picks the `backward` transition and the forward button picks the `forward` one. Both directions are mandatory in this form.

```tsx
import {
  createRouter,
  slideLeftTransition,
  slideRightTransition,
} from "@aminnairi/react-router";

const { RouterProvider, RouterView } = createRouter({
  transition: {
    forward: slideLeftTransition,
    backward: slideRightTransition,
  },
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});
```

Each directional transition still receives the navigation direction and the `next` callback, exactly like a single transition function.

This library also exports several transitions that you can use out-of-the-box: `slideHorizontalTransition`, `slideVerticalTransition`, `crossFadeTransition`, and `scaleFadeTransition`.

```tsx
import { Fragment, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createRouter,
  createPage,
  slideHorizontalTransition,
} from "@aminnairi/react-router";

const home = createPage({
  path: "/",
  element: function Page() {
    return <h1>Home</h1>;
  },
});

const { RouterProvider, RouterView } = createRouter({
  transition: slideHorizontalTransition,
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

const root = createRoot(rootElement);

const App = () => {
  return (
    <Fragment>
      <header>
        <h1>App</h1>
      </header>
      <main>
        <RouterView />
      </main>
      <footer>Credit © Yourself 2025</footer>
    </Fragment>
  );
};

root.render(
  <StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </StrictMode>,
);
```

The `createRouter` takes a functional component that allow you to react to error in case a component throws. You can use the props to get a property `error` containing the error that has been thrown as well as a `reset` function that allow you to reset the error.

```tsx
import { Fragment, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createRouter, createPage } from "@aminnairi/react-router";

const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

const { RouterProvider, RouterView } = createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: ({ error, resetError }) => (
    <Fragment>
      <h1>Error</h1>
      <p>{error.message}</p>
      <button onClick={resetError}>Reset</button>
    </Fragment>
  ),
  pages: [home],
});

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

const root = createRoot(rootElement);

const App = () => {
  return (
    <Fragment>
      <header>
        <h1>App</h1>
      </header>
      <main>
        <RouterView />
      </main>
      <footer>Credit © Yourself 2025</footer>
    </Fragment>
  );
};

root.render(
  <StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </StrictMode>,
);
```

You can also define the issue component from the outside.

```tsx
import { Fragment, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createRouter, createPage, IssueProps } from "@aminnairi/react-router";

const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

const Fallback = () => {
  return <h1>Not found</h1>;
};

const Issue = ({ error, resetError }: IssueProps) => (
  <Fragment>
    <h1>Error</h1>
    <p>{error.message}</p>
    <button onClick={resetError}>Reset</button>
  </Fragment>
);

const { RouterProvider, RouterView } = createRouter({
  fallback: Fallback,
  issue: Issue,
  pages: [home],
});

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

const root = createRoot(rootElement);

const App = () => {
  return (
    <Fragment>
      <header>
        <h1>App</h1>
      </header>
      <main>
        <RouterView />
      </main>
      <footer>Credit © Yourself 2025</footer>
    </Fragment>
  );
};

root.render(
  <StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </StrictMode>,
);
```

You can use a prefix for your routes, useful if you need to publish this app in a scope like GitHub Pages.

You don't have to manually append this prefix when creating pages, its automatically added for you.

```tsx
import { Fragment, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createRouter,
  createPage,
  IssueProps,
} from "@aminnairi/react-router";

const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

const Fallback = () => {
  const navigateToHomePage = useNavigateToPage(home);

  return (
    <Fragment>
      <h1>Not found</h1>
      <button onClick={navigateToHomePage}>Go Back Home</button>
    </Fragment>
  );
};

const Issue = ({ error, resetError }: IssueProps) => (
  <Fragment>
    <h1>Error</h1>
    <p>{error.message}</p>
    <button onClick={resetError}>Reset</button>
  </Fragment>
);

const { RouterProvider, RouterView, useNavigateToPage } = createRouter({
  prefix: "/portfolio",
  fallback: Fallback,
  issue: Issue,
  pages: [home],
});

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

const root = createRoot(rootElement);

const App = () => {
  return (
    <Fragment>
      <header>
        <h1>App</h1>
      </header>
      <main>
        <RouterView />
      </main>
      <footer>Credit © Yourself 2025</footer>
    </Fragment>
  );
};

root.render(
  <StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </StrictMode>,
);
```

### useNavigateToPage

Allow you to create a function that can then be called to navigate to another page inside a React component.

It accepts a page that has been created using `createPage`.

Note: This hook is returned from `createRouter`, not imported directly from the library.

```tsx
import { Fragment } from "react";
import { createPage, createRouter } from "@aminnairi/react-router";

const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

const { useNavigateToPage } = createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});

createPage({
  path: "/about",
  element: function About() {
    const navigateToHomePage = useNavigateToPage(home);

    return (
      <Fragment>
        <h1>About</h1>
        <button onClick={navigateToHomePage}>Home</button>
      </Fragment>
    );
  },
});
```

If this page has dynamic parameters, it forces you to provide them when called inside your component.

The parameters should always be provided as string, as they are the only data type that can be used inside a URL.

```tsx
import { Fragment } from "react";
import { createPage, createRouter } from "@aminnairi/react-router";

const user = createPage({
  path: "/users/:user",
  element: function User({ parameters: { user } }) {
    return <h1>User#{user}</h1>;
  },
});

createPage({
  path: "/about",
  element: function About() {
    const navigateToUserPage = useNavigateToPage(user);

    return (
      <Fragment>
        <h1>About</h1>
        <button onClick={() => navigateToUserPage({ user: "123" })}>
          Home
        </button>
      </Fragment>
    );
  },
});
```

### useIsActivePage

Allow you to check if a page is currently active.

Note: This hook is returned from `createRouter`, not imported directly from the library.

```tsx
// router/index.ts
import { createPage, createRouter } from "@aminnairi/react-router";

export const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

export const about = createPage({
  path: "/about",
  element: function About() {
    return <h1>About</h1>;
  },
});

export const { useIsActivePage } = createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home, about],
});
```

```tsx
// components/layout.tsx
import { Fragment } from "react";
import { useIsActivePage, useNavigateToPage } from "../router";
import { home, about } from "../router";

export default function Layout() {
  const isHomeActive = useIsActivePage(home);
  const isAboutActive = useIsActivePage(about);

  return (
    <Fragment>
      <nav>
        <button style={{ fontWeight: isHomeActive ? "bold" : "normal" }}>
          Home
        </button>
        <button style={{ fontWeight: isAboutActive ? "bold" : "normal" }}>
          About
        </button>
      </nav>
    </Fragment>
  );
}
```

### useLocale

Allow you to get and set the current locale for internationalization.

Note: This hook is returned from `createRouter`, not imported directly from the library.

```tsx
// router/index.ts
import { createPage, createRouter } from "@aminnairi/react-router";

export const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

export const { RouterProvider, RouterView, useLocale } = createRouter({
  locales: ["en", "fr"],
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});
```

```tsx
// components/layout.tsx
import { Fragment } from "react";
import { useLocale } from "../router";

export default function Layout() {
  const { locale, setLocale } = useLocale();

  return (
    <Fragment>
      <nav>
        <p>Current locale: {locale ?? "none"}</p>
        <button onClick={() => setLocale("en")}>English</button>
        <button onClick={() => setLocale("fr")}>Français</button>
      </nav>
    </Fragment>
  );
}
```

### usePrefix

Allow you to get the current route prefix.

Note: This hook is returned from `createRouter`, not imported directly from the library.

```tsx
// router/index.ts
import { createPage, createRouter } from "@aminnairi/react-router";

export const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

export const { RouterProvider, RouterView, usePrefix } = createRouter({
  prefix: "/portfolio",
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});
```

```tsx
// components/layout.tsx
import { Fragment } from "react";
import { usePrefix } from "../router";

export default function Layout() {
  const { prefix } = usePrefix();

  return (
    <Fragment>
      <nav>
        <p>Current prefix: {prefix ?? "none"}</p>
      </nav>
    </Fragment>
  );
}
```

### usePath

Allow you to get the current path.

Note: This hook is returned from `createRouter`, not imported directly from the library.

```tsx
// router/index.ts
import { createPage, createRouter } from "@aminnairi/react-router";

export const home = createPage({
  path: "/",
  element: function Home() {
    return <h1>Home</h1>;
  },
});

export const { RouterProvider, RouterView, usePath } = createRouter({
  fallback: () => <h1>Not found</h1>,
  issue: () => <h1>An error occurred</h1>,
  pages: [home],
});
```

```tsx
// components/layout.tsx
import { Fragment } from "react";
import { usePath } from "../router";

export default function Layout() {
  const { path } = usePath();

  return (
    <Fragment>
      <nav>
        <p>Current path: {path}</p>
      </nav>
    </Fragment>
  );
}
```

### The query page parameter

The query string (the `?page=2&q=...` part) of the current URL is passed directly to every page element, next to the path `parameters`, as a `URLSearchParams` instance named `query`. This is the only way to read it — there is no hook for it — so a page receives new values simply by re-rendering when the URL changes (navigation, back/forward, or a manual `history` update followed by a `pushstate` event).

Query parameters never take part in page matching, and navigating to the same page with only a different query string (or fragment) does not replay the page transition.

```tsx
import { createPage } from "@aminnairi/react-router";

export const users = createPage({
  path: "/users",
  element: function UsersPage({ parameters, query, fragment }) {
    return (
      <Fragment>
        <p>Current page: {query.get("page") ?? "none"}</p>
        <p>Tags: {query.getAll("tag").join(", ")}</p>
        <p>Fragment: {fragment || "none"}</p>
      </Fragment>
    );
  },
});
```

`query` is a standard `URLSearchParams`, so you can use `get`, `getAll`, `has`, `keys`, `entries`, and so on. Note that you should treat it as read-only: mutating it does not update the URL. To change the query parameters, navigate instead (see below).

#### Updating the query with useNavigateToPage

The function returned by `useNavigateToPage` accepts an optional navigation options argument, as its second argument for pages with dynamic parameters, or as its first (and only) argument for pages without parameters:

```tsx
import { useNavigateToPage } from "../router";
import { users } from "../router/pages/users";
import { user } from "../router/pages/user";

const navigateToUsersPage = useNavigateToPage(users);
const navigateToUserPage = useNavigateToPage(user);

// From a plain record — arrays produce repeated keys (?tag=a&tag=b),
// null/undefined values are skipped:
navigateToUsersPage({ query: { page: "2", tag: ["a", "b"] } });

// Or from a URLSearchParams instance:
navigateToUsersPage({ query: new URLSearchParams("page=2&q=hello") });

// Pages with dynamic parameters take them first, then the options:
navigateToUserPage({ user: "123" }, { query: { tab: "posts" } });
```

Navigating replaces the whole query string: any parameter you don't provide is removed. To update a single parameter while keeping the others, clone the current `query` prop, tweak it, and pass it back:

```tsx
export const users = createPage({
  path: "/users",
  element: function UsersPage({ query }) {
    const navigateToUsersPage = useNavigateToPage(users);

    const nextQuery = new URLSearchParams(query);
    nextQuery.set("email", "hildegard"); // set or overwrite
    nextQuery.delete("page");            // remove a parameter

    return <button onClick={() => navigateToUsersPage({ query: nextQuery })}>Apply</button>;
  },
});
```

Passing no `query` option at all also clears the query string. Because the current page doesn't change, no transition is replayed and the page element simply re-renders with the new `query` prop.

#### Replacing instead of pushing a new history entry

By default, navigating pushes a new entry onto the browser history, which is what you want for pagination-like changes. When the query string changes very frequently — for example on every keystroke of a filter input — use the `replace` option instead, which updates the current history entry in place:

```tsx
import { TextField } from "@mui/material";

export const users = createPage({
  path: "/users",
  element: function UsersPage({ query }) {
    const navigateToUsersPage = useNavigateToPage(users);

    const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextQuery = new URLSearchParams(query);

      if (event.target.value) {
        nextQuery.set("email", event.target.value);
      } else {
        nextQuery.delete("email");
      }

      // replace: true — typing doesn't create a history entry per keystroke
      navigateToUsersPage({ query: nextQuery, replace: true });
    };

    return (
      <TextField
        variant="standard"
        label="email"
        value={query.get("email") ?? ""}
        onChange={handleEmailChange}
      />
    );
  },
});
```

### The fragment page parameter

The fragment (the `#section` part, without the leading `#`) of the current URL is likewise passed directly to every page element as a string prop named `fragment` (`""` when the URL has no fragment), next to `parameters` and `query`. There is no hook for it. The page element re-renders whenever the fragment changes, including plain `hashchange`s that don't change the page — for example clicking an `<a href="#section">` anchor or assigning `window.location.hash`.

```tsx
import { createPage } from "@aminnairi/react-router";

export const users = createPage({
  path: "/users",
  element: function UsersPage({ parameters, query, fragment }) {
    return <p>Current fragment: {fragment || "none"}</p>;
  },
});
```

#### Updating the fragment with useNavigateToPage

Set the fragment through the same navigation options argument as the query:

```tsx
import { useNavigateToPage } from "../router";
import { users } from "../router/pages/users";
import { user } from "../router/pages/user";

const navigateToUsersPage = useNavigateToPage(users);
const navigateToUserPage = useNavigateToPage(user);

// Go to /users?page=2#top (leading "#" is optional in the value):
navigateToUsersPage({ query: { page: "2" }, fragment: "top" });

// Pages with dynamic parameters:
navigateToUserPage({ user: "123" }, { fragment: "comments" });

// Clear the fragment by passing an empty string:
navigateToUsersPage({ fragment: "" });
```

As with the query, omitting the `fragment` option removes any fragment from the target URL, changing only the fragment does not replay the page transition, and `replace: true` can be combined with it. You can also change the fragment without the router at all — `window.location.hash = "top"` or a plain anchor link — and the page element will re-render with the new `fragment` prop on the resulting `hashchange` event.

The query and the fragment are preserved when the locale changes through `useLocale`, and when the router normalizes the URL on load (adding the prefix/locale).

## Features

### TypeScript

This library has been written in TypeScript from the ground up, no manual definition types created, only pure TypeScript.

Type-safety has been the #1 goal, this means that you can fearlessly refactor your code without forgetting to update one part of your code that might break, types got you covered.

### No codegen

Code generation is useful in environment where multiple languages may be used, but in the case of a Web application written in TypeScript, there is no need for any codegen at all, thus reducing the surface of errors possibly generated by such tools, and greatly reducing complexity when setting up a router.

### Simplicity

This library does nothing more other than abstracting for your the complexity of using the History Web API, as well as providing you with type safety out of the box.

This means that you can use this library with other popular solutions for handling metadata for instance.

### Transition

Support for the View Transition API is built-in and allows for painless and smooth view transition out-of-the-box. You can create your own transition animation, and the library also exports several transitions ready to be used: `slideHorizontalTransition`, `slideLeftTransition`, `slideRightTransition`, `slideVerticalTransition`, `crossFadeTransition`, and `scaleFadeTransition`.

### Error handling

Never fear having a blank page again when a component throws. This library lets you define a functional component that will answer to any error that might be raised by any pages so that you can react accordingly by providing a nice and friendly error page instead of a blank or white page.

## License

See [`LICENSE`](./LICENSE).

## Changelogs

### Versions

- [`4.1.0`](#410)
- [`4.0.1`](#401)
- [`4.0.0`](#400)
- [`3.0.2`](#302)
- [`3.0.1`](#301)
- [`3.0.0`](#300)
- [`2.1.0`](#210)
- [`2.0.1`](#201)
- [`2.0.0`](#200)
- [`1.1.0`](#110)
- [`1.0.1`](#101)
- [`1.0.0`](#100)
- [`0.1.1`](#011)
- [`0.1.0`](#010)

### 4.1.0

#### Major changes

None.

#### Minor changes

- Page elements now receive the current query string and fragment as props, next to the path `parameters`: `function UsersPage({ parameters, query, fragment })`. `query` is a `URLSearchParams` instance and `fragment` is the URL fragment without its leading `#` (`""` when absent). These props are the only way to read the query and fragment, and the page element re-renders whenever they change — including on plain `hashchange`s that don't change the page.
- The function returned by `useNavigateToPage` now accepts optional navigation options (`{ query, fragment, replace, direction }`) as its last argument, to set the query string (from a record — arrays produce repeated keys, `null`/`undefined` values are skipped — or from a `URLSearchParams`) and the fragment of the target URL, or to replace the current history entry instead of pushing a new one (`replace: true`, useful for per-keystroke updates such as filter inputs). Navigating replaces the whole query string and fragment, so clone the current `query` prop to tweak a single parameter while keeping the others.
- Navigating with only a different query string and/or fragment no longer replays the page transition, and the query and fragment are preserved when the locale changes through `useLocale` and when the router normalizes the URL on load.
- Exported the `NavigationOptions` type as well as the `parseQuery` and `parseFragment` helper functions.
- The `transition` option of `createRouter` now also accepts an object with separate `forward` and `backward` transitions, selected automatically based on the navigation direction — including browser back/forward button traversals, which the router distinguishes by tracking its navigation history. Exported the `DirectionalTransition` and `TransitionOption` types, the `resolveTransition` and `getNavigationDirection` helpers, and the `slideLeftTransition` and `slideRightTransition` transitions (always sliding left and right respectively, meant to be used as the `forward` and `backward` transitions), a `useNavigateBack` hook to navigate back in the browser history, and an optional direction argument on `useNavigateToPage` (second argument of the hook, or the `direction` navigation option) to play the backward transition while still navigating forward in the history.

#### Bug & security fixes

- None.
- Added tests for the new `parseQuery` and `parseFragment` helpers, and an example users page demonstrating URL-driven filters.

### 4.0.0

#### Major changes

- Externalized React from the build output to prevent hooks mismatch issues with consumer applications. Consumers are now required to have React as a dependency in their project.

#### Minor changes

- Explicitly set the build output format to ESM.

#### Bug & security fixes

- Fixed lint error in the source code dependencies.

### 4.0.1

#### Major changes

None.

#### Minor changes

None.

#### Bug & security fixes

- Fixed path normalization to preserve case-sensitivity in dynamic path segments (e.g., `/users/:userIdentifier`).

### 3.0.2

#### Major changes

None.

#### Minor changes

None.

#### Bug & security fixes

- Fixed the output file path in the rolldown configuration (changed from `dist/index.ts` to `dist/index.js`)

### 3.0.1

#### Major changes

None.

#### Minor changes

None.

#### Bug & security fixes

- Fixed incorrect imports in documentation - hooks like `useNavigateToPage`, `useIsActivePage`, `useLocale`, `usePrefix`, and `usePath` are returned from `createRouter` and should not be imported directly from the package
- Fixed file structure in documentation setup guide to properly separate files and avoid duplicate code definitions
- Updated issue component examples to use exported `IssueProps` type instead of inline type definitions

### 3.0.0

#### Major changes

- Full rewrite of the library implementation
- Added `locales` support for internationalization
- Added `useLocale` hook for locale management
- Added `usePrefix` and `usePath` hooks
- Renamed `slideFadeTransition` to `slideHorizontalTransition` and added new transitions: `scaleFadeTransition`, `crossFadeTransition`, `slideVerticalTransition`
- Changed API structure: `router.View` → `router.RouterView` and `router.Provider` → `RouterProvider`
- Renamed `reset` to `resetError` in `IssueProps`
- Renamed internal functions: `doesRouteMatchPath` → `matchPath`, `getParameters` → `matchParameters`
- Added `Uri` class for URL parsing
- Changed `createRouter` return value structure
- Removed `useLink`, `useSearch`, and `useHash` hooks and `UseLinkRenderFunction` type

#### Minor changes

- Added better URL normalization with `normalize` function
- Improved error handling with `ErrorBoundary` component

#### Bug & security fixes

- None.

### 2.1.0

#### Major changes

None.

#### Minor changes

- Added optional `render` parameter to `useLink` hook for custom render functions
- Added `UseLinkRenderFunction` type for custom render function signatures

#### Bug & security fixes

None.

### 2.0.1

#### Major changes

None.

#### Minor changes

- Now running a linter with eslint and TypeScript and a stricter configuration to prevent type errors

#### Bug & security fixes

- Fixed an error while the error boundary was not using an override when using a stricter typescript configuration

### 2.0.0

#### Major changes

- The `transition` property in `createRouter` is now a function instead of a boolean, which allows for more control over the animation. This is a breaking change.
- A `slideFadeTransition` is now exported and can be used directly.

#### Minor changes

None.

#### Bug & security fixes

None.

### 1.1.0

#### Major changes

None.

#### Minor changes

- Added a new `useLink` hook to create components that allow for navigating to another page

#### Bug & security fixes

None.

### 1.0.1

#### Major changes

None.

#### Minor changes

None.

#### Bug & security fixes

- Fixed an issue when navigating to a page that already starts with a slash

### 1.0.0

#### Major changes

- The arguments of `findPage` have moved from an object to regular arguments, with the first one being the path, and the second being the current route
- Removed the `page.navigate` property in favor of the new `useNavigateTo` hook
- The `createPage` now returns the page directly instead of exposing it in an object

#### Minor changes

- Added a `Provider` component from the created `router` which exposes variables for the children such as the location
- Added a new `useIsActivePage` hook for the created `router` which helps computing if a given page is active or not
- Added a new `useSearch` hook for the created `router` for getting search parameters from the current URL
- Added a new `useHash` hook for the created `router` for getting the URL fragment
- Added a new `sanitizePath` function for removing unecessary and extra slashes in a given string
- Added a new `useNavigateTo` hook that replaces the old `page.navigate` function
- Added a `prefix` property in order to use prefix for routes that need it like GitHub Pages

### 0.1.1

#### Major changes

None.

#### Minor changes

None.

#### Bug & security fixes

Fixed peer dependency for react.

### 0.1.0

#### Major changes

None.

#### Minor changes

None.

#### Bug & security fixes

None.
