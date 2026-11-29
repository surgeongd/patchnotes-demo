(() => {
  "use strict";

  const { settings, types, releases } = window.PATCH_NOTES;
  const get = (id) => document.getElementById(id);
  const html = document.documentElement;
  const themeToggle = get("theme-toggle");
  const search = get("patch-search");
  const clearSearch = get("clear-search");
  const typeFilters = get("type-filters");
  const archiveYears = get("archive-years");
  const yearSelect = get("year-select");
  const sortSelect = get("sort-select");
  const releaseList = get("release-list");
  const dialog = get("release-dialog");
  const copyStatus = get("copy-status");
  const manualLink = get("manual-link");
  const manualLinkInput = get("manual-link-input");
  const state = { type: "all", year: "all", sort: "newest" };
  const fragmentPrefix = "#patch-";
  const dateFormatter = new Intl.DateTimeFormat(settings.locale, { dateStyle: "medium", timeZone: "UTC" });
  const latestFirst = [...releases].sort((a, b) => b.date.localeCompare(a.date));
  const byId = new Map(releases.map((release) => [release.id, release]));
  const years = new Map();
  let activeRelease;
  let releaseOpener;

  function el(tag, className = "", text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  }

  function icon(name) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    const use = document.createElementNS(namespace, "use");
    svg.classList.add("icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  function dateLabel(date) {
    return dateFormatter.format(new Date(`${date}T00:00:00Z`));
  }

  function setTime(time, date) {
    time.dateTime = date;
    time.textContent = dateLabel(date);
    return time;
  }

  function versionLabel(release) {
    return el("span", "version", release.version);
  }

  function typeLabel(release) {
    const { tone, label } = types[release.type];
    const badge = el("span", "type-badge", label);
    badge.dataset.tone = tone;
    return badge;
  }

  function normalize(text) {
    return text.toLocaleLowerCase(settings.locale).normalize("NFD").replace(/\p{Mark}/gu, "");
  }

  // Search full patch details without opening a release.
  const searchIndex = new Map(latestFirst.map((release) => {
    const { id, title, version, summary, date, type, sections = [] } = release;
    const details = sections.flatMap((section) => [section.title, ...section.items]);
    const text = [title, version, summary, date, dateLabel(date), types[type].label, ...details];
    return [id, normalize(text.join(" "))];
  }));

  function setBrand() {
    document.title = `${settings.brand} — ${settings.pageTitle}`;
    document.querySelector('meta[name="description"]').content = settings.introDescription;
    document.querySelectorAll("[data-brand]").forEach((element) => { element.textContent = settings.brand; });
    get("page-heading").replaceChildren(settings.pageTitle, el("span", "heading-punctuation", "."));
    get("intro-label").textContent = settings.introLabel;
    get("intro-description").textContent = settings.introDescription;
  }

  function updateThemeToggle() {
    const dark = html.dataset.theme === "dark";
    const label = dark ? "Switch to light mode" : "Switch to dark mode";
    themeToggle.title = label;
    themeToggle.setAttribute("aria-label", label);
    themeToggle.replaceChildren(icon(dark ? "sun" : "moon"));
  }

  function renderFeatured(release) {
    if (!release) {
      get("nav-latest").hidden = true;
      return;
    }

    const source = release.heroImage || settings.fallbackHeroImage;
    if (source) {
      const art = el("img");
      art.alt = "";
      art.fetchPriority = "high";
      art.addEventListener("error", () => {
        if (settings.fallbackHeroImage && art.getAttribute("src") !== settings.fallbackHeroImage) {
          art.src = settings.fallbackHeroImage;
        } else {
          art.remove();
        }
      });
      art.src = source;
      get("featured-art").append(art);
    }

    get("featured-title").textContent = release.title;
    get("featured-summary").textContent = release.summary;
    get("featured-version").textContent = release.version;
    get("featured-link").href = fragmentPrefix + release.id;
    setTime(get("featured-date"), release.date);
    get("latest").hidden = false;
  }

  function renderControls() {
    const typeOptions = [["all", { filter: "All updates" }], ...Object.entries(types)];
    for (const [key, type] of typeOptions) {
      const button = el("button", "filter-button", type.filter);
      button.type = "button";
      button.dataset.filterType = key;
      button.setAttribute("aria-controls", "release-list");
      typeFilters.append(button);
    }

    for (const { date } of latestFirst) {
      const year = date.slice(0, 4);
      years.set(year, (years.get(year) || 0) + 1);
    }

    for (const [year, count] of [["all", releases.length], ...years]) {
      const label = year === "all" ? "All years" : year;
      const button = el("button", "archive-button");
      button.type = "button";
      button.dataset.filterYear = year;
      button.setAttribute("aria-controls", "release-list");
      button.append(el("span", "archive-year", label), el("span", "archive-count", count), icon("chevron-right"));
      archiveYears.append(button);

      const option = el("option", "", label);
      option.value = year;
      yearSelect.append(option);
    }

    get("history").hidden = false;
  }

  function makeReleaseCard(release) {
    const item = el("li", "release-item");
    const article = el("article", "release-card");
    const meta = el("div", "release-meta");
    const date = el("div", "release-date");
    date.append(icon("calendar"), setTime(el("time"), release.date));
    meta.append(versionLabel(release), typeLabel(release), date);

    const heading = el("h3", "release-title");
    const link = el("a", "release-link", release.title);
    link.href = fragmentPrefix + release.id;
    heading.append(link);
    const arrow = el("span", "card-arrow");
    arrow.setAttribute("aria-hidden", "true");
    arrow.append(icon("arrow-out"));
    article.append(meta, heading, el("p", "release-summary", release.summary), arrow);
    item.append(article);
    return item;
  }

  function updateResults() {
    const query = normalize(search.value.trim());
    const tokens = query ? query.split(/\s+/) : [];
    const matches = latestFirst.filter((release) =>
      (state.type === "all" || release.type === state.type) &&
      (state.year === "all" || release.date.startsWith(state.year)) &&
      tokens.every((token) => searchIndex.get(release.id).includes(token))
    );
    if (state.sort === "oldest") matches.reverse();

    typeFilters.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.filterType === state.type);
    });
    archiveYears.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.filterYear === state.year);
    });
    yearSelect.value = state.year;
    clearSearch.hidden = !search.value;
    get("search-shortcut").hidden = Boolean(search.value);
    get("results-summary").textContent = `Showing ${matches.length} of ${releases.length} ${releases.length === 1 ? "release" : "releases"}`;
    releaseList.replaceChildren(...matches.map(makeReleaseCard));
    releaseList.hidden = matches.length === 0;
    get("empty-state").hidden = matches.length > 0;
    if (!releases.length) {
      get("empty-title").textContent = "No releases yet";
      get("empty-copy").textContent = "New patch notes will appear here when they are published.";
      get("reset-filters").hidden = true;
    }
  }

  function clearFilters() {
    search.value = "";
    state.type = state.year = "all";
    updateResults();
    search.focus();
  }

  function renderDialog(release) {
    get("dialog-title").textContent = release.title;
    get("dialog-summary").textContent = release.summary;
    get("dialog-meta").replaceChildren(versionLabel(release), typeLabel(release), setTime(el("time"), release.date));
    const sections = (release.sections || []).map(({ title, items }) => {
      const section = el("section", "dialog-section");
      const list = el("ul");
      list.append(...items.map((item) => el("li", "", item)));
      section.append(el("h3", "", title), list);
      return section;
    });
    get("dialog-sections").replaceChildren(...sections);
    copyStatus.textContent = "";
    manualLink.hidden = true;
  }

  // The hash makes every release shareable and keeps browser Back and Forward working.
  function syncRoute() {
    const { hash } = location;
    const release = hash.startsWith(fragmentPrefix) ? byId.get(hash.slice(fragmentPrefix.length)) : undefined;
    const currentNav = hash === "#history" || !latestFirst.length ? get("nav-history") : get("nav-latest");
    for (const link of [get("nav-latest"), get("nav-history")]) {
      if (link === currentNav) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }

    if (release) {
      if (activeRelease === release) return;
      activeRelease = release;
      renderDialog(release);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      get("dialog-close").focus();
      return;
    }

    if (dialog.open) {
      dialog.close();
      (releaseOpener?.isConnected ? releaseOpener : get("history-title")).focus({ preventScroll: true });
    }
    activeRelease = undefined;
    releaseOpener = undefined;
  }

  function closeRelease() {
    if (history.state?.patchNotesOpened) {
      history.back();
    } else {
      history.replaceState(history.state, "", "#history");
      syncRoute();
      get("history-title").scrollIntoView();
    }
  }

  async function copyReleaseLink() {
    const url = location.href;
    manualLink.hidden = true;
    try {
      await navigator.clipboard.writeText(url);
      if (location.href === url) copyStatus.textContent = "Link copied.";
    } catch {
      if (location.href !== url) return;
      copyStatus.textContent = "Copy the selected link manually.";
      manualLinkInput.value = url;
      manualLink.hidden = false;
      manualLinkInput.focus();
      manualLinkInput.select();
    }
  }

  themeToggle.addEventListener("click", () => {
    window.PatchNotesTheme.toggle();
    updateThemeToggle();
  });
  document.addEventListener("patchnotes-theme-change", updateThemeToggle);
  search.addEventListener("input", updateResults);
  clearSearch.addEventListener("click", () => {
    search.value = "";
    updateResults();
    search.focus();
  });
  typeFilters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    state.type = button.dataset.filterType;
    updateResults();
  });
  archiveYears.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    state.year = button.dataset.filterYear;
    updateResults();
  });
  yearSelect.addEventListener("change", () => {
    state.year = yearSelect.value;
    updateResults();
  });
  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    updateResults();
  });
  get("reset-filters").addEventListener("click", clearFilters);

  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || dialog.open) return;
    event.preventDefault();
    search.focus();
  });

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest(`a[href^="${fragmentPrefix}"]`);
    if (!link) return;
    event.preventDefault();
    releaseOpener = link;
    history.pushState({ patchNotesOpened: true }, "", link.hash);
    syncRoute();
  });
  window.addEventListener("hashchange", syncRoute);
  window.addEventListener("popstate", syncRoute);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeRelease();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeRelease();
  });
  get("dialog-close").addEventListener("click", closeRelease);
  get("copy-link").addEventListener("click", copyReleaseLink);

  setBrand();
  if (navigator.platform.startsWith("Mac")) get("search-shortcut").textContent = "⌘ K";
  updateThemeToggle();
  themeToggle.hidden = false;
  renderFeatured(latestFirst[0]);
  renderControls();
  updateResults();
  syncRoute();
})();
