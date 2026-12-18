import Component from "@glimmer/component";
import { service } from "@ember/service";
import getURL from "discourse/lib/get-url";
import { i18n } from "discourse-i18n";
import { navigationReferrerPolicy, sidebarGroups, useCommunitySidebar } from "../lib/olares-community";

const icons = {
  overview: "M3 10 12 3l9 7v11H3z M9 21v-8h6v8",
  discussions: "M4 4h16v13H9l-5 4z",
  categories: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  announcements: "M4 9h5l11-5v16L9 15H4z M9 9v6 M6 15l2 6h3l-2-6",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .4-1 2 M12 17v.2",
  showcase: "M4 4h16v16H4z M4 17l5-5 3 3 3-3 5 5 M14 8h1v1h-1z",
  tags: "M3 3h9l9 9-9 9-9-9z M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2",
  messages: "M3 5h18v14H3z M3 6l9 7 9-7",
  admin: "M14 5a5 5 0 0 1 6-2l-4 4 1 2 2 1 3-3a5 5 0 0 1-6 6L7 22l-4-4 9-9a5 5 0 0 1 2-4Z",
  os: "M2 4h20v13H2z M12 17v4 M7 21h10",
  one: "M6 2h12v20H6z M9 6h6 M9 9h6 M12 18v.2",
  benchmarks: "M3 21h18 M5 18v-6h3v6z M11 18V3h3v15z M17 18V8h3v10z",
  blog: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  github: "m7 6-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18",
  link: "M9 15l6-6 M7 11l-2 2a4 4 0 0 0 6 6l2-2 M17 13l2-2a4 4 0 0 0-6-6l-2 2",
};

export default class OlaresSidebar extends Component {
  @service currentUser;
  @service siteSettings;
  @service router;
  @service sidebarState;
  get visible() {
    return this.sidebarState.showMainPanel &&
      useCommunitySidebar(this.router.currentURL, getURL("/"));
  }
  get referrerPolicy() {
    return navigationReferrerPolicy(this.router.currentURL, getURL("/"));
  }
  get groups() {
    return sidebarGroups(settings, {
      currentUrl: this.router.currentURL,
      base: getURL("/"),
      origin: window.location.origin,
      user: this.currentUser,
      taggingEnabled: this.siteSettings.tagging_enabled,
    }).map(group => ({
      heading: group.heading,
      links: group.links.map(link => ({
        ...link,
        icon: Object.hasOwn(icons, link.icon) ? icons[link.icon] : icons.link,
        label: link.translation ? i18n(themePrefix(`navigation.${link.translation}`)) : link.title,
      })),
    }));
  }

  <template>
    {{#if this.visible}}
      <div class="oc-sidebar">
        {{#each this.groups as |group|}}
          {{#if group.heading}}<h2>{{group.heading}}</h2>{{/if}}
          {{#each group.links as |link|}}
            <a data-oc-label={{link.title}} referrerpolicy={{this.referrerPolicy}} href={{link.href}} aria-current={{link.current}} target={{link.target}} rel={{link.rel}}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={{link.icon}}/></svg>
              {{link.label}}
              {{#if link.outward}}
                <svg class="oc-outward" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5 M6 5h13v13"/></svg>
              {{/if}}
            </a>
          {{/each}}
        {{/each}}
      </div>
    {{/if}}
  </template>
}
