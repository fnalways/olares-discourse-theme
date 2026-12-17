import Component from "@glimmer/component";
import { cleanLinks } from "../lib/olares-community";

export default class OlaresHeader extends Component {
  get links() { return cleanLinks(settings.header_links); }

  <template>
    {{#if this.links.length}}
      <span class="oc-header-links">
        {{#each this.links as |link|}}
          <a href={{link.url}}>{{link.title}}</a>
        {{/each}}
      </span>
    {{/if}}
  </template>
}
