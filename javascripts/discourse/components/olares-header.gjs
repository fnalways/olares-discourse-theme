import Component from "@glimmer/component";
import { service } from "@ember/service";
import getURL from "discourse/lib/get-url";
import { cleanLinks, navigationReferrerPolicy } from "../lib/olares-community";

export default class OlaresHeader extends Component {
  @service router;
  get referrerPolicy() {
    return navigationReferrerPolicy(this.router.currentURL, getURL("/"));
  }
  get links() { return cleanLinks(settings.header_links); }

  <template>
    {{#if this.links.length}}
      <span class="oc-header-links">
        {{#each this.links as |link|}}
          <a data-oc-label={{link.title}} referrerpolicy={{this.referrerPolicy}} href={{link.url}}>{{link.title}}</a>
        {{/each}}
      </span>
    {{/if}}
  </template>
}
