import Component from "@glimmer/component";
import { service } from "@ember/service";
import DUserLink from "discourse/ui-kit/d-user-link";
import dAvatar from "discourse/ui-kit/helpers/d-avatar";
import { i18n } from "discourse-i18n";
import { uniquePeople } from "../lib/olares-community";

export default class OlaresMobilePeople extends Component {
  @service site;
  get visible() { return this.site.mobileView && !this.args.outletArgs.topic?.isPrivateMessage; }
  get people() { return uniquePeople(this.args.outletArgs.topic); }
  get label() { return i18n(themePrefix("people.label")); }
  <template>
    {{#if this.visible}}
      <div class="oc-mobile-people" aria-label={{this.label}}>
        {{#each this.people key="username" as |person|}}
          <DUserLink @username={{person.username}}>{{dAvatar person imageSize="small"}}</DUserLink>
        {{/each}}
      </div>
    {{/if}}
  </template>
}
