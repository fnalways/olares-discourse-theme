import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";
import { on } from "@ember/modifier";
import { action } from "@ember/object";
import getURL from "discourse/lib/get-url";
import { i18n } from "discourse-i18n";
import { cleanLinks, isHomeUrl } from "../lib/olares-community";

const icons = {
  overview: "M3 10 12 3l9 7v11H3z M9 21v-8h6v8",
  discussions: "M4 4h16v13H9l-5 4z",
  categories: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  announcements: "M4 9h5l11-5v16L9 15H4z M9 9v6 M6 15l2 6h3l-2-6",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .4-1 2 M12 17v.2",
  showcase: "M4 4h16v16H4z M4 17l5-5 3 3 3-3 5 5 M14 8h1v1h-1z",
  os: "M2 4h20v13H2z M12 17v4 M7 21h10",
  one: "M6 2h12v20H6z M9 6h6 M9 9h6 M12 18v.2",
  benchmarks: "M3 21h18 M5 18v-6h3v6z M11 18V3h3v15z M17 18V8h3v10z",
  blog: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  github: "m7 6-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18",
  link: "M9 15l6-6 M7 11l-2 2a4 4 0 0 0 6 6l2-2 M17 13l2-2a4 4 0 0 0-6-6l-2 2",
};

export default class OlaresSidebar extends Component {
  @service router;
  @service site;
  @service sidebarState;
  @tracked expanded = false;
  @action toggle() { this.expanded = !this.expanded; }
  get visible() {
    return !this.site.mobileView && this.sidebarState.showMainPanel &&
      !/\/(?:admin|my|u|review|chat)(?:\/|$)/.test(this.router.currentURL || "");
  }
  get menuLabel() {
    return this.expanded ? i18n(themePrefix("navigation.less")) : i18n(themePrefix("navigation.more"));
  }
  get links() {
    const current = (this.router.currentURL || "").split(/[?#]/)[0].replace(/\/$/, "");
    const overview = isHomeUrl(this.router.currentURL, getURL("/"));
    const links = [
      ["overview", "/", i18n(themePrefix("navigation.overview")), overview],
      ["discussions", "/latest", i18n(themePrefix("navigation.discussions")), !overview && /\/(latest|new|hot|unread|top)$/.test(current)],
      ["categories", "/categories", i18n(themePrefix("navigation.categories")), current.endsWith("/categories")],
      ["announcements", "/c/updates-releases/6", i18n(themePrefix("navigation.announcements")), current.includes("/c/updates-releases/")],
      ["help", "/c/feedback-support/5", i18n(themePrefix("navigation.help")), current.includes("/c/feedback-support/")],
      ["showcase", "/c/show-and-tell/10", i18n(themePrefix("navigation.showcase")), current.includes("/c/show-and-tell/")],
    ];
    return links.map(([id, path, label, active]) => ({
      id, icon: icons[id], href: getURL(path), label, current: active ? "page" : null
    }));
  }
  get heading() { return settings.resources_heading; }
  get resources() {
    if (!settings.show_resource_navigation) return [];
    const paths = { os: "os", one: "one", market: "categories", benchmarks: "benchmarks", blog: "blog" };
    return cleanLinks(settings.resource_links).map(link => {
      const url = new URL(link.url, "https://www.olares.com");
      const name = url.hostname === "github.com" ? "github" : paths[url.pathname.split("/")[1]];
      return { ...link, icon: icons[name] || icons.link };
    });
  }

  <template>
    {{#if this.visible}}
      <div class="oc-sidebar" data-expanded={{if this.expanded "yes" "no"}}>
        {{#each this.links as |link|}}
          <a href={{link.href}} aria-current={{link.current}}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={{link.icon}}/></svg>
            {{link.label}}
          </a>
        {{/each}}
        {{#if this.resources.length}}
          <h2>{{this.heading}}</h2>
          {{#each this.resources as |link|}}
            <a href={{link.url}}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={{link.icon}}/></svg>
              {{link.title}}
              <svg class="oc-outward" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5 M6 5h13v13"/></svg>
            </a>
          {{/each}}
        {{/if}}
        <button type="button" aria-expanded={{this.expanded}} {{on "click" this.toggle}}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>
          {{this.menuLabel}}
        </button>
      </div>
    {{/if}}
  </template>
}
