import { Component, createContext, type Dispatch, type FunctionComponent, type ReactNode, type SetStateAction, useCallback, useContext, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";

export interface IssueProps {
  error: Error | null,
  resetError: () => void
}

export interface Router<Path extends string, Locale> {
  prefix?: string
  locales?: Locale[]
  transition?: TransitionOption
  fallback: FunctionComponent
  issue: FunctionComponent<IssueProps>
  pages: Array<Page<Path>>
}

export interface RouterProviderProps {
  children: ReactNode
}

export interface RouterContextInterface<Locale> {
  locale: Locale | null
  prefix: string | null
  path: string
  query: URLSearchParams
  fragment: string
  setLocale: Dispatch<SetStateAction<Locale | null>>
}

export interface NavigationOptions {
  query?: URLSearchParams | Record<string, string | string[] | null | undefined>
  fragment?: string
  replace?: boolean
  direction?: NavigationDirection
}

export function parseQuery(search: string): URLSearchParams {
  return new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
}

export function parseFragment(hash: string): string {
  const fragment = hash.startsWith("#") ? hash.slice(1) : hash;

  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

export type NavigationDirection = "forward" | "backward";

export function normalize(uri: string) {
  return uri
    .trim()
    .replace(/\/+/g, "/")
    .replace(/^\/+|\/$/g, "");
}

function matchPath(path: string, pathname: string) {
  const pathParts = normalize(path).split("/").filter(Boolean);
  const pathnameParts = normalize(pathname).split("/").filter(Boolean);

  return pathParts.length === pathnameParts.length && pathParts.every((pathPart, index) => {
    return pathPart.startsWith(":") || pathPart === pathnameParts.at(index);
  });
}

function matchParameters(path: string, pathname: string): Record<string, string> {
  const pathParts = normalize(path).split("/").filter(Boolean);
  const pathnameParts = normalize(pathname).split("/").filter(Boolean);

  if (pathParts.length !== pathnameParts.length) {
    return {};
  }

  return pathParts.reduce((parameters, pathPart, index) => {
    if (!pathPart.startsWith(":")) {
      return parameters;
    }

    return {
      ...parameters,
      [pathPart.slice(1)]: pathnameParts.at(index) ?? ""
    }
  }, {});
}

export class Uri<Locale> {
  private constructor(public readonly path: string, public readonly prefix: string | null, public readonly locale: Locale | null) { }

  public static from<Locale>(uri: string, expectedPrefix?: string, expectedLocales?: Locale[]): Uri<Locale> {
    const [prefixOrLocale, localeOrNothing, ...parts] = normalize(uri).split("/");
    const locales = expectedLocales ?? [];

    if (expectedPrefix && prefixOrLocale && prefixOrLocale === normalize(expectedPrefix)) {
      const locale = locales.find(expectedLocale => expectedLocale === localeOrNothing);

      if (locale) {
        return new Uri<Locale>(
          parts.join("/"),
          prefixOrLocale,
          locale,
        );
      }

      return new Uri<Locale>(
        [localeOrNothing, ...parts].join("/"),
        prefixOrLocale,
        null
      );
    }

    const locale = locales.find(expectedLocale => expectedLocale === prefixOrLocale);

    if (locale) {
      return new Uri<Locale>(
        [localeOrNothing, ...parts].join("/"),
        null,
        locale
      );
    }

    return new Uri<Locale>(
      [prefixOrLocale, localeOrNothing, ...parts].join("/"),
      null,
      null
    );
  }
}

export type ExtractParams<Path extends string> =
  Path extends `${string}:${infer Param}/${infer Rest}`
  ? Param | ExtractParams<Rest>
  : Path extends `${string}:${infer Param}`
  ? Param
  : never

export type Params<Path extends string> = {
  [Key in ExtractParams<Path>]: string
}

export interface PageParams<Path extends string> {
  parameters: Params<Path>
  query: URLSearchParams
  fragment: string
}

export interface Page<Path extends string> {
  path: Path
  element: FunctionComponent<PageParams<Path>>
}

interface ErrorBoundaryProps {
  children: ReactNode;
  issue: FunctionComponent<IssueProps>;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, IssueProps> {
  public constructor(props: ErrorBoundaryProps) {
    super(props);

    this.state = {
      error: null,
      resetError: this.resetError.bind(this)
    };
  }

  private resetError() {
    this.setState({ error: null });
  }

  public static getDerivedStateFromError(error: Error) {
    return {
      error
    };
  }

  public override componentDidCatch(error: unknown) {
    this.setState({
      error: error instanceof Error ? error : new Error(String(error))
    });
  }

  public override render() {
    if (this.state.error) {
      const Issue = this.props.issue;

      return <Issue error={this.state.error} resetError={this.state.resetError} />;
    }

    return this.props.children;
  }
}

export function createPage<Path extends string>(page: Page<Path>): Page<Path> {
  return {
    ...page,
    path: normalize(page.path) as Path
  };
}

export type Transition = (direction: "forward" | "backward", next: () => void) => void;

export interface DirectionalTransition {
  forward: Transition
  backward: Transition
}

export type TransitionOption = Transition | DirectionalTransition;

const defaultTransition: Transition = (_, next) => {
  next();
};

export function resolveTransition(transition: TransitionOption | undefined, direction: NavigationDirection): Transition {
  if (typeof transition === "function") {
    return transition;
  }

  return transition?.[direction] ?? (direction === "forward" ? transition?.backward : transition?.forward) ?? defaultTransition;
}

export function getNavigationDirection(stack: readonly string[], index: number, targetPath: string, source: "push" | "popstate"): { direction: NavigationDirection, stack: string[], index: number } {
  const normalizedTarget = normalize(targetPath);

  if (source === "push") {
    if (stack.at(index) === normalizedTarget) {
      return { direction: "forward", stack: [...stack], index };
    }

    return { direction: "forward", stack: [...stack.slice(0, index + 1), normalizedTarget], index: index + 1 };
  }

  if (index > 0 && stack.at(index - 1) === normalizedTarget) {
    return { direction: "backward", stack: [...stack], index: index - 1 };
  }

  if (stack.at(index + 1) === normalizedTarget) {
    return { direction: "forward", stack: [...stack], index: index + 1 };
  }

  if (stack.at(index) === normalizedTarget) {
    return { direction: "backward", stack: [...stack], index };
  }

  const nextStack = [...stack];
  nextStack[index] = normalizedTarget;
  return { direction: "backward", stack: nextStack, index };
}

export const scaleFadeTransition: Transition = async (direction: NavigationDirection, next) => {
  try {
    const transition = document.startViewTransition(() => {
      next();
    });

    await transition.ready;

    document.documentElement.animate(
      [
        {
          transform: 'scale(1)',
          opacity: 1
        },
        {
          transform: direction === "forward" ? "scale(1.04)" : "scale(0.96)",
          opacity: 0
        }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-old(root)`,
      }
    );

    document.documentElement.animate(
      [
        {
          transform: direction === "forward" ? "scale(0.96)" : "scale(1.04)",
          opacity: 0
        },
        {
          transform: 'scale(1)',
          opacity: 1
        }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-new(root)`,
      }
    );
  } catch (error) {
    console.error(error);
  }
}

export const crossFadeTransition: Transition = async (direction: NavigationDirection, next) => {
  try {
    const transition = document.startViewTransition(() => {
      next();
    });

    await transition.ready;

    document.documentElement.animate(
      [
        { opacity: 1 },
        { opacity: 0 }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-old(root)`,
      }
    );

    document.documentElement.animate(
      [
        { opacity: 0 },
        { opacity: 1 }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-new(root)`,
      }
    );
  } catch (error) {
    console.error(error);
  }
}

async function slideHorizontal(direction: NavigationDirection, next: () => void) {
  try {
    const transition = document.startViewTransition(() => {
      next();
    });

    await transition.ready;

    document.documentElement.animate(
      [
        { transform: 'translateX(0)' },
        { transform: direction === "forward" ? 'translateX(-100%)' : 'translateX(100%)' }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-old(root)`,
      }
    );

    document.documentElement.animate(
      [
        { transform: direction === "forward" ? 'translateX(100%)' : 'translateX(-100%)' },
        { transform: 'translateX(0)' }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-new(root)`,
      }
    );
  } catch (error) {
    console.error(error);
  }
}

export const slideHorizontalTransition: Transition = (direction, next) => slideHorizontal(direction, next);

export const slideLeftTransition: Transition = (_direction, next) => slideHorizontal("forward", next);

export const slideRightTransition: Transition = (_direction, next) => slideHorizontal("backward", next);

export const slideVerticalTransition: Transition = async (direction: NavigationDirection, next) => {
  try {
    const transition = document.startViewTransition(() => {
      next();
    });

    await transition.ready;

    document.documentElement.animate(
      [
        { transform: 'translateY(0)' },
        { transform: direction === "forward" ? 'translateY(-100%)' : 'translateY(100%)' }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-old(root)`,
      }
    );

    document.documentElement.animate(
      [
        { transform: direction === "forward" ? 'translateY(100%)' : 'translateY(-100%)' },
        { transform: 'translateY(0)' }
      ],
      {
        duration: 200,
        easing: "ease-in-out",
        fill: "both",
        pseudoElement: `::view-transition-new(root)`,
      }
    );
  } catch (error) {
    console.error(error);
  }
}

export function createRouter<Locale extends string = never, Path extends string = never>({ prefix: expectedPrefix, locales, pages, fallback: Fallback, issue: Issue, transition }: Router<Path, Locale>) {
  const RouterContext = createContext<RouterContextInterface<Locale>>({
    locale: null,
    prefix: null,
    path: "/",
    query: new URLSearchParams(),
    fragment: "",
    setLocale: () => { },
  });


  function useIsActivePage<P extends Path>(page: Page<P>): boolean {
    const { path } = usePath();
    return matchPath(page.path, path);
  }

  function useLocale() {
    const context = useContext(RouterContext);

    if (!context) {
      throw new Error("component using the useLocale hook has not been wrapped inside RouterProvider.");
    }

    return {
      locale: context.locale,
      setLocale: (locale: Locale) => {
        if (!locales?.includes(locale)) {
          return;
        }

        const search = context.query.toString();
        const fragment = context.fragment;
        window.history.pushState(null, "", `/${normalize(`${context.prefix ?? ""}/${locale}/${context.path}`)}${search ? `?${search}` : ""}${fragment ? `#${fragment}` : ""}`);
        window.dispatchEvent(new Event("pushstate"));
      }
    }
  }

  function usePrefix() {
    const context = useContext(RouterContext);

    if (!context) {
      throw new Error("Component using the usePrefix hook has not been wrapped inside RouterProvider");
    }

    return {
      prefix: context.prefix
    };
  }

  function usePath() {
    const context = useContext(RouterContext);

    if (!context) {
      throw new Error("Component using the usePath hook has not been wrapped inside RouterProvider");
    }

    return {
      path: context.path,
    };
  }

  function useNavigateToPageInternal<P extends Path>(page: Page<P>, forcedDirection?: NavigationDirection) {
    const { locale } = useLocale();
    const { prefix } = usePrefix();

    type NavigateArguments = ExtractParams<P> extends never ? [NavigationOptions?] : [Params<P>, NavigationOptions?];

    return useCallback((...args: NavigateArguments) => {
      const [firstArgument, secondArgument] = args as unknown[];
      const params = page.path.includes(":") ? firstArgument : undefined;
      const options = (page.path.includes(":") ? secondArgument : firstArgument) as NavigationOptions | undefined;

      const path = Object.entries((params ?? {}) as Record<string, string>).reduce<string>((oldParams, [name, value]) => {
        return oldParams.replace(new RegExp(`:${name}`, "g"), String(value));
      }, page.path);

      const pathname = `/${normalize(`${prefix ?? ""}/${locale ?? ""}/${path}`)}`
      const url = new URL(pathname, window.location.origin);

      if (options?.query instanceof URLSearchParams) {
        url.search = options.query.toString();
      } else if (options?.query) {
        for (const [name, value] of Object.entries(options.query)) {
          if (value === null || value === undefined) {
            continue;
          }

          if (Array.isArray(value)) {
            value.forEach(item => url.searchParams.append(name, item));
          } else {
            url.searchParams.set(name, value);
          }
        }
      }

      if (options?.fragment !== undefined) {
        url.hash = options.fragment.replace(/^#/, "");
      }

      console.log({ pathname: `${url.pathname}${url.search}${url.hash}` });

      if (options?.replace) {
        window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
      } else {
        window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
      }
      const direction = options?.direction ?? forcedDirection;
      window.dispatchEvent(direction ? new CustomEvent("pushstate", { detail: { direction } }) : new Event("pushstate"));
    }, [page, locale, prefix, forcedDirection]) as ((...args: NavigateArguments) => void) & (() => void);
  }

  function useNavigateToPage<P extends Path>(page: Page<P>, direction?: NavigationDirection) {
    return useNavigateToPageInternal(page, direction);
  }

  function useNavigateBack() {
    return useCallback(() => {
      window.history.back();
    }, []);
  }

  function RouterProvider({ children }: RouterProviderProps) {
    const uri = useMemo(() => Uri.from(window.location.pathname, expectedPrefix, locales), []);
    const [locale, setLocale] = useState(uri.locale);
    const [path, setPath] = useState(uri.path);
    const [prefix, setPrefix] = useState(uri.prefix);
    const [search, setSearch] = useState(() => window.location.search);
    const [fragment, setFragment] = useState(() => parseFragment(window.location.hash));
    const navigationStack = useRef<string[]>([normalize(uri.path)]);
    const navigationIndex = useRef(0);

    function setHash(newHash: string) {
      window.location.hash = newHash;
    }

    const value = useMemo(() => {
      return {
        locale,
        path,
        prefix: prefix ?? null,
        query: parseQuery(search),
        fragment,
        setLocale,
        setHash,
      };
    }, [locale, prefix, path, search, fragment]);

    const onNavigation = useEffectEvent((source: "push" | "popstate", forcedDirection?: NavigationDirection) => {
      const pathname = normalize(window.location.pathname);
      const uri = Uri.from(pathname, expectedPrefix, locales);
      const { direction: detectedDirection, stack, index } = getNavigationDirection(navigationStack.current, navigationIndex.current, uri.path, source);
      const direction = forcedDirection ?? detectedDirection;
      navigationStack.current = stack;
      navigationIndex.current = index;

      const currentTransition: Transition = resolveTransition(transition, direction);

      if (normalize(uri.path) === normalize(path)) {
        setLocale(uri.locale);
        setPrefix(uri.prefix);
        setSearch(window.location.search);
        setFragment(parseFragment(window.location.hash));
        return;
      }

      currentTransition(direction, () => {
        setLocale(uri.locale);
        setPath(uri.path);
        setPrefix(uri.prefix);
        setSearch(window.location.search);
        setFragment(parseFragment(window.location.hash));
      });
    });

    const onMount = useEffectEvent(() => {
      const pathname = `/${normalize(window.location.pathname)}`;
      const uri = Uri.from(pathname, expectedPrefix, [locale, ...locales ?? []]);
      const newPathname = `/${normalize(`${uri.prefix ?? expectedPrefix ?? ""}/${uri.locale ?? locales?.at(0) ?? ""}/${uri.path}`)}`;

      if (newPathname !== pathname) {
        window.history.pushState(null, "", `${newPathname}${window.location.search}${window.location.hash}`);
        window.dispatchEvent(new Event("pushstate"));
      }
    });

    useEffect(() => {
      const abortController = new AbortController();

      window.addEventListener("pushstate", (event) => {
        const direction = event instanceof CustomEvent ? (event.detail as { direction?: NavigationDirection } | undefined)?.direction : undefined;
        onNavigation("push", direction === "forward" || direction === "backward" ? direction : undefined);
      }, abortController);

      window.addEventListener("popstate", () => {
        onNavigation("popstate");
      }, abortController);

      window.addEventListener("hashchange", () => {
        setFragment(parseFragment(window.location.hash));
      }, abortController);

      onMount();

      return () => {
        abortController.abort();
      };
    }, []);

    return (
      <RouterContext.Provider value={value}>
        {children}
      </RouterContext.Provider>
    );
  }

  function RouterView() {
    const { path } = usePath();
    const { query, fragment } = useContext(RouterContext);

    const foundPage = useMemo(() => {
      return pages.find(page => {
        return matchPath(page.path, path);
      });
    }, [path]);

    if (foundPage) {
      return (
        <ErrorBoundary issue={Issue}>
          <foundPage.element parameters={matchParameters(foundPage.path, path) as Params<Path>} query={query} fragment={fragment} />
        </ErrorBoundary>
      );
    }

    return (
      <ErrorBoundary issue={Issue}>
        <Fallback />
      </ErrorBoundary>
    );
  }

  return {
    RouterProvider,
    RouterView,
    useLocale,
    usePrefix,
    usePath,
    useNavigateToPage,
    useNavigateBack,
    useIsActivePage,
  };
}
