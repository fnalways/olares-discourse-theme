import { registerDestructor } from "@ember/destroyable";
import { apiInitializer } from "discourse/lib/api";
import OlaresSidebar from "../components/olares-sidebar";
import OlaresHeader from "../components/olares-header";
import OlaresActivity from "../components/olares-activity";
import OlaresHome from "../components/olares-home";
import OlaresMobilePeople from "../components/olares-mobile-people";
import OlaresMobileAvatar from "../components/olares-mobile-avatar";
import OlaresPinnedLabel from "../components/olares-pinned-label";
import getURL from "discourse/lib/get-url";
import { installForumClicks } from "../lib/olares-clicks";
import { basePath, forumPath, sidebarGroups } from "../lib/olares-community";

export default apiInitializer((api) => {
  if (!settings.enabled) return;
  if (settings.track_forum_clicks) {
    const router = api.container.lookup("service:router");
    const mount = basePath(getURL("/"));
    const cleanup = installForumClicks({
      win: window, mount,
      currentPath: () => forumPath(window.location.pathname, mount),
      getTopic: () => api.container.lookup("controller:topic")?.model,
    });
    if (cleanup) registerDestructor(router, cleanup);
  }
  api.renderInOutlet("discovery-list-controls-above", OlaresHome);
  if (settings.refine_forum_styles) {
    api.renderInOutlet("before-sidebar-sections", OlaresSidebar);
    api.headerButtons.add("olares-site-links", OlaresHeader, { before: "auth" });
    api.renderInOutlet("topic-list-before-relative-date", OlaresActivity);
  }
  if (settings.compact_participants) {
    api.renderInOutlet("topic-list-item-mobile-avatar", OlaresMobileAvatar);
    api.renderInOutlet("topic-list-after-main-link", OlaresMobilePeople);
  }
  if (settings.show_pinned_label) api.renderInOutlet("topic-list-after-title", OlaresPinnedLabel);
  if (!settings.refine_forum_styles && settings.show_resource_navigation) {
    api.addSidebarSection((BaseSection, BaseLink) => {
      const [resources] = sidebarGroups({
        show_resource_navigation: true,
        resource_links: settings.resource_links,
      }, {
        base: getURL("/"),
        origin: window.location.origin,
        user: api.getCurrentUser(),
        taggingEnabled: api.container.lookup("service:site-settings").tagging_enabled,
      });
      const links = (resources?.links || []).map((link, index) => new (class extends BaseLink {
        get name() { return `olares-resource-${index}`; }
        get href() { return link.href; }
        get title() { return link.title; }
        get text() { return link.title; }
        get prefixType() { return "icon"; }
        get prefixValue() { return "arrow-up-right-from-square"; }
      })());
      return class extends BaseSection {
        get name() { return "olares-resources"; }
        get text() { return settings.resources_heading; }
        get links() { return links; }
        get displaySection() { return links.length > 0; }
      };
    });
  }
});
